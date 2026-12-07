import { useState } from 'react';
import { IonPage, IonContent, IonIcon, useIonToast } from '@ionic/react';
import { mailOutline, lockClosedOutline, eyeOutline, eyeOffOutline } from 'ionicons/icons';
import { Link, useNavigate } from 'react-router-dom';
import { login } from '../services/auth';

const Login: React.FC = () => {
  const navigate = useNavigate();
  const [present] = useIonToast();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [show, setShow] = useState(false);
  const [loading, setLoading] = useState(false);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email || !password) {
      return present({ message: 'Entrez votre email et mot de passe.', duration: 2500, color: 'warning' });
    }
    setLoading(true);
    try {
      const profile = await login(email.trim(), password);
      navigate(profile.role === 'admin' ? '/admin' : '/home', { replace: true });
    } catch (err: any) {
      present({ message: 'Connexion impossible : ' + (err.message ?? 'erreur'), duration: 3500, color: 'danger' });
    } finally {
      setLoading(false);
    }
  };

  return (
    <IonPage>
      <IonContent fullscreen className="auth-content">
        <div className="auth-bg">
          <div className="orb o1" /><div className="orb o2" /><div className="orb o3" />
        </div>

        <div className="auth-wrap">
          <div className="brand">
            <div className="logo">🎬</div>
            <h1>Movie<span>Match</span></h1>
            <p>Trouvez des gens qui aiment les mêmes films que vous</p>
          </div>

          <form className="auth-card" onSubmit={submit}>
            <h2>Bon retour 👋</h2>
            <p className="sub">Connectez-vous pour retrouver votre playlist</p>

            <div className="field">
              <label>Email</label>
              <div className="input-box">
                <IonIcon icon={mailOutline} />
                <input type="email" placeholder="vous@exemple.com" autoComplete="email"
                  value={email} onChange={(e) => setEmail(e.target.value)} />
              </div>
            </div>

            <div className="field">
              <label>Mot de passe</label>
              <div className="input-box">
                <IonIcon icon={lockClosedOutline} />
                <input type={show ? 'text' : 'password'} placeholder="••••••••" autoComplete="current-password"
                  value={password} onChange={(e) => setPassword(e.target.value)} />
                <button type="button" className="eye" onClick={() => setShow(!show)}>
                  <IonIcon icon={show ? eyeOffOutline : eyeOutline} />
                </button>
              </div>
            </div>

            <button className="btn-primary" type="submit" disabled={loading}>
              {loading ? <div className="spinner" /> : 'Se connecter'}
            </button>

            <p className="switch">Pas encore de compte ?<Link to="/register">Créer un compte</Link></p>
          </form>
        </div>
      </IonContent>
    </IonPage>
  );
};

export default Login;