import { collection, getDocs } from 'firebase/firestore';
import { db } from '../firebase';
import { AppUser } from './auth';
import { Movie } from './tmdb';

export const WEIGHTS = { films: 0.35, genres: 0.25, acteurs: 0.25, annees: 0.15 };

export interface MatchResult {
  user: AppUser;
  score: number; // 0 à 100
  detail: { films: number; genres: number; acteurs: number; annees: number };
  communs: string[];
  genresCommuns: number[];
}

const jaccard = <T,>(a: T[], b: T[]) => {
  const A = new Set(a), B = new Set(b);
  if (A.size === 0 && B.size === 0) return 0;
  let inter = 0;
  A.forEach((x) => { if (B.has(x)) inter++; });
  return inter / (A.size + B.size - inter);
};

const cosine = (a: Record<number, number>, b: Record<number, number>) => {
  const keys = new Set([...Object.keys(a), ...Object.keys(b)]);
  let dot = 0, na = 0, nb = 0;
  keys.forEach((k) => {
    const x = a[Number(k)] ?? 0, y = b[Number(k)] ?? 0;
    dot += x * y; na += x * x; nb += y * y;
  });
  return na && nb ? dot / (Math.sqrt(na) * Math.sqrt(nb)) : 0;
};

const profileOf = (u: AppUser, movies: Map<number, Movie>) => {
  const favs = (u.favoris ?? []).map((id) => movies.get(id)).filter(Boolean) as Movie[];
  const genres: Record<number, number> = {};
  favs.forEach((m) => (m.genres ?? []).forEach((g) => { genres[g] = (genres[g] ?? 0) + 1; }));
  const years = favs.map((m) => m.year).filter(Boolean);
  return {
    ids: favs.map((m) => m.id),
    genres,
    actors: favs.flatMap((m) => m.actors ?? []),
    avgYear: years.length ? years.reduce((s, y) => s + y, 0) / years.length : 0,
  };
};

export function computeScore(a: AppUser, b: AppUser, movies: Map<number, Movie>) {
  const pa = profileOf(a, movies), pb = profileOf(b, movies);
  const films = jaccard(pa.ids, pb.ids);
  const genres = cosine(pa.genres, pb.genres);
  const acteurs = jaccard(pa.actors, pb.actors);
  const annees = pa.avgYear && pb.avgYear
    ? Math.max(0, 1 - Math.abs(pa.avgYear - pb.avgYear) / 50)
    : 0;

  const score =
    WEIGHTS.films * films + WEIGHTS.genres * genres +
    WEIGHTS.acteurs * acteurs + WEIGHTS.annees * annees;

  const communs = pa.ids.filter((id) => pb.ids.includes(id)).map((id) => movies.get(id)!.title);
  const genresCommuns = Object.keys(pa.genres).map(Number).filter((g) => pb.genres[g]);
  return { score: Math.round(score * 100), detail: { films, genres, acteurs, annees }, communs, genresCommuns };
}

export async function loadMatches(me: AppUser): Promise<MatchResult[]> {
  const [usersSnap, moviesSnap] = await Promise.all([
    getDocs(collection(db, 'users')),
    getDocs(collection(db, 'movies')),
  ]);
  const movies = new Map<number, Movie>();
  moviesSnap.docs.forEach((d) => { const m = d.data() as Movie; movies.set(m.id, m); });

  return usersSnap.docs
    .map((d) => d.data() as AppUser)
    .filter((u) => u.uid !== me.uid && u.active && u.role !== 'admin' && u.favoris?.length)
    .map((u) => ({ user: u, ...computeScore(me, u, movies) }))
    .sort((x, y) => y.score - x.score);
}