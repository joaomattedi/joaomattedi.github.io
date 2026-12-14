import { useState, useEffect, useCallback } from 'react';
import {
  collection, deleteDoc, doc, onSnapshot, setDoc,
} from 'firebase/firestore';
import { db } from '../../../lib/firebase';
import { GROUP_ID } from './useVolleyball';

// Only the app owner may list or change managers (see firestore.rules).
export function useManagers(enabled: boolean) {
  const [managers, setManagers] = useState<string[]>([]);

  useEffect(() => {
    if (!enabled) return undefined;
    return onSnapshot(
      collection(db, 'volleyball', GROUP_ID, 'managers'),
      (snap) => setManagers(snap.docs.map((d) => d.id).sort()),
      (err) => console.error('managers load failed', err),
    );
  }, [enabled]);

  const addManager = useCallback(async (email: string) => {
    const id = email.trim().toLowerCase();
    if (!id) return;
    await setDoc(doc(db, 'volleyball', GROUP_ID, 'managers', id), { addedAt: Date.now() });
  }, []);

  const removeManager = useCallback(async (email: string) => {
    await deleteDoc(doc(db, 'volleyball', GROUP_ID, 'managers', email));
  }, []);

  return { managers, addManager, removeManager };
}
