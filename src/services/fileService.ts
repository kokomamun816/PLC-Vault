import { 
  collection, 
  doc, 
  onSnapshot, 
  query, 
  orderBy, 
  setDoc, 
  deleteDoc,
  addDoc
} from 'firebase/firestore';
import { 
  ref, 
  uploadBytesResumable, 
  getDownloadURL, 
  deleteObject 
} from 'firebase/storage';
import { db, storage, handleFirestoreError, OperationType } from '../firebase';
import { FileItem } from '../types';

export const FileService = {
  // Subscribe to user files
  subscribeToFiles: (uid: string, callback: (files: FileItem[]) => void) => {
    const path = `users/${uid}/files`;
    const q = query(collection(db, path), orderBy('createdAt', 'desc'));
    return onSnapshot(q, (snapshot) => {
      const files = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as FileItem));
      callback(files);
    }, (error) => {
      handleFirestoreError(error, OperationType.LIST, path);
    });
  },

  // Subscribe to global files (Shared Library)
  subscribeToGlobalFiles: (callback: (files: FileItem[]) => void) => {
    const path = 'shared_files';
    const q = query(collection(db, path), orderBy('createdAt', 'desc'));
    return onSnapshot(q, (snapshot) => {
      const files = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as FileItem));
      callback(files);
    }, (error) => {
      handleFirestoreError(error, OperationType.LIST, path);
    });
  },

  // Upload file to storage and save metadata to Firestore
  uploadFile: async (
    uid: string, 
    file: File, 
    category: string = 'general',
    isGlobal: boolean = false,
    onProgress?: (progress: number) => void
  ) => {
    const fileId = `${Date.now()}-${file.name}`;
    const storagePath = isGlobal ? `shared/files/${fileId}` : `users/${uid}/files/${fileId}`;
    const storageRef = ref(storage, storagePath);
    
    const uploadTask = uploadBytesResumable(storageRef, file);

    return new Promise<FileItem>((resolve, reject) => {
      uploadTask.on('state_changed', 
        (snapshot) => {
          const progress = (snapshot.bytesTransferred / snapshot.totalBytes) * 100;
          onProgress?.(progress);
        }, 
        (error) => reject(error), 
        async () => {
          const downloadURL = await getDownloadURL(uploadTask.snapshot.ref);
          
          const fileMetadata: Omit<FileItem, 'id'> = {
            name: file.name,
            type: file.type,
            size: file.size,
            url: downloadURL,
            storagePath,
            category,
            tags: [],
            isFavorite: false,
            createdAt: new Date().toISOString(),
            uid
          };

          try {
            const collectionPath = isGlobal ? 'shared_files' : `users/${uid}/files`;
            const docRef = await addDoc(collection(db, collectionPath), fileMetadata);
            resolve({ id: docRef.id, ...fileMetadata });
          } catch (error) {
            handleFirestoreError(error, OperationType.CREATE, isGlobal ? 'shared_files' : `users/${uid}/files`);
            reject(error);
          }
        }
      );
    });
  },

  // Update file metadata
  updateFile: async (uid: string, fileId: string, updates: Partial<FileItem>, isGlobal: boolean = false) => {
    const path = isGlobal ? `shared_files/${fileId}` : `users/${uid}/files/${fileId}`;
    try {
      const ref = doc(db, isGlobal ? 'shared_files' : `users/${uid}/files`, fileId);
      await setDoc(ref, { ...updates, updatedAt: new Date().toISOString() }, { merge: true });
    } catch (error) {
      handleFirestoreError(error, OperationType.UPDATE, path);
    }
  },

  // Delete file from storage and Firestore
  deleteFile: async (uid: string, fileId: string, storagePath: string, isGlobal: boolean = false) => {
    try {
      // 1. Delete from Storage
      const storageRef = ref(storage, storagePath);
      await deleteObject(storageRef);

      // 2. Delete from Firestore
      const collectionPath = isGlobal ? 'shared_files' : `users/${uid}/files`;
      await deleteDoc(doc(db, collectionPath, fileId));
    } catch (error) {
      handleFirestoreError(error, OperationType.DELETE, isGlobal ? `shared_files/${fileId}` : `users/${uid}/files/${fileId}`);
    }
  }
};
