import { useState } from 'react';
import { IonPage, IonContent, IonInput, IonButton, useIonToast } from '@ionic/react';
import { useNavigate } from 'react-router-dom';
import { login } from '../services/auth';

const Login: React.FC = () => {
  const navigate = useNavigate();
  const [present] = useIonToast();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const profile = await login(email, password);
      navigate(profile.role === 'admin' ? '/admin' : '/home', { replace: true });
    } catch (err: any) {
      present({ message: err.message, duration: 3000, color: 'danger' });
    }
  };

  return (
    <IonPage>
      <IonContent fullscreen className="ion-padding">
        <h1>🎬 MovieMatch</h1>
        <form onSubmit={submit}>
          <IonInput fill="outline" label="Email" labelPlacement="floating" type="email"
            value={email} onIonInput={(e) => setEmail(e.detail.value ?? '')} />
          <br />
          <IonInput fill="outline" label="Mot de passe" labelPlacement="floating" type="password"
            value={password} onIonInput={(e) => setPassword(e.detail.value ?? '')} />
          <IonButton expand="block" type="submit" className="ion-margin-top">Se connecter</IonButton>
          <IonButton expand="block" fill="clear" routerLink="/register">Créer un compte</IonButton>
        </form>
      </IonContent>
    </IonPage>
  );
};

export default Login;