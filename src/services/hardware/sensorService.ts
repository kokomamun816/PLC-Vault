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
import { Sensor } from '../../types';
import { HardwareUtils } from './utils';

const COLLECTION = 'sensors';

export const SensorService = {
  getAll: async (): Promise<Sensor[]> => {
    try {
      const q = query(collection(db, COLLECTION), orderBy('name'));
      const snapshot = await getDocs(q);
      return snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Sensor));
    } catch (error) {
      handleFirestoreError(error, OperationType.LIST, COLLECTION);
      return [];
    }
  },

  subscribe: (callback: (sensors: Sensor[]) => void) => {
    const q = query(collection(db, COLLECTION), where('status', '==', 'active'), orderBy('name'));
    return onSnapshot(q, (snapshot) => {
      const sensors = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Sensor));
      callback(sensors);
    }, (error) => {
      handleFirestoreError(error, OperationType.LIST, COLLECTION);
    });
  },

  getById: async (id: string): Promise<Sensor | null> => {
    try {
      const docRef = doc(db, COLLECTION, id);
      const docSnap = await getDoc(docRef);
      return docSnap.exists() ? ({ id: docSnap.id, ...docSnap.data() } as Sensor) : null;
    } catch (error) {
      handleFirestoreError(error, OperationType.GET, `${COLLECTION}/${id}`);
      return null;
    }
  },

  add: async (data: Omit<Sensor, 'id' | 'createdAt' | 'updatedAt' | 'slug'>): Promise<string> => {
    const isDup = await HardwareUtils.isDuplicate(COLLECTION, 'name', data.name);
    if (isDup) throw new Error(`A sensor with the name "${data.name}" already exists.`);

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

  update: async (id: string, data: Partial<Sensor>): Promise<void> => {
    if (data.name) {
      const isDup = await HardwareUtils.isDuplicate(COLLECTION, 'name', data.name, id);
      if (isDup) throw new Error(`A sensor with the name "${data.name}" already exists.`);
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

  filter: async (filters: { sensorType?: string; outputLogic?: string }): Promise<Sensor[]> => {
    try {
      let q = query(collection(db, COLLECTION), where('status', '==', 'active'));
      
      if (filters.sensorType) {
        q = query(q, where('sensorType', '==', filters.sensorType));
      }
      if (filters.outputLogic) {
        q = query(q, where('outputLogic', '==', filters.outputLogic));
      }

      const snapshot = await getDocs(q);
      return snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Sensor));
    } catch (error) {
      handleFirestoreError(error, OperationType.LIST, COLLECTION);
      return [];
    }
  }
};
