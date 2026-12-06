import {
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  signOut,
   
  
} from 'firebase/auth';
import { doc, getDoc, setDoc } from 'firebase/firestore';
import { auth, db } from '../firebase';
import { useNavigate } from 'react-router';
import { useIonToast } from '@ionic/react';


export interface AppUser {
  uid: string;
  nom: string;
  prenom: string;
  age: number;
  photo: string;
  role: 'user' | 'admin';
  active: boolean;
  favoris: number[];
}


export async function register(
  email: string,
  password: string,
  data: { nom: string; prenom: string; age: number; photo: string }
): Promise<AppUser> {
  const cred = await createUserWithEmailAndPassword(auth, email, password);
  const user: AppUser = {
    uid: cred.user.uid,
    ...data,
    role: 'user',
    active: true,
    favoris: [],
  };
  await setDoc(doc(db, 'users', cred.user.uid), user);
  return user;
}
export async function getProfile(uid: string): Promise<AppUser> {
  const snap = await getDoc(doc(db, 'users', uid));
  return snap.data() as AppUser;
}


export async function login(email: string, password: string): Promise<AppUser> {
  const cred = await signInWithEmailAndPassword(auth, email, password);
  const profile = await getProfile(cred.user.uid);
  if (!profile.active) {
    await signOut(auth);
    throw new Error("Compte désactivé par l'administrateur.");
  }
  return profile;
}

export const logout = () => signOut(auth);