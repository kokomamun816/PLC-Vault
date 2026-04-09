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
import { db, handleFirestoreError, OperationType } from '../firebase';
import { Device, TroubleshootingEntry } from '../types';

export const DeviceService = {
  subscribeToDevices: (callback: (devices: Device[]) => void) => {
    const path = 'devices';
    return onSnapshot(collection(db, path), (snapshot) => {
      const devices = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Device));
      callback(devices);
    }, (error) => {
      handleFirestoreError(error, OperationType.LIST, path);
    });
  },

  addDevice: async (device: Omit<Device, 'id'>) => {
    const path = 'devices';
    try {
      await addDoc(collection(db, path), { ...device, createdAt: new Date().toISOString() });
    } catch (error) {
      handleFirestoreError(error, OperationType.CREATE, path);
    }
  },

  updateDevice: async (id: string, updates: Partial<Device>) => {
    const path = 'devices';
    try {
      await setDoc(doc(db, path, id), { ...updates, updatedAt: new Date().toISOString() }, { merge: true });
    } catch (error) {
      handleFirestoreError(error, OperationType.WRITE, `${path}/${id}`);
    }
  },

  deleteDevice: async (id: string) => {
    const path = 'devices';
    try {
      await deleteDoc(doc(db, path, id));
    } catch (error) {
      handleFirestoreError(error, OperationType.DELETE, `${path}/${id}`);
    }
  }
};

export const TroubleshootingService = {
  subscribeToTroubleshooting: (callback: (entries: TroubleshootingEntry[]) => void) => {
    const path = 'troubleshooting';
    return onSnapshot(collection(db, path), (snapshot) => {
      const entries = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as TroubleshootingEntry));
      callback(entries);
    }, (error) => {
      handleFirestoreError(error, OperationType.LIST, path);
    });
  },

  addEntry: async (entry: Omit<TroubleshootingEntry, 'id'>) => {
    const path = 'troubleshooting';
    try {
      await addDoc(collection(db, path), { ...entry, createdAt: new Date().toISOString() });
    } catch (error) {
      handleFirestoreError(error, OperationType.CREATE, path);
    }
  },

  updateEntry: async (id: string, updates: Partial<TroubleshootingEntry>) => {
    const path = 'troubleshooting';
    try {
      await setDoc(doc(db, path, id), { ...updates, updatedAt: new Date().toISOString() }, { merge: true });
    } catch (error) {
      handleFirestoreError(error, OperationType.WRITE, `${path}/${id}`);
    }
  },

  deleteEntry: async (id: string) => {
    const path = 'troubleshooting';
    try {
      await deleteDoc(doc(db, path, id));
    } catch (error) {
      handleFirestoreError(error, OperationType.DELETE, `${path}/${id}`);
    }
  }
};
