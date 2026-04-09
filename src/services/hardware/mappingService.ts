import { 
  collection, 
  doc, 
  getDoc, 
  getDocs, 
  addDoc, 
  updateDoc, 
  deleteDoc, 
  query, 
  where, 
  orderBy,
  onSnapshot
} from 'firebase/firestore';
import { db, handleFirestoreError, OperationType } from '../../firebase';
import { ProjectComponentMapping } from '../../types';

const COLLECTION = 'projectComponentMaps';

export const MappingService = {
  /**
   * Get all mappings for a specific project
   */
  getByProject: async (projectId: string): Promise<ProjectComponentMapping[]> => {
    try {
      const q = query(collection(db, COLLECTION), where('projectId', '==', projectId));
      const snapshot = await getDocs(q);
      return snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as any));
    } catch (error) {
      handleFirestoreError(error, OperationType.LIST, COLLECTION);
      return [];
    }
  },

  /**
   * Subscribe to mappings for a specific project
   */
  subscribeByProject: (projectId: string, callback: (mappings: ProjectComponentMapping[]) => void) => {
    const q = query(collection(db, COLLECTION), where('projectId', '==', projectId));
    return onSnapshot(q, (snapshot) => {
      const mappings = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as any));
      callback(mappings);
    }, (error) => {
      handleFirestoreError(error, OperationType.LIST, COLLECTION);
    });
  },

  /**
   * Add a new mapping
   */
  add: async (data: ProjectComponentMapping): Promise<string> => {
    try {
      const docRef = await addDoc(collection(db, COLLECTION), data);
      return docRef.id;
    } catch (error) {
      handleFirestoreError(error, OperationType.CREATE, COLLECTION);
      throw error;
    }
  },

  /**
   * Update an existing mapping
   */
  update: async (id: string, data: Partial<ProjectComponentMapping>): Promise<void> => {
    try {
      const docRef = doc(db, COLLECTION, id);
      await updateDoc(docRef, data);
    } catch (error) {
      handleFirestoreError(error, OperationType.UPDATE, `${COLLECTION}/${id}`);
      throw error;
    }
  },

  /**
   * Delete a mapping
   */
  delete: async (id: string): Promise<void> => {
    try {
      const docRef = doc(db, COLLECTION, id);
      await deleteDoc(docRef);
    } catch (error) {
      handleFirestoreError(error, OperationType.DELETE, `${COLLECTION}/${id}`);
      throw error;
    }
  },

  /**
   * Batch update mappings for a project (useful for admin re-ordering or bulk edits)
   */
  updateBatch: async (mappings: { id?: string; data: ProjectComponentMapping }[]): Promise<void> => {
    // Note: For simplicity, we're doing individual updates. 
    // In a production app, you might use writeBatch()
    try {
      const promises = mappings.map(m => {
        if (m.id) {
          return updateDoc(doc(db, COLLECTION, m.id), m.data as any);
        } else {
          return addDoc(collection(db, COLLECTION), m.data);
        }
      });
      await Promise.all(promises);
    } catch (error) {
      handleFirestoreError(error, OperationType.WRITE, COLLECTION);
      throw error;
    }
  }
};
