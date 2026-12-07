import { IonContent, IonFooter, IonIcon, IonPage, useIonToast } from '@ionic/react';
import {
  closeCircle,
  heart, heartOutline,
  logOutOutline,
  searchOutline,
  settingsOutline,
  star,
} from 'ionicons/icons';
import { useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import NavBar from '../components/NavBar';
import { useAuth } from '../context/AuthContext';
import { logout } from '../services/auth';
import { addFavorite, getCustomMovies, removeFavorite } from '../services/movies';
import { GENRES, getPopular, Movie, searchMovies } from '../services/tmdb';

const FALLBACK = 'https://placehold.co/342x513/151524/9a9ab0?text=Film';
const GENRE_FILTERS = [28, 35, 18, 878, 27, 10749, 16, 53, 12];

const Home: React.FC = () => {
  const navigate = useNavigate();
  const { profile } = useAuth();
  const [present] = useIonToast();

  const [movies, setMovies] = useState<Movie[]>([]);
  const [custom, setCustom] = useState<Movie[]>([]);
  const [query, setQuery] = useState('');
  const [genre, setGenre] = useState<number | null>(null);
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(true);
  const [busyId, setBusyId] = useState<number | null>(null);
  const reqId = useRef(0);

  // Films ajoutés par l'administrateur (base de départ)
  useEffect(() => {
    getCustomMovies().then(setCustom).catch(() => {});
  }, []);

  const fetchMovies = async (p: number, q: string, append: boolean) => {
    const id = ++reqId.current;
    setLoading(true);
    try {
      const list = q.length >= 2 ? await searchMovies(q, p) : await getPopular(p);
      if (id !== reqId.current) return;
      setMovies((prev) => (append ? [...prev, ...list.filter((m) => !prev.some((x) => x.id === m.id))] : list));
      setPage(p);
    } catch {
      present({ message: 'Impossible de charger les films (clé TMDB ?)', duration: 3000, color: 'danger' });
    } finally {
      if (id === reqId.current) setLoading(false);
    }
  };

  useEffect(() => {
    const t = setTimeout(() => fetchMovies(1, query.trim(), false), 350);
    return () => clearTimeout(t);
  }, [query]);

  const toggleFav = async (m: Movie) => {
    if (!profile) return;
    setBusyId(m.id);
    try {
      if (profile.favoris.includes(m.id)) {
        await removeFavorite(profile.uid, m.id);
        present({ message: 'Retiré de votre playlist', duration: 1200 });
      } else {
        await addFavorite(profile.uid, m);
        present({ message: `« ${m.title} » ajouté ❤️`, duration: 1500, color: 'success' });
      }
    } catch (e: any) {
      present({ message: e.message ?? 'Erreur', duration: 3000, color: 'danger' });
    } finally {
      setBusyId(null);
    }
  };

  const doLogout = async () => {
    await logout();
    navigate('/login', { replace: true });
  };

  // Films de l'admin en premier (sauf pendant une recherche), puis TMDB sans doublons
  const base = query
    ? movies
    : [...custom, ...movies.filter((m) => !custom.some((c) => c.id === m.id))];
  const shown = genre ? base.filter((m) => m.genres?.includes(genre)) : base;
  const hero = !query && !genre ? base.find((m) => m.poster) : undefined;
  const grid = hero ? shown.filter((m) => m.id !== hero.id) : shown;

  return (
    <IonPage>
      <IonContent fullscreen className="home-content">
        {/* ---------- En-tête ---------- */}
        <div className="home-header">
          <div className="who">
            {profile?.photo
              ? <img className="avatar-sm" src={profile.photo} alt="" />
              : <div className="avatar-sm">{profile?.prenom?.[0]}</div>}
            <div>
              <div className="hello">Bonjour,</div>
              <div className="name">{profile?.prenom} 👋</div>
            </div>
          </div>
          <div className="actions">
            {profile?.role === 'admin' && (
              <button className="icon-btn" onClick={() => navigate('/admin')}><IonIcon icon={settingsOutline} /></button>
            )}
            <button className="icon-btn" onClick={doLogout}><IonIcon icon={logOutOutline} /></button>
          </div>
        </div>

        {/* ---------- Recherche ---------- */}
        <div className="search-box">
          <IonIcon icon={searchOutline} />
          <input placeholder="Rechercher un film…" value={query} onChange={(e) => setQuery(e.target.value)} />
          {query && (
            <button className="clear" onClick={() => setQuery('')}><IonIcon icon={closeCircle} /></button>
          )}
        </div>

        {/* ---------- Genres ---------- */}
        <div className="chips-row">
          <button className={`chip-btn ${genre === null ? 'on' : ''}`} onClick={() => setGenre(null)}>Tous</button>
          {GENRE_FILTERS.map((g) => (
            <button key={g} className={`chip-btn ${genre === g ? 'on' : ''}`} onClick={() => setGenre(genre === g ? null : g)}>
              {GENRES[g]}
            </button>
          ))}
        </div>

        {/* ---------- Film à la une ---------- */}
        {hero && (
          <div className="hero" style={{ backgroundImage: `url(${hero.poster.replace('/w342', '/w780')})` }}>
            <div className="hero-shade" />
            <div className="hero-body">
              <span className="badge-top">🔥 À LA UNE</span>
              <h2>{hero.title}</h2>
              <div className="meta">
                <span className="rate"><IonIcon icon={star} /> {hero.rating}</span>
                <span>{hero.year}</span>
                <span>{hero.genres?.slice(0, 2).map((g) => GENRES[g]).filter(Boolean).join(' • ')}</span>
              </div>
              <p>{hero.overview.slice(0, 120)}{hero.overview.length > 120 ? '…' : ''}</p>
              <button className="btn-hero" disabled={busyId === hero.id} onClick={() => toggleFav(hero)}>
                <IonIcon icon={profile?.favoris.includes(hero.id) ? heart : heartOutline} />
                {profile?.favoris.includes(hero.id) ? 'Dans ma playlist' : 'Ajouter à ma playlist'}
              </button>
            </div>
          </div>
        )}

        {/* ---------- Grille ---------- */}
        <h3 className="section-title">
          {query ? `Résultats pour « ${query} »` : genre ? GENRES[genre] : 'Films populaires'}
        </h3>

        <div className="grid">
          {grid.map((m) => {
            const fav = profile?.favoris.includes(m.id);
            return (
              <div key={m.id} className="card">
                <div className="poster">
                  <img src={m.poster || FALLBACK} alt={m.title} loading="lazy" />
                  <span className="rating"><IonIcon icon={star} /> {m.rating ?? 0}</span>
                  <button className={`heart-btn ${fav ? 'on' : ''}`} disabled={busyId === m.id} onClick={() => toggleFav(m)}>
                    <IonIcon icon={fav ? heart : heartOutline} />
                  </button>
                </div>
                <div className="info">
                  <b>{m.title}</b>
                  <span>{m.year || '—'} • {GENRES[m.genres?.[0]] ?? 'Film'}</span>
                </div>
              </div>
            );
          })}
          {loading && Array.from({ length: 6 }).map((_, i) => (
            <div key={'s' + i} className="card"><div className="poster skeleton" /><div className="info"><div className="skeleton line" /></div></div>
          ))}
        </div>

        {!loading && grid.length === 0 && (
          <p className="empty">Aucun film trouvé 🎬</p>
        )}

        {!loading && movies.length > 0 && (
          <button className="load-more" onClick={() => fetchMovies(page + 1, query.trim(), true)}>Voir plus de films</button>
        )}
        <div style={{ height: 20 }} />
      </IonContent>

      <IonFooter><NavBar /></IonFooter>
    </IonPage>
  );
};

export default Home;