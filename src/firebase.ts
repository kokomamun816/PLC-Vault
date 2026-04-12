import { initializeApp } from 'firebase/app';
import { getAuth, GoogleAuthProvider, signInWithPopup, signOut, onAuthStateChanged, User, signInWithEmailAndPassword, createUserWithEmailAndPassword } from 'firebase/auth';
import { getFirestore, doc, getDocFromServer, enableIndexedDbPersistence } from 'firebase/firestore';
import { getStorage, ref, uploadBytes, getDownloadURL, uploadBytesResumable, deleteObject } from 'firebase/storage';
import firebaseConfig from '../firebase-applet-config.json';

// Initialize Firebase
const app = initializeApp(firebaseConfig);
export const auth = getAuth(app);

// Use (default) if firestoreDatabaseId is not provided or empty
const databaseId = firebaseConfig.firestoreDatabaseId && firebaseConfig.firestoreDatabaseId !== '' 
  ? firebaseConfig.firestoreDatabaseId 
  : '(default)';

export const db = getFirestore(app, databaseId);

// Storage initialization
// We use the default bucket from the app config if available
export const storage = getStorage(app);
export const googleProvider = new GoogleAuthProvider();

// Error Handling Spec for Firestore Operations
export enum OperationType {
  CREATE = 'create',
  UPDATE = 'update',
  DELETE = 'delete',
  LIST = 'list',
  GET = 'get',
  WRITE = 'write',
}

export interface FirestoreErrorInfo {
  error: string;
  operationType: OperationType;
  path: string | null;
  authInfo: {
    userId: string | undefined;
    email: string | null | undefined;
    emailVerified: boolean | undefined;
    isAnonymous: boolean | undefined;
    tenantId: string | null | undefined;
    providerInfo: {
      providerId: string;
      displayName: string | null;
      email: string | null;
      photoUrl: string | null;
    }[];
  }
}

export function handleFirestoreError(error: unknown, operationType: OperationType, path: string | null) {
  // Ensure error is not undefined or null
  const safeError = error || new Error('Unknown error');
  
  const errInfo: FirestoreErrorInfo = {
    error: safeError instanceof Error ? safeError.message : String(safeError),
    authInfo: {
      userId: auth.currentUser?.uid || 'anonymous',
      email: auth.currentUser?.email || 'N/A',
      emailVerified: auth.currentUser?.emailVerified || false,
      isAnonymous: auth.currentUser?.isAnonymous || true,
      tenantId: auth.currentUser?.tenantId || null,
      providerInfo: auth.currentUser?.providerData.map(provider => ({
        providerId: provider.providerId,
        displayName: provider.displayName || 'N/A',
        email: provider.email || 'N/A',
        photoUrl: provider.photoURL || 'N/A'
      })) || []
    },
    operationType,
    path
  };
  
  const jsonString = JSON.stringify(errInfo);
  console.error('Firestore Error:', jsonString);
  throw new Error(jsonString);
}

// Validate Connection to Firestore and Storage
async function testConnections() {
  console.log("[Firebase] Testing service connections...");
  
  // Test Firestore
  try {
    const testDoc = doc(db, 'test', 'connection');
    await getDocFromServer(testDoc);
    console.log("[Firebase] Firestore connection: SUCCESS");
  } catch (error) {
    const errorMessage = error instanceof Error ? error.message : String(error);
    console.error("[Firebase] Firestore connection FAILED:", errorMessage);
    
    if (errorMessage.includes('the client is offline')) {
      console.error("CRITICAL: Firestore is OFFLINE. Check Project ID and Database ID.");
    }
  }

  // Test Storage
  try {
    // We can't easily "test" storage without a specific file, 
    // but we can check if the storage instance is initialized.
    if (storage) {
      console.log("[Firebase] Storage instance: INITIALIZED");
      console.log("[Firebase] Storage bucket:", storage.app.options.storageBucket);
    } else {
      throw new Error("Storage instance is null");
    }
  } catch (error) {
    console.error("[Firebase] Storage connection FAILED:", error);
  }
}
testConnections();

export { 
  signInWithPopup, 
  signOut, 
  onAuthStateChanged, 
  signInWithEmailAndPassword, 
  createUserWithEmailAndPassword, 
  ref, 
  uploadBytes, 
  getDownloadURL,
  uploadBytesResumable,
  deleteObject
};
export type { User };
