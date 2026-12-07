import { arrayRemove, arrayUnion, collection, doc, getDoc, getDocs, setDoc, updateDoc } from 'firebase/firestore';
import { db } from '../firebase';
import { getMovie, Movie } from './tmdb';

// Enregistre le film complet (genres, acteurs, année) pour le matching
async function ensureMovieSaved(movie: Movie) {
  const ref = doc(db, 'movies', String(movie.id));
  const snap = await getDoc(ref);
  if (snap.exists()) return;
  const full = await getMovie(movie.id).catch(() => movie);
  await setDoc(ref, full);
}

export async function addFavorite(uid: string, movie: Movie) {
  await ensureMovieSaved(movie);
  await updateDoc(doc(db, 'users', uid), { favoris: arrayUnion(movie.id) });
}

export async function removeFavorite(uid: string, movieId: number) {
  await updateDoc(doc(db, 'users', uid), { favoris: arrayRemove(movieId) });
}
export async function getCustomMovies(): Promise<Movie[]> {
  const snap = await getDocs(collection(db, 'movies'));
  return snap.docs.map((d) => d.data() as Movie).filter((m) => m.addedBy);
}
// Enregistre le film complet (genres, acteurs, année) pour le matching
async function ensureMovieSaved(movie: Movie) {
  const ref = doc(db, 'movies', String(movie.id));
  const snap = await getDoc(ref);
  if (snap.exists()) return;
  const full = await getMovie(movie.id).catch(() => movie);
  await setDoc(ref, full);
}

export async function addFavorite(uid: string, movie: Movie) {
  await ensureMovieSaved(movie);
  await updateDoc(doc(db, 'users', uid), { favoris: arrayUnion(movie.id) });
}

export async function removeFavorite(uid: string, movieId: number) {
  await updateDoc(doc(db, 'users', uid), { favoris: arrayRemove(movieId) });
}

// Films ajoutés par l'admin (base de départ)
export async function getCustomMovies(): Promise<Movie[]> {
  const snap = await getDocs(collection(db, 'movies'));
  return snap.docs.map((d) => d.data() as Movie).filter((m) => m.addedBy);
}
