import { useState, useEffect } from 'react';
import { onAuthStateChanged, signInWithPopup, signOut, User } from 'firebase/auth';
import { doc, getDoc } from 'firebase/firestore';
import { auth, googleProvider, db } from '../lib/firebase';

export function useAuth() {
  const [user, setUser] = useState<User | null>(null);
  const [isAllowed, setIsAllowed] = useState(false);
  const [isVolleyballManager, setIsVolleyballManager] = useState(false);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (u) => {
      // Stay in loading until access is known, so screens never flash
      // "Sem acesso" between sign-in and the access check.
      setLoading(true);
      if (u?.email) {
        const email = u.email.trim().toLowerCase();
        const [allowed, manager] = await Promise.all([
          getDoc(doc(db, 'allowlist', email)).then((s) => s.exists()).catch((err) => {
            console.error('allowlist check failed', err);
            return false;
          }),
          // Volleyball managers only get the /volleyball-manager page.
          getDoc(doc(db, 'volleyball', 'main', 'managers', email)).then((s) => s.exists()).catch(() => false),
        ]);
        setIsAllowed(allowed);
        setIsVolleyballManager(manager);
      } else {
        setIsAllowed(false);
        setIsVolleyballManager(false);
      }
      setUser(u);
      setLoading(false);
    });
    return unsubscribe;
  }, []);

  async function signIn() {
    await signInWithPopup(auth, googleProvider);
  }

  async function logOut() {
    await signOut(auth);
  }

  return {
    user, loading, isAllowed, isVolleyballManager, signIn, logOut,
  };
}
