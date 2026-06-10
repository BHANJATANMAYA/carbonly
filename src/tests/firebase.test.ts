import { describe, it, expect, beforeEach } from 'vitest';
import { mockAuth, mockDb } from '../lib/firebase';

describe('Firebase Mock Services Layer', () => {
  beforeEach(() => {
    localStorage.clear();
    mockAuth.signOut();
  });

  describe('Mock Authentication API', () => {
    it('successfully signs up and triggers auth state change listeners', async () => {
      const email = 'green@carbonly.earth';
      
      let listenerCalled = false;
      let listenerUser: any = null;
      
      const unsubscribe = mockAuth.onAuthStateChanged((user) => {
        listenerCalled = true;
        listenerUser = user;
      });

      // Sign up
      const res = await mockAuth.createUserWithEmailAndPassword(email);
      expect(res.user.email).toBe(email);
      
      // Wait for async auth notify
      await new Promise((resolve) => setTimeout(resolve, 60));
      
      expect(listenerCalled).toBe(true);
      expect(listenerUser?.email).toBe(email);

      unsubscribe();
    });

    it('successfully logs out and clears mock user context', async () => {
      await mockAuth.signInWithEmailAndPassword('hero@carbonly.earth');
      
      await mockAuth.signOut();
      expect(mockAuth.currentUser).toBeNull();
    });
  });

  describe('Mock Firestore database API', () => {
    it('sets and retrieves a document by reference key', async () => {
      const collectionRef = mockDb.collection('users');
      const docRef = mockDb.doc(collectionRef, 'user_a');
      const data = { points: 120, name: 'Eco Hero' };

      await mockDb.setDoc(docRef, data);
      
      const docSnap = await mockDb.getDoc(docRef);
      expect(docSnap.exists()).toBe(true);
      expect(docSnap.data()).toEqual(data);
      expect(docSnap.id).toBe('user_a');
    });

    it('returns exists() as false for missing documents', async () => {
      const collectionRef = mockDb.collection('nonexistent');
      const docRef = mockDb.doc(collectionRef, 'random_id');
      
      const docSnap = await mockDb.getDoc(docRef);
      expect(docSnap.exists()).toBe(false);
      expect(docSnap.data()).toBeNull();
    });

    it('adds document and returns dynamic reference keys', async () => {
      const colRef = mockDb.collection('goals');
      const data = { title: 'Compost scraps', targetKg: 20 };

      const res = await mockDb.addDoc(colRef, data);
      expect(res.id).toBeDefined();

      const docSnap = await mockDb.getDoc(mockDb.doc(colRef, res.id));
      expect(docSnap.exists()).toBe(true);
      expect(docSnap.data()?.title).toBe('Compost scraps');
    });

    it('queries documents based on exact criteria filters', async () => {
      const colRef = mockDb.collection('tasks');
      
      // Insert mock docs
      await mockDb.setDoc(mockDb.doc(colRef, 't1'), { category: 'transport', name: 'Bike' });
      await mockDb.setDoc(mockDb.doc(colRef, 't2'), { category: 'waste', name: 'Recycle' });
      await mockDb.setDoc(mockDb.doc(colRef, 't3'), { category: 'transport', name: 'Metro' });

      // Create filter query
      const q = mockDb.query(colRef, mockDb.where('category', '==', 'transport'));
      const querySnap = await mockDb.getDocs(q);

      expect(querySnap.size).toBe(2);
      
      const names = querySnap.docs.map(d => d.data().name);
      expect(names).toContain('Bike');
      expect(names).toContain('Metro');
      expect(names).not.toContain('Recycle');
    });
  });
});
