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
import { ProjectTemplate } from '../../types';
import { HardwareUtils } from './utils';

const COLLECTION = 'projectTemplates';

export const ProjectService = {
  getAll: async (): Promise<ProjectTemplate[]> => {
    try {
      const q = query(collection(db, COLLECTION), orderBy('projectName'));
      const snapshot = await getDocs(q);
      return snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as ProjectTemplate));
    } catch (error) {
      handleFirestoreError(error, OperationType.LIST, COLLECTION);
      return [];
    }
  },

  subscribe: (callback: (projects: ProjectTemplate[]) => void) => {
    const q = query(collection(db, COLLECTION), where('status', '==', 'active'), orderBy('projectName'));
    return onSnapshot(q, (snapshot) => {
      const projects = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as ProjectTemplate));
      callback(projects);
    }, (error) => {
      handleFirestoreError(error, OperationType.LIST, COLLECTION);
    });
  },

  getById: async (id: string): Promise<ProjectTemplate | null> => {
    try {
      const docRef = doc(db, COLLECTION, id);
      const docSnap = await getDoc(docRef);
      return docSnap.exists() ? ({ id: docSnap.id, ...docSnap.data() } as ProjectTemplate) : null;
    } catch (error) {
      handleFirestoreError(error, OperationType.GET, `${COLLECTION}/${id}`);
      return null;
    }
  },

  add: async (data: Omit<ProjectTemplate, 'id' | 'slug'>): Promise<string> => {
    const isDup = await HardwareUtils.isDuplicate(COLLECTION, 'projectName', data.projectName);
    if (isDup) throw new Error(`A project with the name "${data.projectName}" already exists.`);

    const slug = HardwareUtils.generateSlug(data.projectName);

    try {
      const docRef = await addDoc(collection(db, COLLECTION), {
        ...data,
        slug
      });
      return docRef.id;
    } catch (error) {
      handleFirestoreError(error, OperationType.CREATE, COLLECTION);
      throw error;
    }
  },

  update: async (id: string, data: Partial<ProjectTemplate>): Promise<void> => {
    if (data.projectName) {
      const isDup = await HardwareUtils.isDuplicate(COLLECTION, 'projectName', data.projectName, id);
      if (isDup) throw new Error(`A project with the name "${data.projectName}" already exists.`);
      data.slug = HardwareUtils.generateSlug(data.projectName);
    }

    try {
      const docRef = doc(db, COLLECTION, id);
      await updateDoc(docRef, data);
    } catch (error) {
      handleFirestoreError(error, OperationType.UPDATE, `${COLLECTION}/${id}`);
      throw error;
    }
  },

  delete: async (id: string): Promise<void> => {
    try {
      const docRef = doc(db, COLLECTION, id);
      await updateDoc(docRef, { status: 'archived' });
    } catch (error) {
      handleFirestoreError(error, OperationType.DELETE, `${COLLECTION}/${id}`);
      throw error;
    }
  }
};
