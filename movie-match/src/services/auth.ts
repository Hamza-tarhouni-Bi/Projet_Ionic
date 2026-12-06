import {
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  signOut,
} from 'firebase/auth';
import { doc, getDoc, setDoc } from 'firebase/firestore';
import { auth, db } from '../firebase';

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
