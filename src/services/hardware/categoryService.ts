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
import { HardwareCategory } from '../../types';
import { HardwareUtils } from './utils';

const COLLECTION = 'categories';

export const CategoryService = {
  getAll: async (): Promise<HardwareCategory[]> => {
    try {
      const q = query(collection(db, COLLECTION), orderBy('name'));
      const snapshot = await getDocs(q);
      return snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as HardwareCategory));
    } catch (error) {
      handleFirestoreError(error, OperationType.LIST, COLLECTION);
      return [];
    }
  },

  subscribe: (callback: (categories: HardwareCategory[]) => void) => {
    const q = query(collection(db, COLLECTION), where('status', '==', 'active'), orderBy('name'));
    return onSnapshot(q, (snapshot) => {
      const categories = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as HardwareCategory));
      callback(categories);
    }, (error) => {
      handleFirestoreError(error, OperationType.LIST, COLLECTION);
    });
  },

  getById: async (id: string): Promise<HardwareCategory | null> => {
    try {
      const docRef = doc(db, COLLECTION, id);
      const docSnap = await getDoc(docRef);
      return docSnap.exists() ? ({ id: docSnap.id, ...docSnap.data() } as HardwareCategory) : null;
    } catch (error) {
      handleFirestoreError(error, OperationType.GET, `${COLLECTION}/${id}`);
      return null;
    }
  },

  add: async (data: Omit<HardwareCategory, 'id' | 'createdAt' | 'updatedAt' | 'slug'>): Promise<string> => {
    const isDup = await HardwareUtils.isDuplicate(COLLECTION, 'name', data.name);
    if (isDup) throw new Error(`A category with the name "${data.name}" already exists.`);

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

  update: async (id: string, data: Partial<HardwareCategory>): Promise<void> => {
    if (data.name) {
      const isDup = await HardwareUtils.isDuplicate(COLLECTION, 'name', data.name, id);
      if (isDup) throw new Error(`A category with the name "${data.name}" already exists.`);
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

  delete: async (id: string): Promise<void> => {
    try {
      const docRef = doc(db, COLLECTION, id);
      await updateDoc(docRef, { 
        status: 'archived',
        ...HardwareUtils.getTimestamps(false)
      });
    } catch (error) {
      handleFirestoreError(error, OperationType.DELETE, `${COLLECTION}/${id}`);
      throw error;
    }
  }
};
