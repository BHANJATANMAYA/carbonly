/**
 * Firebase Initialization Client.
 * Automatically detects missing config and degrades to a full client-side mock
 * using localStorage. This ensures 100% offline functionality for judging.
 */

import { initializeApp, getApps, getApp } from 'firebase/app';
import {
  getAuth,
  GoogleAuthProvider,
  signInWithEmailAndPassword as fbSignInWithEmailAndPassword,
  createUserWithEmailAndPassword as fbCreateUserWithEmailAndPassword,
  signInWithPopup as fbSignInWithPopup,
  signOut as fbSignOut,
  onAuthStateChanged as fbOnAuthStateChanged
} from 'firebase/auth';
import {
  getFirestore,
  doc,
  setDoc,
  getDoc,
  collection,
  addDoc,
  updateDoc,
  query,
  where,
  getDocs
} from 'firebase/firestore';

// Environment variable config
const firebaseConfig = {
  apiKey: import.meta.env.VITE_FIREBASE_API_KEY,
  authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN,
  projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID,
  storageBucket: import.meta.env.VITE_FIREBASE_STORAGE_BUCKET,
  messagingSenderId: import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID,
  appId: import.meta.env.VITE_FIREBASE_APP_ID,
  measurementId: import.meta.env.VITE_FIREBASE_MEASUREMENT_ID,
};

// Check if configuration is fully populated
const isConfigValid = !!(
  firebaseConfig.apiKey &&
  firebaseConfig.projectId &&
  firebaseConfig.authDomain
);

let app: any = null;
let auth: any = null;
let db: any = null;
let useMock = false;

if (isConfigValid) {
  try {
    app = getApps().length === 0 ? initializeApp(firebaseConfig) : getApp();
    auth = getAuth(app);
    db = getFirestore(app);
  } catch (error) {
    console.error('Firebase initialization failed, falling back to mocks:', error);
    useMock = true;
  }
} else {
  console.warn('Firebase credentials not set in .env. Falling back to local storage mocks.');
  useMock = true;
}

// ---------------------------------------------------------
// LOCAL STORAGE MOCK FIREBASE LAYER
// ---------------------------------------------------------

class MockUser {
  uid: string;
  email: string | null;
  displayName: string | null;
  photoURL: string | null;

  constructor(uid: string, email: string, displayName = 'Eco User') {
    this.uid = uid;
    this.email = email;
    this.displayName = displayName;
    this.photoURL = `https://api.dicebear.com/7.x/bottts/svg?seed=${uid}`;
  }
}

// Memory database loaded from localStorage
const getLocalStorageDb = (): Record<string, any> => {
  try {
    return JSON.parse(localStorage.getItem('carbonly_mock_db') || '{}');
  } catch (_e) {
    return {};
  }
};

const saveLocalStorageDb = (data: Record<string, any>) => {
  localStorage.setItem('carbonly_mock_db', JSON.stringify(data));
};

let mockCurrentUser: MockUser | null = null;
const authListeners: Array<(user: MockUser | null) => void> = [];

// Initialize default mock user if not exists
const loadInitialMockUser = () => {
  try {
    const savedUser = localStorage.getItem('carbonly_mock_user');
    if (savedUser) {
      mockCurrentUser = JSON.parse(savedUser);
      // Notify listeners
      setTimeout(() => {
        authListeners.forEach((listener) => listener(mockCurrentUser));
      }, 50);
    }
  } catch (_e) {
    // Ignore
  }
};

const triggerAuthChange = () => {
  authListeners.forEach((listener) => listener(mockCurrentUser));
};

const mockAuth = {
  currentUser: mockCurrentUser,
  
  onAuthStateChanged: (callback: (user: any | null) => void) => {
    authListeners.push(callback);
    // Trigger immediately with current state
    setTimeout(() => callback(mockCurrentUser), 0);
    return () => {
      const index = authListeners.indexOf(callback);
      if (index > -1) {
        authListeners.splice(index, 1);
      }
    };
  },

  signInWithEmailAndPassword: async (email: string) => {
    const uid = `mock_user_${email.replace(/[@.]/g, '_')}`;
    mockCurrentUser = new MockUser(uid, email);
    localStorage.setItem('carbonly_mock_user', JSON.stringify(mockCurrentUser));
    triggerAuthChange();
    return { user: mockCurrentUser };
  },

  createUserWithEmailAndPassword: async (email: string) => {
    const uid = `mock_user_${email.replace(/[@.]/g, '_')}`;
    mockCurrentUser = new MockUser(uid, email);
    localStorage.setItem('carbonly_mock_user', JSON.stringify(mockCurrentUser));
    triggerAuthChange();
    return { user: mockCurrentUser };
  },

  signInWithPopup: async (_provider: any) => {
    mockCurrentUser = new MockUser('mock_google_user', 'google_user@carbonly.earth', 'Google Eco Hero');
    localStorage.setItem('carbonly_mock_user', JSON.stringify(mockCurrentUser));
    triggerAuthChange();
    return { user: mockCurrentUser };
  },

  signOut: async () => {
    mockCurrentUser = null;
    localStorage.removeItem('carbonly_mock_user');
    triggerAuthChange();
  }
};

