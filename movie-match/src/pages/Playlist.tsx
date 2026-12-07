import { useEffect, useMemo, useState } from 'react';
import { IonPage, IonContent, IonFooter, IonIcon, useIonToast } from '@ionic/react';
import { heart, star, trashOutline, filmOutline } from 'ionicons/icons';
import { useNavigate } from 'react-router-dom';
import { doc, getDoc } from 'firebase/firestore';
import { db } from '../firebase';
import { GENRES, Movie } from '../services/tmdb';
import { removeFavorite } from '../services/movies';
import { useAuth } from '../context/AuthContext';
import NavBar from '../components/NavBar';

const FALLBACK = 'https://placehold.co/342x513/151524/9a9ab0?text=Film';

const Playlist: React.FC = () => {
  const navigate = useNavigate();
  const { profile } = useAuth();
  const [present] = useIonToast();
  const [movies, setMovies] = useState<Movie[]>([]);
  const [loading, setLoading] = useState(true);
  const key = profile?.favoris?.join(',') ?? '';

  useEffect(() => {
    if (!profile) return;
    setLoading(true);
    Promise.all(
      profile.favoris.map(async (id) => {
        const snap = await getDoc(doc(db, 'movies', String(id)));
        return snap.exists() ? (snap.data() as Movie) : null;
      })
    )
      .then((list) => setMovies(list.filter(Boolean) as Movie[]))
      .finally(() => setLoading(false));
  }, [key]);

  const stats = useMemo(() => {
    const count: Record<number, number> = {};
    movies.forEach((m) => m.genres?.forEach((g) => { count[g] = (count[g] ?? 0) + 1; }));
    const top = Object.entries(count).sort((a, b) => b[1] - a[1])[0];
    const years = movies.map((m) => m.year).filter(Boolean);
    return {
      topGenre: top ? GENRES[Number(top[0])] ?? '—' : '—',
      avgYear: years.length ? Math.round(years.reduce((s, y) => s + y, 0) / years.length) : '—',
    };
  }, [movies]);

  const remove = async (m: Movie) => {
    if (!profile) return;
    try {
      await removeFavorite(profile.uid, m.id);
      present({ message: `« ${m.title} » retiré`, duration: 1500 });
    } catch (e: any) {
      present({ message: e.message ?? 'Erreur', duration: 3000, color: 'danger' });
    }
  };

  return (
    <IonPage>
      <IonContent fullscreen className="home-content">
        <div className="page-head">
          <h1>Ma <span>playlist</span></h1>
          <p>Vos films préférés, base de votre matching</p>
        </div>

        <div className="stats">
          <div className="stat"><b>{profile?.favoris.length ?? 0}</b><span>Films</span></div>
          <div className="stat"><b>{stats.topGenre}</b><span>Genre favori</span></div>
          <div className="stat"><b>{stats.avgYear}</b><span>Année moyenne</span></div>
        </div>

        {!loading && movies.length === 0 && (
          <div className="empty-state">
            <IonIcon icon={filmOutline} />
            <h3>Votre playlist est vide</h3>
            <p>Ajoutez des films avec le cœur depuis l'accueil.</p>
            <button className="btn-hero" onClick={() => navigate('/home')}>Découvrir des films</button>
          </div>
        )}

        <div className="grid">
          {loading && Array.from({ length: 4 }).map((_, i) => (
            <div key={i} className="card"><div className="poster skeleton" /><div className="info"><div className="skeleton line" /></div></div>
          ))}
          {movies.map((m) => (
            <div key={m.id} className="card">
              <div className="poster">
                <img src={m.poster || FALLBACK} alt={m.title} loading="lazy" />
                <span className="rating"><IonIcon icon={star} /> {m.rating ?? '—'}</span>
                <button className="heart-btn on" onClick={() => remove(m)} aria-label="Retirer">
                  <IonIcon icon={trashOutline} />
                </button>
              </div>
              <div className="info">
                <b>{m.title}</b>
                <span>{m.year || '—'} • {m.genres?.slice(0, 2).map((g) => GENRES[g]).filter(Boolean).join(', ') || 'Film'}</span>
                {m.actors?.length > 0 && <span className="actors">{m.actors.slice(0, 2).join(', ')}</span>}
              </div>
            </div>
          ))}
        </div>
        <div style={{ height: 20 }} />
      </IonContent>
      <IonFooter><NavBar /></IonFooter>
    </IonPage>
  );
};

export default Playlist;