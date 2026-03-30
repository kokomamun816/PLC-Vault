import React, { createContext, useContext, useEffect, useState } from 'react';
import { AppState, Topic, Note, Project, Task, AttendanceRecord, FileItem } from './types';
import { INITIAL_TOPICS, INITIAL_PROJECTS } from './constants';
import { auth, db, googleProvider, signInWithPopup, signOut, onAuthStateChanged, User, handleFirestoreError, OperationType } from './firebase';
import { collection, doc, onSnapshot, setDoc, updateDoc, deleteDoc, query, where, writeBatch } from 'firebase/firestore';

interface AppContextType extends AppState {
  login: () => Promise<void>;
  logout: () => Promise<void>;
  updateTopic: (id: string, updates: Partial<Topic>) => Promise<void>;
  addNote: (note: Omit<Note, 'id' | 'createdAt'>) => Promise<void>;
  updateNote: (id: string, updates: Partial<Note>) => Promise<void>;
  deleteNote: (id: string) => Promise<void>;
  updateProject: (id: string, updates: Partial<Project>) => Promise<void>;
  addTask: (task: Omit<Task, 'id' | 'completed'>) => Promise<void>;
  toggleTask: (id: string) => Promise<void>;
  deleteTask: (id: string) => Promise<void>;
  markAttendance: (date: string, status: 'present' | 'absent') => Promise<void>;
  addFile: (file: Omit<FileItem, 'id' | 'createdAt'>) => Promise<void>;
  deleteFile: (id: string) => Promise<void>;
}

const AppContext = createContext<AppContextType | undefined>(undefined);