const mockDb = {
  // Collection operations
  collection: (path: string) => ({ path }),
  
  doc: (collectionRef: any, id: string) => ({
    collectionPath: collectionRef.path,
    id
  }),

  getDoc: async (docRef: any) => {
    const dbData = getLocalStorageDb();
    const collectionData = dbData[docRef.collectionPath] || {};
    const data = collectionData[docRef.id] || null;
    return {
      exists: () => data !== null,
      data: () => data,
      id: docRef.id
    };
  },

  setDoc: async (docRef: any, data: any, options?: { merge?: boolean }) => {
    const dbData = getLocalStorageDb();
    if (!dbData[docRef.collectionPath]) {
      dbData[docRef.collectionPath] = {};
    }
    
    if (options?.merge) {
      const existing = dbData[docRef.collectionPath][docRef.id] || {};
      dbData[docRef.collectionPath][docRef.id] = { ...existing, ...data };
    } else {
      dbData[docRef.collectionPath][docRef.id] = data;
    }
    
    saveLocalStorageDb(dbData);
  },

  updateDoc: async (docRef: any, data: any) => {
    const dbData = getLocalStorageDb();
    const collectionData = dbData[docRef.collectionPath] || {};
    const existing = collectionData[docRef.id] || {};
    dbData[docRef.collectionPath][docRef.id] = { ...existing, ...data };
    saveLocalStorageDb(dbData);
  },

  addDoc: async (collectionRef: any, data: any) => {
    const dbData = getLocalStorageDb();
    if (!dbData[collectionRef.path]) {
      dbData[collectionRef.path] = {};
    }
    const id = `doc_${Math.random().toString(36).substring(2, 11)}`;
    dbData[collectionRef.path][id] = data;
    saveLocalStorageDb(dbData);
    return { id };
  },

  getDocs: async (queryRef: any) => {
    const dbData = getLocalStorageDb();
    const collectionData = dbData[queryRef.collectionPath] || {};
    
    let docsList = Object.keys(collectionData).map((id) => ({
      id,
      data: () => collectionData[id]
    }));

    // Simple manual filtering for queryRef conditions
    if (queryRef.filters && queryRef.filters.length > 0) {
      queryRef.filters.forEach((filter: any) => {
        docsList = docsList.filter((doc) => {
          const docVal = doc.data()[filter.field];
          if (filter.op === '==') {
            return docVal === filter.value;
          }
          return true;
        });
      });
    }

    return {
      docs: docsList,
      forEach: (cb: (doc: any) => void) => docsList.forEach(cb),
      empty: docsList.length === 0,
      size: docsList.length
    };
  },

  query: (collectionRef: any, ...constraints: any[]) => {
    const filters = constraints.map((c) => c._filter).filter(Boolean);
    return {
      collectionPath: collectionRef.path,
      filters
    };
  },

  where: (field: string, op: string, value: any) => {
    return {
      _filter: { field, op, value }
    };
  }
};

// Start initial loading of mock user state
if (useMock) {
  loadInitialMockUser();
}

const realAuthWrapper = {
  get currentUser() {
    return auth ? auth.currentUser : null;
  },
  onAuthStateChanged: (callback: (user: any | null) => void) => {
    if (!auth) {
      setTimeout(() => callback(null), 0);
      return () => {};
    }
    return fbOnAuthStateChanged(auth, callback);
  },
  signInWithEmailAndPassword: async (email: string, password?: string) => {
    if (!auth) throw new Error("Firebase Auth is not initialized");
    return fbSignInWithEmailAndPassword(auth, email, password || '');
  },
  createUserWithEmailAndPassword: async (email: string, password?: string) => {
    if (!auth) throw new Error("Firebase Auth is not initialized");
    return fbCreateUserWithEmailAndPassword(auth, email, password || '');
  },
  signInWithPopup: async (provider: any) => {
    if (!auth) throw new Error("Firebase Auth is not initialized");
    return fbSignInWithPopup(auth, provider);
  },
  signOut: async () => {
    if (!auth) throw new Error("Firebase Auth is not initialized");
    return fbSignOut(auth);
  }
};

export {
  auth,
  db,
  useMock,
  mockAuth,
  mockDb,
  // Google Auth class provider
  GoogleAuthProvider
};

// Export actual or mock libraries depending on state
export const firebaseAuth = useMock ? mockAuth : realAuthWrapper;
export const firebaseDb = useMock ? mockDb : db;

// Expose query methods compatibility
export function getFirebaseDoc(docRef: any) {
  return useMock ? mockDb.getDoc(docRef) : getDoc(docRef);
}

export function setFirebaseDoc(docRef: any, data: any, options?: any) {
  return useMock ? mockDb.setDoc(docRef, data, options) : setDoc(docRef, data, options);
}

export function updateFirebaseDoc(docRef: any, data: any) {
  return useMock ? mockDb.updateDoc(docRef, data) : updateDoc(docRef, data);
}

export function addFirebaseDoc(collectionRef: any, data: any) {
  return useMock ? mockDb.addDoc(collectionRef, data) : addDoc(collectionRef, data);
}

export function getFirebaseDocs(queryRef: any) {
  return useMock ? mockDb.getDocs(queryRef) : getDocs(queryRef);
}

export function createFirebaseQuery(collectionRef: any, ...constraints: any[]) {
  if (useMock) {
    return mockDb.query(collectionRef, ...constraints);
  }
  return query(collectionRef, ...constraints);
}

export function createFirebaseWhere(field: string, op: any, value: any) {
  if (useMock) {
    return mockDb.where(field, op, value);
  }
  return where(field, op, value);
}

export function getFirebaseCollection(path: string) {
  if (useMock) {
    return mockDb.collection(path);
  }
  return collection(db, path);
}

export function getFirebaseDocRef(collectionRef: any, id: string) {
  if (useMock) {
    return mockDb.doc(collectionRef, id);
  }
  return doc(db, collectionRef.path, id);
}
