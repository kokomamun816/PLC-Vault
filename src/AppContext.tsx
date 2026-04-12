import React, { createContext, useContext, useEffect, useState } from 'react';
import { AppState, Topic, Note, Project, Task, AttendanceRecord, FileItem, PublicTopic, UserProgress } from './types';
import { INITIAL_TOPICS, INITIAL_PROJECTS, COURSE_INFO } from './constants';
import { auth, db, handleFirestoreError, OperationType } from './firebase';
import { onAuthStateChanged, signInWithPopup, GoogleAuthProvider, signOut } from 'firebase/auth';
import { collection, doc, setDoc, query, limit, getDocs, writeBatch, getDoc, deleteDoc } from 'firebase/firestore';
import { CurriculumService } from './services/curriculumService';
import { UserService } from './services/userService';
import { FileService } from './services/fileService';
import { AdminService } from './services/adminService';
import { ToolService } from './services/toolService';
import { useSyncStatus } from './hooks/useSyncStatus';

interface AppContextType extends AppState {
  uploadProgress: Record<string, number>;
  login: () => Promise<void>;
  logout: () => Promise<void>;
  updateTopic: (id: string, updates: Partial<UserProgress>) => Promise<void>;
  addTopic: (topic: Omit<PublicTopic, 'id' | 'orderIndex'>) => Promise<void>;
  addNote: (note: Omit<Note, 'id' | 'createdAt'>) => Promise<void>;
  updateNote: (id: string, updates: Partial<Note>) => Promise<void>;
  deleteNote: (id: string) => Promise<void>;
  updateProject: (id: string, updates: Partial<Project>) => Promise<void>;
  addTask: (task: Omit<Task, 'id' | 'completed'>) => Promise<void>;
  toggleTask: (id: string) => Promise<void>;
  deleteTask: (id: string) => Promise<void>;
  markAttendance: (date: string, status: 'present' | 'absent' | 'normal' | 'cancelled', note?: string) => Promise<void>;
  adminUpdateAttendance: (uid: string, date: string, status: 'present' | 'absent' | 'normal' | 'cancelled', note?: string) => Promise<void>;
  addFile: (file: Omit<FileItem, 'id' | 'createdAt'>) => Promise<void>;
  uploadFile: (file: File, topicId?: string, tags?: string[]) => Promise<void>;
  uploadFileWithProgress: (file: File, topicId?: string, category?: string) => Promise<void>;
  deleteFile: (id: string, storagePath?: string) => Promise<void>;
  toggleFileFavorite: (id: string, isGlobal?: boolean) => Promise<void>;
  updateFileMetadata: (id: string, updates: Partial<FileItem>, isGlobal?: boolean) => Promise<void>;
  cleanDuplicates: () => Promise<void>;
  updateCurriculumTopic: (id: string, updates: Partial<PublicTopic>) => Promise<void>;
  addGlobalTopic: (topic: Omit<PublicTopic, 'id' | 'orderIndex'>) => Promise<void>;
  deleteCurriculumTopic: (id: string) => Promise<void>;
  reorderCurriculumTopics: (reorderedTopics: PublicTopic[]) => Promise<void>;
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
    isAdmin: false,
    loading: true,
    error: null,
    isOnline: typeof navigator !== 'undefined' ? navigator.onLine : true,
    isSyncing: false,
    lastSyncedAt: null,
    syncQueue: []
  });

  const { isOnline, isSyncing, lastSyncedAt, setSyncing } = useSyncStatus();

  useEffect(() => {
    setState(prev => ({ ...prev, isOnline, isSyncing, lastSyncedAt }));
  }, [isOnline, isSyncing, lastSyncedAt]);

  const [publicTopics, setPublicTopics] = useState<PublicTopic[]>([]);
  const [customTopics, setCustomTopics] = useState<PublicTopic[]>([]);
  const [userProgress, setUserProgress] = useState<Record<string, UserProgress>>({});
  const [uploadProgress, setUploadProgress] = useState<Record<string, number>>({});

  // 0. Online/Offline Status
  useEffect(() => {
    const handleOnline = () => setState(prev => ({ ...prev, isOnline: true }));
    const handleOffline = () => setState(prev => ({ ...prev, isOnline: false }));

    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);

    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
    };
  }, []);

  // 1. Auth Listener
  useEffect(() => {
    const unsubscribeAuth = onAuthStateChanged(auth, async (user) => {
      if (user) {
        // Check if user is admin
        const adminDoc = await getDoc(doc(db, 'admins', user.uid));
        const isAdmin = adminDoc.exists() || user.email === 'mamunsikder231@gmail.com';
        
        setState(prev => ({ 
          ...prev, 
          user: { ...user, role: isAdmin ? 'admin' : 'student' } as any, 
          isAdmin,
          loading: false 
        }));
      } else {
        setState(prev => ({ ...prev, user: null, isAdmin: false, loading: false }));
      }
    });

    return () => unsubscribeAuth();
  }, []);

  // 2. Seed Public Curriculum & Fetch Public Data
  useEffect(() => {
    const seedAndFetchPublicData = async () => {
      const courseId = 'plc_automation';
      const courseRef = doc(db, 'public_courses', courseId);
      const curriculumRef = collection(db, 'public_courses', courseId, 'curriculum');

      try {
        // Check if curriculum exists
        const q = query(curriculumRef, limit(1));
        const snapshot = await getDocs(q);

        if (snapshot.empty) {
          console.log("Seeding public curriculum...");
          const batch = writeBatch(db);
          
          // Seed course info
          batch.set(courseRef, {
            ...COURSE_INFO,
            createdAt: new Date().toISOString()
          }, { merge: true });

          // Seed topics
          INITIAL_TOPICS.forEach((topic, index) => {
            const id = `topic-${index + 1}`;
            const ref = doc(curriculumRef, id);
            batch.set(ref, { ...topic, id, createdAt: new Date().toISOString() });
          });

          await batch.commit();
        }

        // Listen for public curriculum changes
        return CurriculumService.subscribeToGlobalCurriculum(setPublicTopics);
      } catch (e) {
        const errInfo = e instanceof Error ? e.message : String(e);
        setState(prev => ({ ...prev, error: errInfo }));
        // Log the error but don't throw in useEffect to avoid uncaught exceptions
        console.error('Curriculum fetch error:', e);
      }
    };

    const unsubPromise = seedAndFetchPublicData();
    return () => { unsubPromise.then(unsub => unsub?.()).catch(() => {}); };
  }, [state.user]);

  // 3. Fetch User-Specific Data
  useEffect(() => {
    // Listen for global files
    const unsubGlobal = FileService.subscribeToGlobalFiles((globalFiles) => {
      setState(prev => {
        // We might want to merge global files with user files in the state, 
        // or keep them separate. Let's merge them for the "Library" view.
        const userFiles = prev.files.filter(f => f.uid === state.user?.uid);
        return { ...prev, files: [...userFiles, ...globalFiles] };
      });
    });

    if (!state.user) {
      setUserProgress({});
      setState(prev => ({
        ...prev,
        notes: [],
        projects: [],
        tasks: [],
        attendance: [],
        files: []
      }));
      return;
    }

    const uid = state.user.uid;
    
    // Ensure user document exists
    setDoc(doc(db, 'users', uid), {
      uid,
      email: state.user.email,
      displayName: state.user.displayName,
      photoURL: state.user.photoURL,
      lastLogin: new Date().toISOString()
    }, { merge: true }).catch(e => {
      console.error('User doc update error:', e);
      setState(prev => ({ ...prev, error: e instanceof Error ? e.message : String(e) }));
    });

    const unsubscribers = [
      CurriculumService.subscribeToUserProgress(uid, setUserProgress),
      UserService.subscribeToNotes(uid, (notes) => setState(prev => ({ ...prev, notes }))),
      UserService.subscribeToProjects(uid, (projects) => {
        if (projects.length === 0) {
          const batch = writeBatch(db);
          INITIAL_PROJECTS.forEach(project => {
            const ref = doc(collection(db, 'users', uid, 'projects'), project.id);
            batch.set(ref, { ...project, uid });
          });
          batch.commit().catch(e => {
            console.error('Initial projects seed error:', e);
            setState(prev => ({ ...prev, error: e instanceof Error ? e.message : String(e) }));
          });
        }
        setState(prev => ({ ...prev, projects }));
      }),
      UserService.subscribeToTasks(uid, (tasks) => setState(prev => ({ ...prev, tasks }))),
      UserService.subscribeToAttendance(uid, (attendance) => {
        // Specific fix for April 4: Absent -> Normal
        const april4 = attendance.find(a => a.date === '2026-04-04');
        if (april4 && april4.status === 'absent') {
          UserService.updateAttendance(uid, '2026-04-04', { status: 'normal' });
        }
        setState(prev => ({ ...prev, attendance }));
      }),
      FileService.subscribeToFiles(uid, (userFiles) => setState(prev => {
        const globalFiles = prev.files.filter(f => !f.uid || f.uid !== uid);
        return { ...prev, files: [...userFiles, ...globalFiles] };
      })),
      UserService.subscribeToUserCollection(uid, 'custom_topics', setCustomTopics)
    ];

    return () => {
      unsubscribers.forEach(unsub => unsub());
      unsubGlobal();
    };
  }, [state.user]);

  // 4. Combine Public & Custom Topics with User Progress
  useEffect(() => {
    const allBaseTopics = [...publicTopics, ...customTopics].sort((a, b) => a.orderIndex - b.orderIndex);
    
    // Deduplicate by title to ensure clean UI
    const seenTitles = new Set<string>();
    const uniqueBaseTopics: PublicTopic[] = [];
    
    allBaseTopics.forEach(topic => {
      if (!seenTitles.has(topic.title)) {
        seenTitles.add(topic.title);
        uniqueBaseTopics.push(topic);
      }
    });

    const combinedTopics: Topic[] = uniqueBaseTopics.map(pt => {
      const progress = userProgress[pt.id] || {
        topicId: pt.id,
        status: 'not started',
        notes: '',
        isRevised: false
      };
      return { ...pt, ...progress };
    });
    setState(prev => ({ ...prev, topics: combinedTopics }));
  }, [publicTopics, customTopics, userProgress]);

  const login = async () => {
    try {
      const provider = new GoogleAuthProvider();
      await signInWithPopup(auth, provider);
    } catch (e) {
      console.error("Login failed", e);
      throw e;
    }
  };

  const logout = async () => {
    try {
      await signOut(auth);
    } catch (e) {
      console.error("Logout failed", e);
    }
  };

  const updateTopic = async (topicId: string, updates: Partial<UserProgress>) => {
    if (!state.user) return;
    setSyncing(true);
    await CurriculumService.updateProgress(state.user.uid, topicId, updates);
  };

  const addTopic = async (topicData: Omit<PublicTopic, 'id' | 'orderIndex'>) => {
    if (!state.user) return;
    setSyncing(true);
    const id = `custom-${crypto.randomUUID()}`;
    const orderIndex = [...publicTopics, ...customTopics].length + 1;
    const newTopic: PublicTopic = { ...topicData, id, orderIndex, isVerified: false };
    await UserService.updateUserRecord(state.user.uid, 'custom_topics', id, newTopic);
  };

  const addNote = async (note: Omit<Note, 'id' | 'createdAt'>) => {
    if (!state.user) return;
    setSyncing(true);
    await UserService.addNote(state.user.uid, note);
  };

  const updateNote = async (id: string, updates: Partial<Note>) => {
    if (!state.user) return;
    setSyncing(true);
    await UserService.updateUserRecord(state.user.uid, 'notes', id, updates);
  };

  const deleteNote = async (id: string) => {
    if (!state.user) return;
    setSyncing(true);
    await deleteDoc(doc(db, `users/${state.user.uid}/notes`, id));
  };

  const updateProject = async (id: string, updates: Partial<Project>) => {
    if (!state.user) return;
    setSyncing(true);
    await UserService.updateProject(state.user.uid, id, updates);
  };

  const addTask = async (task: Omit<Task, 'id' | 'completed'>) => {
    if (!state.user) return;
    setSyncing(true);
    await UserService.addTask(state.user.uid, { ...task, completed: false });
  };

  const toggleTask = async (id: string) => {
    if (!state.user) return;
    setSyncing(true);
    const task = state.tasks.find(t => t.id === id);
    if (!task) return;
    await UserService.updateTask(state.user.uid, id, { completed: !task.completed });
  };

  const deleteTask = async (id: string) => {
    if (!state.user) return;
    setSyncing(true);
    await UserService.deleteTask(state.user.uid, id);
  };

  const markAttendance = async (date: string, status: 'present' | 'absent' | 'normal' | 'cancelled', note?: string) => {
    if (!state.user) return;
    setSyncing(true);
    await UserService.updateAttendance(state.user.uid, date, { status, note });
  };

  const adminUpdateAttendance = async (uid: string, date: string, status: 'present' | 'absent' | 'normal' | 'cancelled', note?: string) => {
    if (!state.isAdmin) return;
    setSyncing(true);
    await UserService.updateAttendance(uid, date, { status, note });
  };

  const addFile = async (file: Omit<FileItem, 'id' | 'createdAt'>) => {
    if (!state.user) return;
    setSyncing(true);
    const id = crypto.randomUUID();
    await UserService.updateUserRecord(state.user.uid, 'files', id, { ...file, id, createdAt: new Date().toISOString() });
  };

  const uploadFile = async (file: File, topicId?: string, tags: string[] = []) => {
    if (!state.user) return;
    await FileService.uploadFile(state.user.uid, file, 'general', state.isAdmin, (progress) => {
      // Handle progress if needed
    });
  };

  const uploadFileWithProgress = async (file: File, topicId?: string, category: string = 'General') => {
    if (!state.user) return;
    return FileService.uploadFile(state.user.uid, file, category, state.isAdmin, (progress) => {
      // We could use a unique ID here if we wanted to track multiple uploads
      setUploadProgress(prev => ({ ...prev, [file.name]: progress }));
    }).then(fileData => {
      setUploadProgress(prev => {
        const next = { ...prev };
        delete next[file.name];
        return next;
      });
      return fileData;
    });
  };

  const updateCurriculumTopic = async (id: string, updates: Partial<PublicTopic>) => {
    if (!state.isAdmin) return;
    setSyncing(true);
    await CurriculumService.updateGlobalTopic(id, updates);
  };

  const addGlobalTopic = async (topicData: Omit<PublicTopic, 'id' | 'orderIndex'>) => {
    if (!state.isAdmin) return;
    setSyncing(true);
    const orderIndex = publicTopics.length;
    await CurriculumService.addGlobalTopic({ ...topicData, orderIndex, isVerified: true });
  };

  const deleteCurriculumTopic = async (id: string) => {
    if (!state.isAdmin) return;
    setSyncing(true);
    await CurriculumService.deleteGlobalTopic(id);
  };

  const reorderCurriculumTopics = async (reorderedTopics: PublicTopic[]) => {
    if (!state.isAdmin) return;
    await CurriculumService.reorderTopics(reorderedTopics.map(t => t.id));
  };

  const deleteFile = async (id: string, storagePath?: string) => {
    if (!state.user || !storagePath) return;
    const isGlobal = !state.files.find(f => f.id === id)?.uid;
    if (isGlobal && !state.isAdmin) return;
    await FileService.deleteFile(state.user.uid, id, storagePath, isGlobal);
  };

  const toggleFileFavorite = async (id: string, isGlobal: boolean = false) => {
    if (!state.user) return;
    const file = state.files.find(f => f.id === id);
    if (!file) return;
    await FileService.updateFile(state.user.uid, id, { isFavorite: !file.isFavorite }, isGlobal);
  };

  const updateFileMetadata = async (id: string, updates: Partial<FileItem>, isGlobal: boolean = false) => {
    if (!state.user) return;
    if (isGlobal && !state.isAdmin) return;
    await FileService.updateFile(state.user.uid, id, updates, isGlobal);
  };

  const cleanDuplicatesInDB = async () => {
    await AdminService.cleanDuplicateTopics();
  };

  return (
    <AppContext.Provider value={{
      ...state,
      uploadProgress,
      login,
      logout,
      updateTopic,
      addTopic,
      addNote,
      updateNote,
      deleteNote,
      updateProject,
      addTask,
      toggleTask,
      deleteTask,
      markAttendance,
      adminUpdateAttendance,
      addFile,
      uploadFile,
      uploadFileWithProgress,
      deleteFile,
      toggleFileFavorite,
      updateFileMetadata,
      cleanDuplicates: cleanDuplicatesInDB,
      updateCurriculumTopic,
      addGlobalTopic,
      deleteCurriculumTopic,
      reorderCurriculumTopics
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
