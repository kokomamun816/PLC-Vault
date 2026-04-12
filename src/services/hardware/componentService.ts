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
  onSnapshot,
  limit
} from 'firebase/firestore';
import { 
  ref, 
  uploadBytesResumable, 
  getDownloadURL, 
  deleteObject 
} from 'firebase/storage';
import { db, storage, handleFirestoreError, OperationType } from '../../firebase';
import { HardwareComponent } from '../../types';
import { HardwareUtils } from './utils';
import { CategoryService } from './categoryService';

const COLLECTION = 'components';

export const ComponentService = {
  /**
   * Get all active components
   */
  getAll: async (): Promise<HardwareComponent[]> => {
    try {
      const q = query(collection(db, COLLECTION), orderBy('name'));
      const snapshot = await getDocs(q);
      return snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as HardwareComponent));
    } catch (error) {
      handleFirestoreError(error, OperationType.LIST, COLLECTION);
      return [];
    }
  },

  /**
   * Subscribe to real-time updates
   */
  subscribe: (callback: (components: HardwareComponent[]) => void) => {
    const q = query(collection(db, COLLECTION), where('status', '==', 'active'), orderBy('name'));
    return onSnapshot(q, (snapshot) => {
      const components = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as HardwareComponent));
      callback(components);
    }, (error) => {
      handleFirestoreError(error, OperationType.LIST, COLLECTION);
    });
  },

  /**
   * Get a single component by ID
   */
  getById: async (id: string): Promise<HardwareComponent | null> => {
    try {
      const docRef = doc(db, COLLECTION, id);
      const docSnap = await getDoc(docRef);
      return docSnap.exists() ? ({ id: docSnap.id, ...docSnap.data() } as HardwareComponent) : null;
    } catch (error) {
      handleFirestoreError(error, OperationType.GET, `${COLLECTION}/${id}`);
      return null;
    }
  },

  /**
   * Get a single component by slug
   */
  getBySlug: async (slug: string): Promise<HardwareComponent | null> => {
    try {
      const q = query(collection(db, COLLECTION), where('slug', '==', slug), limit(1));
      const snapshot = await getDocs(q);
      return snapshot.empty ? null : ({ id: snapshot.docs[0].id, ...snapshot.docs[0].data() } as HardwareComponent);
    } catch (error) {
      handleFirestoreError(error, OperationType.GET, `${COLLECTION}/slug/${slug}`);
      return null;
    }
  },

  /**
   * Add a new component
   */
  add: async (data: Omit<HardwareComponent, 'id' | 'createdAt' | 'updatedAt' | 'slug'>): Promise<string> => {
    // Validate duplicate name
    const isDup = await HardwareUtils.isDuplicate(COLLECTION, 'name', data.name);
    if (isDup) throw new Error(`A component with the name "${data.name}" already exists.`);

    const slug = HardwareUtils.generateSlug(data.name);
    const timestamps = HardwareUtils.getTimestamps(true);

    try {
      const docRef = await addDoc(collection(db, COLLECTION), {
        ...data,
        slug,
        imageStatus: 'missing',
        ...timestamps
      });
      return docRef.id;
    } catch (error) {
      handleFirestoreError(error, OperationType.CREATE, COLLECTION);
      throw error;
    }
  },

  /**
   * Update an existing component
   */
  update: async (id: string, data: Partial<HardwareComponent>): Promise<void> => {
    if (data.name) {
      const isDup = await HardwareUtils.isDuplicate(COLLECTION, 'name', data.name, id);
      if (isDup) throw new Error(`A component with the name "${data.name}" already exists.`);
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

  /**
   * Delete a component (Soft delete by changing status or hard delete)
   */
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

  /**
   * Upload an image for a component with progress tracking
   */
  uploadImage: async (
    id: string, 
    file: File | Blob, 
    onProgress?: (progress: number) => void
  ): Promise<{ imageUrl: string; storagePath: string }> => {
    const isBlob = !(file instanceof File);
    const fileName = isBlob ? `ai-gen-${Date.now()}.png` : (file as File).name;
    const originalName = isBlob ? 'ai-generated.png' : (file as File).name;

    console.log(`[ComponentService] Starting upload for component: ${id}, file: ${fileName}`);
    try {
      const component = await ComponentService.getById(id);
      if (!component) throw new Error('Component not found');

      const category = await CategoryService.getById(component.categoryId);
      const categoryName = category?.name || 'Uncategorized';
      
      const finalFileName = `${component.slug}-${Date.now()}.${fileName.split('.').pop()}`;
      const storagePath = HardwareUtils.getStoragePath(categoryName, finalFileName);
      const storageRef = ref(storage, storagePath);

      console.log(`[ComponentService] Storage path generated: ${storagePath}`);

      // Delete old image if exists
      if (component.storagePath) {
        try {
          console.log(`[ComponentService] Deleting old image: ${component.storagePath}`);
          const oldRef = ref(storage, component.storagePath);
          await deleteObject(oldRef);
        } catch (e) {
          console.warn('[ComponentService] Could not delete old image:', e);
        }
      }

      // Use uploadBytesResumable for progress tracking
      console.log(`[ComponentService] Initiating resumable upload...`);
      const uploadTask = uploadBytesResumable(storageRef, file);

      return new Promise((resolve, reject) => {
        uploadTask.on(
          'state_changed',
          (snapshot) => {
            const progress = (snapshot.bytesTransferred / snapshot.totalBytes) * 100;
            console.log(`[ComponentService] Upload progress for ${id}: ${progress.toFixed(2)}%`);
            if (onProgress) onProgress(progress);
          },
          (error) => {
            console.error(`[ComponentService] Upload failed for ${id}:`, error);
            handleFirestoreError(error, OperationType.UPDATE, `${COLLECTION}/${id}/image-upload`);
            reject(error);
          },
          async () => {
            try {
              console.log(`[ComponentService] Upload successful for ${id}. Fetching download URL...`);
              const imageUrl = await getDownloadURL(uploadTask.snapshot.ref);
              console.log(`[ComponentService] Download URL: ${imageUrl}`);
              
              console.log(`[ComponentService] Updating Firestore metadata for ${id}...`);
              await ComponentService.update(id, { 
                imageUrl, 
                storagePath,
                imageStatus: 'pending',
                imageSource: isBlob ? 'ai-generated' : 'upload',
                imageFileName: originalName,
                imageUpdatedAt: new Date().toISOString()
              });
              console.log(`[ComponentService] Firestore update complete for ${id}`);

              resolve({ imageUrl, storagePath });
            } catch (error) {
              console.error(`[ComponentService] Post-upload error for ${id}:`, error);
              handleFirestoreError(error, OperationType.UPDATE, `${COLLECTION}/${id}/image-metadata`);
              reject(error);
            }
          }
        );
      });
    } catch (error) {
      console.error(`[ComponentService] Initialization error for ${id}:`, error);
      handleFirestoreError(error, OperationType.UPDATE, `${COLLECTION}/${id}/image-init`);
      throw error;
    }
  },

  /**
   * Saves an AI generated image for a component
   */
  saveAIImage: async (id: string, base64Data: string): Promise<{ imageUrl: string; storagePath: string }> => {
    const blob = HardwareUtils.base64ToBlob(base64Data);
    return ComponentService.uploadImage(id, blob);
  },

  /**
   * Delete an image for a component
   */
  deleteImage: async (id: string): Promise<void> => {
    try {
      const component = await ComponentService.getById(id);
      if (!component || !component.storagePath) return;

      const storageRef = ref(storage, component.storagePath);
      await deleteObject(storageRef);

      await ComponentService.update(id, { 
        imageUrl: '', 
        storagePath: '',
        imageStatus: 'missing',
        imageFileName: '',
        imageUpdatedAt: new Date().toISOString()
      });
    } catch (error) {
      handleFirestoreError(error, OperationType.UPDATE, `${COLLECTION}/${id}/image-delete`);
      throw error;
    }
  },

  /**
   * Filter components by category or type
   */
  filter: async (filters: { categoryId?: string; ioType?: string }): Promise<HardwareComponent[]> => {
    try {
      let q = query(collection(db, COLLECTION), where('status', '==', 'active'));
      
      if (filters.categoryId) {
        q = query(q, where('categoryId', '==', filters.categoryId));
      }
      if (filters.ioType) {
        q = query(q, where('ioType', '==', filters.ioType));
      }

      const snapshot = await getDocs(q);
      return snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as HardwareComponent));
    } catch (error) {
      handleFirestoreError(error, OperationType.LIST, COLLECTION);
      return [];
    }
  }
};
