const BASE = 'https://api.themoviedb.org/3';
const KEY = import.meta.env.VITE_TMDB_KEY;

export interface Movie {
  id: number;
  title: string;
  overview: string;
  poster: string;
  year: number;
  rating: number;
  genres: number[];
  actors: string[];
  addedBy?: string;
}

export const GENRES: Record<number, string> = {
  28: 'Action', 12: 'Aventure', 16: 'Animation', 35: 'Comédie', 80: 'Crime',
  99: 'Documentaire', 18: 'Drame', 10751: 'Famille', 14: 'Fantastique', 36: 'Histoire',
  27: 'Horreur', 10402: 'Musique', 9648: 'Mystère', 10749: 'Romance',
  878: 'Science-fiction', 53: 'Thriller', 10752: 'Guerre', 37: 'Western',
};

const img = (p: string | null, size = 'w342') => (p ? `https://image.tmdb.org/t/p/${size}${p}` : '');

const mapList = (results: any[]): Movie[] =>
  results.map((m) => ({
    id: m.id,
    title: m.title,
    overview: m.overview ?? '',
    poster: img(m.poster_path),
    year: Number((m.release_date ?? '0').slice(0, 4)),
    rating: Math.round((m.vote_average ?? 0) * 10) / 10,
    genres: m.genre_ids ?? [],
    actors: [],
  }));

export async function getPopular(page = 1): Promise<Movie[]> {
  const r = await fetch(`${BASE}/movie/popular?api_key=${KEY}&language=fr-FR&page=${page}`);
  const j = await r.json();
  return mapList(j.results ?? []);
}

export async function searchMovies(query: string, page = 1): Promise<Movie[]> {
  const r = await fetch(`${BASE}/search/movie?api_key=${KEY}&language=fr-FR&query=${encodeURIComponent(query)}&page=${page}`);
  const j = await r.json();
  return mapList(j.results ?? []);
}

export async function getMovie(id: number): Promise<Movie> {
  const r = await fetch(`${BASE}/movie/${id}?api_key=${KEY}&language=fr-FR&append_to_response=credits`);
  const m = await r.json();
  return {
    id: m.id,
    title: m.title,
    overview: m.overview ?? '',
    poster: img(m.poster_path),
    year: Number((m.release_date ?? '0').slice(0, 4)),
    rating: Math.round((m.vote_average ?? 0) * 10) / 10,
    genres: (m.genres ?? []).map((g: any) => g.id),
    actors: (m.credits?.cast ?? []).slice(0, 5).map((a: any) => a.name),
  };
}