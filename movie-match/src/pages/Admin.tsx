import { IonContent, IonIcon, IonPage, useIonToast } from '@ionic/react';
import { collection, doc, onSnapshot, setDoc, updateDoc } from 'firebase/firestore';
import {
    addCircle,
    arrowBack,
    createOutline,
    filmOutline,
    peopleOutline,
    searchOutline,
} from 'ionicons/icons';
import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { db } from '../firebase';
import { AppUser } from '../services/auth';
import { GENRES, getMovie, Movie, searchMovies } from '../services/tmdb';

type Tab = 'users' | 'tmdb' | 'manuel';
const EMPTY = { title: '', year: '', genres: '', actors: '', poster: '', overview: '' };

const Admin: React.FC = () => {
  const navigate = useNavigate();
  const { profile } = useAuth();
  const [present] = useIonToast();
  const [tab, setTab] = useState<Tab>('users');
  const [users, setUsers] = useState<AppUser[]>([]);
  const [movieCount, setMovieCount] = useState(0);
  const [query, setQuery] = useState('');
  const [results, setResults] = useState<Movie[]>([]);
  const [searching, setSearching] = useState(false);
  const [manual, setManual] = useState(EMPTY);

  // Utilisateurs en temps réel
  useEffect(() => {
    return onSnapshot(collection(db, 'users'), (snap) =>
      setUsers(snap.docs.map((d) => d.data() as AppUser)));
  }, []);

  // Compteur de films
  useEffect(() => {
    return onSnapshot(collection(db, 'movies'), (snap) => setMovieCount(snap.size));
  }, []);

  // Recherche TMDB avec délai
  useEffect(() => {
    if (query.trim().length < 2) { setResults([]); return; }
    setSearching(true);
    const t = setTimeout(async () => {
      try { setResults(await searchMovies(query.trim())); }
      finally { setSearching(false); }
    }, 400);
    return () => clearTimeout(t);
  }, [query]);

  const toggleActive = async (u: AppUser) => {
    try {
      await updateDoc(doc(db, 'users', u.uid), { active: !u.active });
      present({ message: u.active ? 'Utilisateur désactivé' : 'Utilisateur réactivé', duration: 1500, color: u.active ? 'warning' : 'success' });
    } catch (e: any) {
      present({ message: e.message, duration: 3000, color: 'danger' });
    }
  };

  const addFromTmdb = async (m: Movie) => {
    try {
      const full = await getMovie(m.id);
      await setDoc(doc(db, 'movies', String(m.id)), { ...full, addedBy: profile!.uid });
      present({ message: `« ${m.title} » ajouté à la base`, duration: 2000, color: 'success' });
    } catch (e: any) {
      present({ message: e.message, duration: 3000, color: 'danger' });
    }
  };

  const addManual = async () => {
    if (!manual.title.trim() || !manual.year) {
      return present({ message: 'Titre et année obligatoires', duration: 2000, color: 'warning' });
    }
    const names = manual.genres.split(',').map((s) => s.trim().toLowerCase()).filter(Boolean);
    const genres = Object.entries(GENRES)
      .filter(([, label]) => names.includes(label.toLowerCase()))
      .map(([id]) => Number(id));
    const id = Date.now();
    const movie: Movie = {
      id, title: manual.title.trim(), overview: manual.overview, poster: manual.poster.trim(),
      year: Number(manual.year), rating: 0, genres,
      actors: manual.actors.split(',').map((s) => s.trim()).filter(Boolean),
      addedBy: profile!.uid,
    };
    try {
      await setDoc(doc(db, 'movies', String(id)), movie);
      setManual(EMPTY);
      present({ message: 'Film ajouté', duration: 2000, color: 'success' });
    } catch (e: any) {
      present({ message: e.message, duration: 3000, color: 'danger' });
    }
  };

  const f = (k: keyof typeof EMPTY) => (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) =>
    setManual({ ...manual, [k]: e.target.value });

  const regular = users.filter((u) => u.role !== 'admin');
  const actives = regular.filter((u) => u.active).length;

  return (
    <IonPage>
      <IonContent fullscreen className="home-content">
        <div className="admin-top">
          <button className="icon-btn" onClick={() => navigate('/home')}><IonIcon icon={arrowBack} /></button>
          <div>
            <h1>Administration</h1>
            <p>Connecté en tant que {profile?.prenom} {profile?.nom}</p>
          </div>
        </div>

        <div className="stats">
          <div className="stat"><b>{regular.length}</b><span>Utilisateurs</span></div>
          <div className="stat"><b>{actives}</b><span>Actifs</span></div>
          <div className="stat"><b>{movieCount}</b><span>Films en base</span></div>
        </div>

        <div className="tabs">
          <button className={tab === 'users' ? 'on' : ''} onClick={() => setTab('users')}><IonIcon icon={peopleOutline} /> Utilisateurs</button>
          <button className={tab === 'tmdb' ? 'on' : ''} onClick={() => setTab('tmdb')}><IonIcon icon={filmOutline} /> TMDB</button>
          <button className={tab === 'manuel' ? 'on' : ''} onClick={() => setTab('manuel')}><IonIcon icon={createOutline} /> Manuel</button>
        </div>

        {/* ---------- Utilisateurs ---------- */}
        {tab === 'users' && (
          <div className="admin-list">
            {regular.length === 0 && <p className="empty">Aucun utilisateur inscrit.</p>}
            {regular.map((u) => (
              <div key={u.uid} className={`row-card ${u.active ? '' : 'off'}`}>
                {u.photo ? <img className="avatar-sm" src={u.photo} alt="" /> : <div className="avatar-sm">{u.prenom?.[0]}</div>}
                <div className="grow">
                  <b>{u.prenom} {u.nom}</b>
                  <div className="small">{u.age} ans • {u.favoris?.length ?? 0} favoris</div>
                  <span className={`status ${u.active ? 'ok' : 'ko'}`}>{u.active ? 'Actif' : 'Désactivé'}</span>
                </div>
                <button className={`pill ${u.active ? 'danger' : 'success'}`} onClick={() => toggleActive(u)}>
                  {u.active ? 'Désactiver' : 'Réactiver'}
                </button>
              </div>
            ))}
          </div>
        )}

        {/* ---------- TMDB ---------- */}
        {tab === 'tmdb' && (
          <div className="admin-list">
            <div className="search-box" style={{ margin: '0 0 12px' }}>
              <IonIcon icon={searchOutline} />
              <input placeholder="Rechercher un film sur TMDB…" value={query} onChange={(e) => setQuery(e.target.value)} />
            </div>
            {searching && <p className="empty">Recherche…</p>}
            {results.map((m) => (
              <div key={m.id} className="row-card">
                <img className="thumb" src={m.poster || 'https://placehold.co/90x130/151524/9a9ab0?text=Film'} alt="" />
                <div className="grow">
                  <b>{m.title}</b>
                  <div className="small">{m.year || '—'} • ★ {m.rating}</div>
                </div>
                <button className="add-btn" onClick={() => addFromTmdb(m)}><IonIcon icon={addCircle} /></button>
              </div>
            ))}
          </div>
        )}

        {/* ---------- Manuel ---------- */}
        {tab === 'manuel' && (
          <div className="admin-list">
            <div className="auth-card" style={{ animation: 'none' }}>
              <div className="field"><label>Titre *</label><div className="input-box"><input value={manual.title} onChange={f('title')} placeholder="Ex : Inception" /></div></div>
              <div className="field"><label>Année *</label><div className="input-box"><input type="number" value={manual.year} onChange={f('year')} placeholder="2010" /></div></div>
              <div className="field"><label>Genres (séparés par des virgules)</label><div className="input-box"><input value={manual.genres} onChange={f('genres')} placeholder="Action, Science-fiction" /></div></div>
              <div className="field"><label>Acteurs (séparés par des virgules)</label><div className="input-box"><input value={manual.actors} onChange={f('actors')} placeholder="Leonardo DiCaprio, Tom Hardy" /></div></div>
              <div className="field"><label>URL de l'affiche</label><div className="input-box"><input value={manual.poster} onChange={f('poster')} placeholder="https://..." /></div></div>
              <div className="field"><label>Résumé</label>
                <textarea className="area" value={manual.overview} onChange={f('overview')} placeholder="Synopsis du film" rows={3} />
              </div>
              <button className="btn-primary" onClick={addManual}>Ajouter le film</button>
            </div>
          </div>
        )}
        <div style={{ height: 30 }} />
      </IonContent>
    </IonPage>
  );
};

export default Admin;