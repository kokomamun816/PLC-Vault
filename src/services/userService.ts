import { 
  collection, 
  doc, 
  onSnapshot, 
  query, 
  orderBy, 
  setDoc, 
  updateDoc, 
  deleteDoc,
  addDoc
} from 'firebase/firestore';
import { db, handleFirestoreError, OperationType } from '../firebase';
import { AttendanceRecord, Task, Project, Note } from '../types';

export const UserService = {
  // --- Attendance ---
  subscribeToAttendance: (uid: string, callback: (records: AttendanceRecord[]) => void) => {
    const path = `users/${uid}/attendance`;
    const q = query(collection(db, path), orderBy('date', 'desc'));
    return onSnapshot(q, (snapshot) => {
      const records = snapshot.docs.map(doc => ({ ...doc.data() } as AttendanceRecord));
      callback(records);
    }, (error) => {
      handleFirestoreError(error, OperationType.LIST, path);
    });
  },

  updateAttendance: async (uid: string, date: string, record: Partial<AttendanceRecord>) => {
    const path = `users/${uid}/attendance`;
    try {
      const ref = doc(db, path, date);
      await setDoc(ref, { ...record, date, uid }, { merge: true });
    } catch (error) {
      handleFirestoreError(error, OperationType.WRITE, `${path}/${date}`);
    }
  },

  // --- Tasks ---
  subscribeToTasks: (uid: string, callback: (tasks: Task[]) => void) => {
    const path = `users/${uid}/tasks`;
    const q = query(collection(db, path), orderBy('dueDate', 'asc'));
    return onSnapshot(q, (snapshot) => {
      const tasks = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Task));
      callback(tasks);
    }, (error) => {
      handleFirestoreError(error, OperationType.LIST, path);
    });
  },

  addTask: async (uid: string, task: Omit<Task, 'id'>) => {
    const path = `users/${uid}/tasks`;
    try {
      await addDoc(collection(db, path), { ...task, createdAt: new Date().toISOString() });
    } catch (error) {
      handleFirestoreError(error, OperationType.CREATE, path);
    }
  },

  updateTask: async (uid: string, taskId: string, updates: Partial<Task>) => {
    const path = `users/${uid}/tasks`;
    try {
      const ref = doc(db, path, taskId);
      await updateDoc(ref, { ...updates, updatedAt: new Date().toISOString() });
    } catch (error) {
      handleFirestoreError(error, OperationType.UPDATE, `${path}/${taskId}`);
    }
  },

  deleteTask: async (uid: string, taskId: string) => {
    const path = `users/${uid}/tasks`;
    try {
      await deleteDoc(doc(db, path, taskId));
    } catch (error) {
      handleFirestoreError(error, OperationType.DELETE, `${path}/${taskId}`);
    }
  },

  // --- Projects ---
  subscribeToProjects: (uid: string, callback: (projects: Project[]) => void) => {
    const path = `users/${uid}/projects`;
    return onSnapshot(collection(db, path), (snapshot) => {
      const projects = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Project));
      callback(projects);
    }, (error) => {
      handleFirestoreError(error, OperationType.LIST, path);
    });
  },

  updateProject: async (uid: string, projectId: string, updates: Partial<Project>) => {
    const path = `users/${uid}/projects`;
    try {
      const ref = doc(db, path, projectId);
      await setDoc(ref, { ...updates, updatedAt: new Date().toISOString() }, { merge: true });
    } catch (error) {
      handleFirestoreError(error, OperationType.WRITE, `${path}/${projectId}`);
    }
  },

  // --- Notes ---
  subscribeToNotes: (uid: string, callback: (notes: Note[]) => void) => {
    const path = `users/${uid}/notes`;
    const q = query(collection(db, path), orderBy('createdAt', 'desc'));
    return onSnapshot(q, (snapshot) => {
      const notes = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Note));
      callback(notes);
    }, (error) => {
      handleFirestoreError(error, OperationType.LIST, path);
    });
  },

  // Generic listener for any user sub-collection
  subscribeToUserCollection: (uid: string, subCollection: string, callback: (data: any[]) => void) => {
    const path = `users/${uid}/${subCollection}`;
    return onSnapshot(collection(db, path), (snapshot) => {
      const items = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
      callback(items);
    }, (error) => {
      handleFirestoreError(error, OperationType.LIST, path);
    });
  },

  // Generic update for user data
  updateUserRecord: async (uid: string, subCollection: string, recordId: string, data: any) => {
    const path = `users/${uid}/${subCollection}`;
    try {
      const ref = doc(db, path, recordId);
      await setDoc(ref, { ...data, updatedAt: new Date().toISOString() }, { merge: true });
    } catch (error) {
      handleFirestoreError(error, OperationType.WRITE, `${path}/${recordId}`);
    }
  },

  addNote: async (uid: string, note: Omit<Note, 'id' | 'createdAt'>) => {
    const path = `users/${uid}/notes`;
    try {
      await addDoc(collection(db, path), { ...note, createdAt: new Date().toISOString() });
    } catch (error) {
      handleFirestoreError(error, OperationType.CREATE, path);
    }
  }
};
