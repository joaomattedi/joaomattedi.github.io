import { useState, useEffect, useCallback } from 'react';
import {
  collection,
  addDoc,
  deleteDoc,
  updateDoc,
  doc,
  onSnapshot,
  query,
  orderBy,
  writeBatch,
  WriteBatch,
} from 'firebase/firestore';
import { db } from '../../../lib/firebase';
import { Transaction } from '../types';

export function useFinance(uid: string) {
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [loading, setLoading] = useState(true);

  const collectionRef = useCallback(() => collection(db, 'users', uid, 'transactions'), [uid]);

  useEffect(() => {
    if (!uid) return;
    const q = query(collectionRef(), orderBy('date', 'desc'));
    const unsubscribe = onSnapshot(q, (snapshot) => {
      const docs = snapshot.docs.map((d) => ({ id: d.id, ...d.data() } as Transaction));
      setTransactions(docs);
      setLoading(false);
    });
    return unsubscribe;
  }, [uid, collectionRef]);

  const addTransaction = useCallback(async (transaction: Omit<Transaction, 'id'>) => {
    await addDoc(collectionRef(), { ...transaction, createdAt: Date.now() });
  }, [collectionRef]);

  // Adds imported transactions and removes the ones replaced by them.
  // Firestore batches cap at 500 writes; each chunk is atomic.
  const importTransactions = useCallback(async (list: Omit<Transaction, 'id'>[], removeIds: string[] = []) => {
    const now = Date.now();
    const writes = [
      ...list.map((t, i) => (batch: WriteBatch) => batch.set(doc(collectionRef()), { ...t, createdAt: now + i })),
      ...removeIds.map((id) => (batch: WriteBatch) => batch.delete(doc(db, 'users', uid, 'transactions', id))),
    ];
    for (let i = 0; i < writes.length; i += 500) {
      const batch = writeBatch(db);
      writes.slice(i, i + 500).forEach((write) => write(batch));
      // eslint-disable-next-line no-await-in-loop
      await batch.commit();
    }
  }, [uid, collectionRef]);

  const deleteTransaction = useCallback(async (id: string) => {
    await deleteDoc(doc(db, 'users', uid, 'transactions', id));
  }, [uid]);

  const togglePaid = useCallback(async (id: string, isPaid: boolean) => {
    await updateDoc(doc(db, 'users', uid, 'transactions', id), { isPaid });
  }, [uid]);

  const updateTransaction = useCallback(async (id: string, data: Omit<Transaction, 'id'>) => {
    await updateDoc(doc(db, 'users', uid, 'transactions', id), { ...data });
  }, [uid]);

  // Compares the YYYY-MM prefix so an invalid day (e.g. 11-31) can't spill into the next month
  const getByMonth = useCallback(
    (year: number, month: number) => {
      const prefix = `${year}-${String(month).padStart(2, '0')}`;
      return transactions.filter((t) => t.date.startsWith(prefix));
    },
    [transactions],
  );

  const getTotals = useCallback((list: Transaction[]) => {
    const income = list.filter((t) => t.type === 'income').reduce((acc, t) => acc + t.amount, 0);
    const expense = list.filter((t) => t.type === 'expense').reduce((acc, t) => acc + t.amount, 0);
    return { income, expense, balance: income - expense };
  }, []);

  /**
   * Copies fixed expenses into the given month from the most recent earlier month
   * that has any (not just the previous one, so gaps in usage don't break it).
   * Returns how many were added and where they came from, for user feedback.
   */
  const seedFixedExpenses = useCallback(
    async (year: number, month: number) => {
      const target = `${year}-${String(month).padStart(2, '0')}`;
      const fixed = transactions.filter((t) => t.isFixed && t.type === 'expense');

      const sourceMonth = fixed
        .map((t) => t.date.slice(0, 7))
        .filter((m) => m < target)
        .sort()
        .pop();
      if (!sourceMonth) return { added: 0, sourceMonth: null };

      const current = fixed.filter((t) => t.date.startsWith(target));
      const lastDay = new Date(year, month, 0).getDate();
      const toAdd = fixed
        .filter((t) => t.date.startsWith(sourceMonth))
        .filter((t) => !current.some((c) => c.description === t.description && c.category === t.category));

      const batch = writeBatch(db);
      const now = Date.now();
      toAdd.forEach((t, i) => {
        const day = Math.min(Number(t.date.slice(8, 10)), lastDay);
        batch.set(doc(collectionRef()), {
          type: t.type,
          amount: t.amount,
          description: t.description,
          category: t.category,
          date: `${target}-${String(day).padStart(2, '0')}`,
          isFixed: true,
          isPaid: false,
          createdAt: now + i,
          ...(t.account && { account: t.account }),
        });
      });
      if (toAdd.length > 0) await batch.commit();
      return { added: toAdd.length, sourceMonth };
    },
    [transactions, collectionRef],
  );

  return { transactions, loading, addTransaction, importTransactions, updateTransaction, deleteTransaction, togglePaid, getByMonth, getTotals, seedFixedExpenses };
}
