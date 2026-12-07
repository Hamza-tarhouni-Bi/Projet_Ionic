import { useState } from 'react';
import { IonPage, IonContent, IonIcon, useIonToast } from '@ionic/react';
import {
  mailOutline, lockClosedOutline, eyeOutline, eyeOffOutline,
  personOutline, calendarOutline, camera,
} from 'ionicons/icons';
import { Link, useNavigate } from 'react-router-dom';
import { register } from '../services/auth';
import { takePhoto } from '../services/camera';

const Register: React.FC = () => {
  const navigate = useNavigate();
  const [present] = useIonToast();
  const [photo, setPhoto] = useState('');
  const [show, setShow] = useState(false);
  const [loading, setLoading] = useState(false);
  const [form, setForm] = useState({ nom: '', prenom: '', age: '', email: '', password: '' });

  const set = (k: keyof typeof form) => (e: React.ChangeEvent<HTMLInputElement>) =>
    setForm({ ...form, [k]: e.target.value });

  const snap = async () => {
    try { setPhoto(await takePhoto()); } catch { /* annulé */ }
  };

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    const age = Number(form.age);
    if (!photo) return present({ message: 'Prenez une photo avec la caméra.', duration: 2500, color: 'warning' });
    if (!form.nom || !form.prenom || !form.email || !age) {
      return present({ message: 'Remplissez tous les champs.', duration: 2500, color: 'warning' });
    }
    if (form.password.length < 6) {
      return present({ message: 'Mot de passe : 6 caractères minimum.', duration: 2500, color: 'warning' });
    }
    setLoading(true);
    try {
      await register(form.email.trim(), form.password, {
        nom: form.nom.trim(), prenom: form.prenom.trim(), age, photo,
      });
      navigate('/home', { replace: true });
    } catch (err: any) {
      present({ message: 'Inscription impossible : ' + (err.message ?? 'erreur'), duration: 3500, color: 'danger' });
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
            <h1>Rejoignez <span>MovieMatch</span></h1>
            <p>Créez votre profil en 30 secondes</p>
          </div>

          <form className="auth-card" onSubmit={submit}>
            <div className={`avatar-picker ${photo ? 'has-photo' : ''}`} onClick={snap}>
              {photo ? (
                <img src={photo} alt="Photo de profil" />
              ) : (
                <div className="placeholder"><IonIcon icon={camera} />Photo</div>
              )}
              <div className="cam-badge"><IonIcon icon={camera} /></div>
            </div>

            <div className="row">
              <div className="field">
                <label>Prénom</label>
                <div className="input-box">
                  <IonIcon icon={personOutline} />
                  <input placeholder="Prénom" value={form.prenom} onChange={set('prenom')} />
                </div>
              </div>
              <div className="field">
                <label>Nom</label>
                <div className="input-box">
                  <input placeholder="Nom" value={form.nom} onChange={set('nom')} />
                </div>
              </div>
            </div>

            <div className="field">
              <label>Âge</label>
              <div className="input-box">
                <IonIcon icon={calendarOutline} />
                <input type="number" min={10} max={120} placeholder="Votre âge" value={form.age} onChange={set('age')} />
              </div>
            </div>

            <div className="field">
              <label>Email</label>
              <div className="input-box">
                <IonIcon icon={mailOutline} />
                <input type="email" placeholder="vous@exemple.com" autoComplete="email"
                  value={form.email} onChange={set('email')} />
              </div>
            </div>

            <div className="field">
              <label>Mot de passe</label>
              <div className="input-box">
                <IonIcon icon={lockClosedOutline} />
                <input type={show ? 'text' : 'password'} placeholder="6 caractères minimum" autoComplete="new-password"
                  value={form.password} onChange={set('password')} />
                <button type="button" className="eye" onClick={() => setShow(!show)}>
                  <IonIcon icon={show ? eyeOffOutline : eyeOutline} />
                </button>
              </div>
            </div>

            <button className="btn-primary" type="submit" disabled={loading}>
              {loading ? <div className="spinner" /> : 'Créer mon compte'}
            </button>

            <p className="switch">Déjà inscrit ?<Link to="/login">Se connecter</Link></p>
          </form>
        </div>
      </IonContent>
    </IonPage>
  );
};

export default Register;