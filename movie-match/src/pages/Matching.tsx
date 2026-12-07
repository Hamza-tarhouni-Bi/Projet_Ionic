import { useEffect, useState } from 'react';
import { IonPage, IonContent, IonFooter, IonIcon } from '@ionic/react';
import { peopleOutline } from 'ionicons/icons';
import { GENRES } from '../services/tmdb';
import { loadMatches, MatchResult } from '../services/matching';
import { useAuth } from '../context/AuthContext';
import NavBar from '../components/NavBar';

const pct = (x: number) => `${Math.round(x * 100)}%`;
const THRESHOLDS = [50, 60, 75, 85];

const Matching: React.FC = () => {
  const { profile } = useAuth();
  const [matches, setMatches] = useState<MatchResult[]>([]);
  const [loading, setLoading] = useState(true);
  const [threshold, setThreshold] = useState(75);
  const key = profile?.favoris?.join(',') ?? '';

  useEffect(() => {
    if (!profile) return;
    setLoading(true);
    loadMatches(profile).then(setMatches).finally(() => setLoading(false));
  }, [key]);

  const shown = matches.filter((m) => m.score >= threshold);
  const noFavs = !profile || profile.favoris.length === 0;

  return (
    <IonPage>
      <IonContent fullscreen className="home-content">
        <div className="page-head">
          <h1>Mes <span>matchs</span></h1>
          <p>Utilisateurs aux goûts proches des vôtres</p>
        </div>

        <div className="chips-row">
          {THRESHOLDS.map((t) => (
            <button key={t} className={`chip-btn ${threshold === t ? 'on' : ''}`} onClick={() => setThreshold(t)}>
              ≥ {t}%
            </button>
          ))}
        </div>

        {loading && <p className="empty">Calcul des correspondances…</p>}

        {!loading && noFavs && (
          <div className="empty-state">
            <IonIcon icon={peopleOutline} />
            <h3>Aucun favori</h3>
            <p>Ajoutez des films à votre playlist pour trouver des correspondances.</p>
          </div>
        )}

        {!loading && !noFavs && shown.length === 0 && (
          <div className="empty-state">
            <IonIcon icon={peopleOutline} />
            <h3>Aucun match ≥ {threshold}%</h3>
            <p>Baissez le seuil ou ajoutez plus de favoris.</p>
          </div>
        )}

        <div className="match-list">
          {shown.map((m) => (
            <div key={m.user.uid} className="match-card">
              {m.user.photo
                ? <img className="avatar" src={m.user.photo} alt="" />
                : <div className="avatar">{m.user.prenom?.[0]}</div>}
              <div className="match-info">
                <h3>{m.user.prenom} {m.user.nom}, {m.user.age} ans</h3>
                <div className="bar"><div style={{ width: `${m.score}%` }} /></div>
                <div className="small">
                  Films {pct(m.detail.films)} • Genres {pct(m.detail.genres)} • Acteurs {pct(m.detail.acteurs)} • Années {pct(m.detail.annees)}
                </div>
                {m.communs.length > 0 && (
                  <div className="small">🎬 En commun : {m.communs.slice(0, 3).join(', ')}</div>
                )}
                {m.genresCommuns.length > 0 && (
                  <div className="tags">
                    {m.genresCommuns.slice(0, 4).map((g) => <span key={g} className="tag">{GENRES[g] ?? g}</span>)}
                  </div>
                )}
              </div>
              <div className="score">{m.score}%</div>
            </div>
          ))}
        </div>
        <div style={{ height: 20 }} />
      </IonContent>
      <IonFooter><NavBar /></IonFooter>
    </IonPage>
  );
};

export default Matching;