import { 
  collection, 
  doc, 
  onSnapshot, 
  query, 
  orderBy, 
  setDoc, 
  deleteDoc,
  addDoc,
  where
} from 'firebase/firestore';
import { db, handleFirestoreError, OperationType } from '../firebase';
import { QuizQuestion, ToolTemplate } from '../types';

export const ToolService = {
  // --- Quiz Questions ---
  subscribeToQuizQuestions: (topicId: string, callback: (questions: QuizQuestion[]) => void) => {
    const path = 'quizQuestions';
    const q = query(collection(db, path), where('topicId', '==', topicId));
    return onSnapshot(q, (snapshot) => {
      const questions = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as QuizQuestion));
      callback(questions);
    }, (error) => {
      handleFirestoreError(error, OperationType.LIST, path);
    });
  },

  // --- Tool Templates ---
  subscribeToToolTemplates: (callback: (templates: ToolTemplate[]) => void) => {
    const path = 'toolTemplates';
    return onSnapshot(collection(db, path), (snapshot) => {
      const templates = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as ToolTemplate));
      callback(templates);
    }, (error) => {
      handleFirestoreError(error, OperationType.LIST, path);
    });
  },

  // Admin: Add Quiz Question
  addQuizQuestion: async (question: Omit<QuizQuestion, 'id'>) => {
    const path = 'quizQuestions';
    try {
      await addDoc(collection(db, path), { ...question, createdAt: new Date().toISOString() });
    } catch (error) {
      handleFirestoreError(error, OperationType.CREATE, path);
    }
  },

  // Admin: Update Tool Template
  updateToolTemplate: async (templateId: string, config: any) => {
    const path = 'toolTemplates';
    try {
      const ref = doc(db, path, templateId);
      await setDoc(ref, { config, updatedAt: new Date().toISOString() }, { merge: true });
    } catch (error) {
      handleFirestoreError(error, OperationType.WRITE, `${path}/${templateId}`);
    }
  }
};
