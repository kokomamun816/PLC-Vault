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
import { HardwareBrand } from '../../types';
import { HardwareUtils } from './utils';

const COLLECTION = 'brands';

export const BrandService = {
  getAll: async (): Promise<HardwareBrand[]> => {
    try {
      const q = query(collection(db, COLLECTION), orderBy('name'));
      const snapshot = await getDocs(q);
      return snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as HardwareBrand));
    } catch (error) {
      handleFirestoreError(error, OperationType.LIST, COLLECTION);
      return [];
    }
  },

  subscribe: (callback: (brands: HardwareBrand[]) => void) => {
    const q = query(collection(db, COLLECTION), where('status', '==', 'active'), orderBy('name'));
    return onSnapshot(q, (snapshot) => {
      const brands = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as HardwareBrand));
      callback(brands);
    }, (error) => {
      handleFirestoreError(error, OperationType.LIST, COLLECTION);
    });
  },

  getById: async (id: string): Promise<HardwareBrand | null> => {
    try {
      const docRef = doc(db, COLLECTION, id);
      const docSnap = await getDoc(docRef);
      return docSnap.exists() ? ({ id: docSnap.id, ...docSnap.data() } as HardwareBrand) : null;
    } catch (error) {
      handleFirestoreError(error, OperationType.GET, `${COLLECTION}/${id}`);
      return null;
    }
  },

  add: async (data: Omit<HardwareBrand, 'id' | 'createdAt' | 'updatedAt'>): Promise<string> => {
    const isDup = await HardwareUtils.isDuplicate(COLLECTION, 'name', data.name);
    if (isDup) throw new Error(`A brand with the name "${data.name}" already exists.`);

    const timestamps = HardwareUtils.getTimestamps(true);

    try {
      const docRef = await addDoc(collection(db, COLLECTION), {
        ...data,
        ...timestamps
      });
      return docRef.id;
    } catch (error) {
      handleFirestoreError(error, OperationType.CREATE, COLLECTION);
      throw error;
    }
  },

  update: async (id: string, data: Partial<HardwareBrand>): Promise<void> => {
    if (data.name) {
      const isDup = await HardwareUtils.isDuplicate(COLLECTION, 'name', data.name, id);
      if (isDup) throw new Error(`A brand with the name "${data.name}" already exists.`);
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
