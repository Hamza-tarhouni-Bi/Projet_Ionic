import { useState } from 'react';
import { IonPage, IonContent, IonInput, IonButton, useIonToast } from '@ionic/react';
import { useNavigate } from 'react-router-dom';
import { register } from '../services/auth';
import { takePhoto } from '../services/camera';

const Register: React.FC = () => {
  const navigate = useNavigate();
  const [present] = useIonToast();
  const [photo, setPhoto] = useState('');
  const [form, setForm] = useState({ nom: '', prenom: '', age: '', email: '', password: '' });

  const set = (key: keyof typeof form) => (e: CustomEvent) =>
    setForm({ ...form, [key]: (e.detail.value ?? '') as string });

const snap = async () => {
    try { setPhoto(await takePhoto()); } catch {}
  };

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    const age = Number(form.age);
    if (!form.nom || !form.prenom || !form.email || form.password.length < 6 || !age || !photo) {
      return present({ message: 'Remplissez tous les champs (mot de passe 6+ caractères) et prenez une photo.', duration: 3000, color: 'warning' });
    }
    try {
      await register(form.email, form.password, { nom: form.nom, prenom: form.prenom, age, photo });
      navigate('/home', { replace: true });
    } catch (err: any) {
      present({ message: err.message, duration: 3000, color: 'danger' });
    }
  };

  return (
    <IonPage>
      <IonContent fullscreen className="ion-padding">
        <h1>Créer un compte</h1>
        <form onSubmit={submit}>
      <div className="ion-text-center">
            {photo && <img src={photo} alt="Photo" style={{ width: 120, height: 120, borderRadius: '50%', objectFit: 'cover' }} />}
            <IonButton fill="outline" onClick={snap}>Prendre une photo</IonButton>
          </div>
          <IonInput fill="outline" label="Nom" labelPlacement="floating" value={form.nom} onIonInput={set('nom')} />
          <br />
          <IonInput fill="outline" label="Prénom" labelPlacement="floating" value={form.prenom} onIonInput={set('prenom')} />
          <br />
          <IonInput fill="outline" label="Âge" labelPlacement="floating" type="number" value={form.age} onIonInput={set('age')} />
          <br />
          <IonInput fill="outline" label="Email" labelPlacement="floating" type="email" value={form.email} onIonInput={set('email')} />
          <br />
          <IonInput fill="outline" label="Mot de passe" labelPlacement="floating" type="password" value={form.password} onIonInput={set('password')} />
          <IonButton expand="block" type="submit" className="ion-margin-top">S'inscrire</IonButton>
          <IonButton expand="block" fill="clear" routerLink="/login">Déjà inscrit ? Se connecter</IonButton>
        </form>
      </IonContent>
    </IonPage>
  );
};

export default Register;