export const AppProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [state, setState] = useState<AppState>({
    topics: [],
    notes: [],
    projects: [],
    tasks: [],
    attendance: [],
    files: [],
    user: null,
    loading: true
  });

  useEffect(() => {
    const unsubscribeAuth = onAuthStateChanged(auth, (user) => {
      setState(prev => ({ ...prev, user, loading: !user }));
      if (!user) {
        setState(prev => ({
          ...prev,
          topics: [],
          notes: [],
          projects: [],
          tasks: [],
          attendance: [],
          files: [],
          loading: false
        }));
      }
    });

    return () => unsubscribeAuth();
  }, []);

  useEffect(() => {
    if (!state.user) return;

    const uid = state.user.uid;
    const userDocRef = doc(db, 'users', uid);

    // Ensure user document exists
    setDoc(userDocRef, {
      uid,
      email: state.user.email,
      displayName: state.user.displayName,
      photoURL: state.user.photoURL,
      role: 'user'
    }, { merge: true }).catch(e => handleFirestoreError(e, OperationType.WRITE, `users/${uid}`));

    const unsubscribers = [
      onSnapshot(collection(db, 'users', uid, 'topics'), (snapshot) => {
        const topics = snapshot.docs.map(doc => doc.data() as Topic);
        if (topics.length === 0) {
          // Seed initial topics for new user if they don't have any
          const batch = writeBatch(db);
          INITIAL_TOPICS.forEach(topic => {
            const ref = doc(collection(db, 'users', uid, 'topics'), topic.id);
            batch.set(ref, { ...topic, uid });
          });
          batch.commit().catch(e => handleFirestoreError(e, OperationType.WRITE, `users/${uid}/topics`));
        }
        setState(prev => ({ ...prev, topics }));
      }, (e) => handleFirestoreError(e, OperationType.LIST, `users/${uid}/topics`)),

      onSnapshot(collection(db, 'users', uid, 'notes'), (snapshot) => {
        const notes = snapshot.docs.map(doc => doc.data() as Note).sort((a, b) => 
          new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
        );
        setState(prev => ({ ...prev, notes }));
      }, (e) => handleFirestoreError(e, OperationType.LIST, `users/${uid}/notes`)),

      onSnapshot(collection(db, 'users', uid, 'projects'), (snapshot) => {
        const projects = snapshot.docs.map(doc => doc.data() as Project);
        if (projects.length === 0) {
          // Seed initial projects for new user if they don't have any
          const batch = writeBatch(db);
          INITIAL_PROJECTS.forEach(project => {
            const ref = doc(collection(db, 'users', uid, 'projects'), project.id);
            batch.set(ref, { ...project, uid });
          });
          batch.commit().catch(e => handleFirestoreError(e, OperationType.WRITE, `users/${uid}/projects`));
        }
        setState(prev => ({ ...prev, projects }));
      }, (e) => handleFirestoreError(e, OperationType.LIST, `users/${uid}/projects`)),

      onSnapshot(collection(db, 'users', uid, 'tasks'), (snapshot) => {
        const tasks = snapshot.docs.map(doc => doc.data() as Task);
        setState(prev => ({ ...prev, tasks }));
      }, (e) => handleFirestoreError(e, OperationType.LIST, `users/${uid}/tasks`)),

      onSnapshot(collection(db, 'users', uid, 'attendance'), (snapshot) => {
        const attendance = snapshot.docs.map(doc => doc.data() as AttendanceRecord);
        setState(prev => ({ ...prev, attendance }));
      }, (e) => handleFirestoreError(e, OperationType.LIST, `users/${uid}/attendance`)),

      onSnapshot(collection(db, 'users', uid, 'files'), (snapshot) => {
        const files = snapshot.docs.map(doc => doc.data() as FileItem);
        setState(prev => ({ ...prev, files }));
      }, (e) => handleFirestoreError(e, OperationType.LIST, `users/${uid}/files`))
    ];

    return () => unsubscribers.forEach(unsub => unsub());
  }, [state.user]);

  const login = async () => {
    try {
      await signInWithPopup(auth, googleProvider);
    } catch (e) {
      console.error("Login failed", e);
    }
  };

  const logout = async () => {
    try {
      await signOut(auth);
    } catch (e) {
      console.error("Logout failed", e);
    }
  };

  const updateTopic = async (id: string, updates: Partial<Topic>) => {
    if (!state.user) return;
    const path = `users/${state.user.uid}/topics/${id}`;
    try {
      await updateDoc(doc(db, path), updates);
    } catch (e) {
      handleFirestoreError(e, OperationType.UPDATE, path);
    }
  };

  const addNote = async (note: Omit<Note, 'id' | 'createdAt'>) => {
    if (!state.user) return;
    const id = crypto.randomUUID();
    const path = `users/${state.user.uid}/notes/${id}`;
    const newNote: Note = {
      ...note,
      id,
      uid: state.user.uid,
      createdAt: new Date().toISOString()
    } as Note;
    try {
      await setDoc(doc(db, path), newNote);
    } catch (e) {
      handleFirestoreError(e, OperationType.CREATE, path);
    }
  };

  const updateNote = async (id: string, updates: Partial<Note>) => {
    if (!state.user) return;
    const path = `users/${state.user.uid}/notes/${id}`;
    try {
      await updateDoc(doc(db, path), updates);
    } catch (e) {
      handleFirestoreError(e, OperationType.UPDATE, path);
    }
  };

  const deleteNote = async (id: string) => {
    if (!state.user) return;
    const path = `users/${state.user.uid}/notes/${id}`;
    try {
      await deleteDoc(doc(db, path));
    } catch (e) {
      handleFirestoreError(e, OperationType.DELETE, path);
    }
  };

  const updateProject = async (id: string, updates: Partial<Project>) => {
    if (!state.user) return;
    const path = `users/${state.user.uid}/projects/${id}`;
    try {
      await updateDoc(doc(db, path), updates);
    } catch (e) {
      handleFirestoreError(e, OperationType.UPDATE, path);
    }
  };

  const addTask = async (task: Omit<Task, 'id' | 'completed'>) => {
    if (!state.user) return;
    const id = crypto.randomUUID();
    const path = `users/${state.user.uid}/tasks/${id}`;
    const newTask: Task = {
      ...task,
      id,
      uid: state.user.uid,
      completed: false,
      createdAt: new Date().toISOString()
    } as Task;
    try {
      await setDoc(doc(db, path), newTask);
    } catch (e) {
      handleFirestoreError(e, OperationType.CREATE, path);
    }
  };

  const toggleTask = async (id: string) => {
    if (!state.user) return;
    const task = state.tasks.find(t => t.id === id);
    if (!task) return;
    const path = `users/${state.user.uid}/tasks/${id}`;
    try {
      await updateDoc(doc(db, path), { completed: !task.completed });
    } catch (e) {
      handleFirestoreError(e, OperationType.UPDATE, path);
    }
  };

  const deleteTask = async (id: string) => {
    if (!state.user) return;
    const path = `users/${state.user.uid}/tasks/${id}`;
    try {
      await deleteDoc(doc(db, path));
    } catch (e) {
      handleFirestoreError(e, OperationType.DELETE, path);
    }
  };

  const markAttendance = async (date: string, status: 'present' | 'absent') => {
    if (!state.user) return;
    const path = `users/${state.user.uid}/attendance/${date}`;
    try {
      await setDoc(doc(db, path), { date, status, uid: state.user.uid });
    } catch (e) {
      handleFirestoreError(e, OperationType.WRITE, path);
    }
  };

  const addFile = async (file: Omit<FileItem, 'id' | 'createdAt'>) => {
    if (!state.user) return;
    const id = crypto.randomUUID();
    const path = `users/${state.user.uid}/files/${id}`;
    const newFile: FileItem = {
      ...file,
      id,
      uid: state.user.uid,
      createdAt: new Date().toISOString()
    } as FileItem;
    try {
      await setDoc(doc(db, path), newFile);
    } catch (e) {
      handleFirestoreError(e, OperationType.CREATE, path);
    }
  };

  const deleteFile = async (id: string) => {
    if (!state.user) return;
    const path = `users/${state.user.uid}/files/${id}`;
    try {
      await deleteDoc(doc(db, path));
    } catch (e) {
      handleFirestoreError(e, OperationType.DELETE, path);
    }
  };

  return (
    <AppContext.Provider value={{
      ...state,
      login,
      logout,
      updateTopic,
      addNote,
      updateNote,
      deleteNote,
      updateProject,
      addTask,
      toggleTask,
      deleteTask,
      markAttendance,
      addFile,
      deleteFile
    }}>
      {children}
    </AppContext.Provider>
  );
};

export const useApp = () => {
  const context = useContext(AppContext);
  if (!context) throw new Error('useApp must be used within AppProvider');
  return context;
};
