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
import { HardwareComponent } from '../../types';
import { HardwareUtils } from './utils';

const COLLECTION = 'components';

export const ComponentService = {
  /**
   * Get all active components
   */
  getAll: async (): Promise<HardwareComponent[]> => {
    try {
      const q = query(collection(db, COLLECTION), orderBy('name'));
      const snapshot = await getDocs(q);
      return snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as HardwareComponent));
    } catch (error) {
      handleFirestoreError(error, OperationType.LIST, COLLECTION);
      return [];
    }
  },

  /**
   * Subscribe to real-time updates
   */
  subscribe: (callback: (components: HardwareComponent[]) => void) => {
    const q = query(collection(db, COLLECTION), where('status', '==', 'active'), orderBy('name'));
    return onSnapshot(q, (snapshot) => {
      const components = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as HardwareComponent));
      callback(components);
    }, (error) => {
      handleFirestoreError(error, OperationType.LIST, COLLECTION);
    });
  },

  /**
   * Get a single component by ID
   */
  getById: async (id: string): Promise<HardwareComponent | null> => {
    try {
      const docRef = doc(db, COLLECTION, id);
      const docSnap = await getDoc(docRef);
      return docSnap.exists() ? ({ id: docSnap.id, ...docSnap.data() } as HardwareComponent) : null;
    } catch (error) {
      handleFirestoreError(error, OperationType.GET, `${COLLECTION}/${id}`);
      return null;
    }
  },

  /**
   * Add a new component
   */
  add: async (data: Omit<HardwareComponent, 'id' | 'createdAt' | 'updatedAt' | 'slug'>): Promise<string> => {
    // Validate duplicate name
    const isDup = await HardwareUtils.isDuplicate(COLLECTION, 'name', data.name);
    if (isDup) throw new Error(`A component with the name "${data.name}" already exists.`);

    const slug = HardwareUtils.generateSlug(data.name);
    const timestamps = HardwareUtils.getTimestamps(true);

    try {
      const docRef = await addDoc(collection(db, COLLECTION), {
        ...data,
        slug,
        ...timestamps
      });
      return docRef.id;
    } catch (error) {
      handleFirestoreError(error, OperationType.CREATE, COLLECTION);
      throw error;
    }
  },

  /**
   * Update an existing component
   */
  update: async (id: string, data: Partial<HardwareComponent>): Promise<void> => {
    if (data.name) {
      const isDup = await HardwareUtils.isDuplicate(COLLECTION, 'name', data.name, id);
      if (isDup) throw new Error(`A component with the name "${data.name}" already exists.`);
      data.slug = HardwareUtils.generateSlug(data.name);
    }

    const timestamps = HardwareUtils.getTimestamps(false);

    try {
      const docRef = doc(db, COLLECTION, id);
      await updateDoc(docRef, {
        ...data,
        ...timestamps
      });
    } catch (error) {
      handleFirestoreError(error, OperationType.UPDATE, `${COLLECTION}/${id}`);
      throw error;
    }
  },

  /**
   * Delete a component (Soft delete by changing status or hard delete)
   */
  delete: async (id: string, hardDelete: boolean = false): Promise<void> => {
    try {
      const docRef = doc(db, COLLECTION, id);
      if (hardDelete) {
        await deleteDoc(docRef);
      } else {
        await updateDoc(docRef, { 
          status: 'archived',
          ...HardwareUtils.getTimestamps(false)
        });
      }
    } catch (error) {
      handleFirestoreError(error, OperationType.DELETE, `${COLLECTION}/${id}`);
      throw error;
    }
  },

  /**
   * Filter components by category or type
   */
  filter: async (filters: { categoryId?: string; ioType?: string }): Promise<HardwareComponent[]> => {
    try {
      let q = query(collection(db, COLLECTION), where('status', '==', 'active'));
      
      if (filters.categoryId) {
        q = query(q, where('categoryId', '==', filters.categoryId));
      }
      if (filters.ioType) {
        q = query(q, where('ioType', '==', filters.ioType));
      }

      const snapshot = await getDocs(q);
      return snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as HardwareComponent));
    } catch (error) {
      handleFirestoreError(error, OperationType.LIST, COLLECTION);
      return [];
    }
  }
};
