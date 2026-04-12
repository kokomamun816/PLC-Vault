import { 
  collection, 
  doc, 
  onSnapshot, 
  query, 
  orderBy, 
  setDoc, 
  updateDoc, 
  deleteDoc,
  writeBatch,
  getDocs,
  limit,
  where
} from 'firebase/firestore';
import { db, handleFirestoreError, OperationType } from '../firebase';
import { PublicTopic, UserProgress } from '../types';

const COURSE_ID = 'plc_automation';
const CURRICULUM_PATH = `public_courses/${COURSE_ID}/curriculum`;

export const CurriculumService = {
  // Subscribe to global curriculum
  subscribeToGlobalCurriculum: (callback: (topics: PublicTopic[]) => void) => {
    const q = query(collection(db, CURRICULUM_PATH), orderBy('orderIndex', 'asc'));
    return onSnapshot(q, (snapshot) => {
      const topics = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as PublicTopic));
      callback(topics);
    }, (error) => {
      handleFirestoreError(error, OperationType.LIST, CURRICULUM_PATH);
    });
  },

  // Subscribe to user progress
  subscribeToUserProgress: (uid: string, callback: (progress: Record<string, UserProgress>) => void) => {
    const path = `users/${uid}/progress`;
    return onSnapshot(collection(db, path), (snapshot) => {
      const progress: Record<string, UserProgress> = {};
      snapshot.docs.forEach(doc => {
        progress[doc.id] = doc.data() as UserProgress;
      });
      callback(progress);
    }, (error) => {
      handleFirestoreError(error, OperationType.LIST, path);
    });
  },

  // Update user progress for a specific topic
  updateProgress: async (uid: string, topicId: string, progress: Partial<UserProgress>) => {
    const path = `users/${uid}/progress`;
    try {
      const ref = doc(db, path, topicId);
      // Filter out undefined values
      const cleanProgress = Object.fromEntries(
        Object.entries(progress).filter(([_, v]) => v !== undefined)
      );
      await setDoc(ref, { 
        ...cleanProgress, 
        topicId, 
        updatedAt: new Date().toISOString() 
      }, { merge: true });
    } catch (error) {
      handleFirestoreError(error, OperationType.WRITE, `${path}/${topicId}`);
    }
  },

  // Admin: Add global curriculum topic with duplicate check
  addGlobalTopic: async (topic: Omit<PublicTopic, 'id'>) => {
    try {
      // Check for duplicates by title
      const q = query(collection(db, CURRICULUM_PATH), where('title', '==', topic.title), limit(1));
      const snapshot = await getDocs(q);
      
      if (!snapshot.empty) {
        throw new Error(`A topic with the title "${topic.title}" already exists.`);
      }

      const ref = doc(collection(db, CURRICULUM_PATH));
      // Filter out undefined values
      const cleanTopic = Object.fromEntries(
        Object.entries(topic).filter(([_, v]) => v !== undefined)
      );
      await setDoc(ref, { 
        ...cleanTopic, 
        id: ref.id,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString() 
      });
      return ref.id;
    } catch (error) {
      handleFirestoreError(error, OperationType.WRITE, CURRICULUM_PATH);
      throw error;
    }
  },

  // Admin: Update global curriculum topic
  updateGlobalTopic: async (topicId: string, data: any) => {
    try {
      const ref = doc(db, CURRICULUM_PATH, topicId);
      // Filter out undefined values to prevent Firestore errors
      const cleanData = Object.fromEntries(
        Object.entries(data).filter(([_, v]) => v !== undefined)
      );
      await updateDoc(ref, { ...cleanData, updatedAt: new Date().toISOString() });
    } catch (error) {
      handleFirestoreError(error, OperationType.UPDATE, `${CURRICULUM_PATH}/${topicId}`);
    }
  },

  // Admin: Delete global curriculum topic
  deleteGlobalTopic: async (topicId: string) => {
    try {
      const ref = doc(db, CURRICULUM_PATH, topicId);
      await deleteDoc(ref);
    } catch (error) {
      handleFirestoreError(error, OperationType.DELETE, `${CURRICULUM_PATH}/${topicId}`);
    }
  },

  // Admin: Reorder topics
  reorderTopics: async (topicIds: string[]) => {
    const batch = writeBatch(db);
    topicIds.forEach((id, index) => {
      const ref = doc(db, CURRICULUM_PATH, id);
      batch.update(ref, { orderIndex: index });
    });
    try {
      await batch.commit();
    } catch (error) {
      handleFirestoreError(error, OperationType.WRITE, CURRICULUM_PATH);
    }
  }
};
