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
import { Sensor } from '../../types';
import { HardwareUtils } from './utils';
import { CategoryService } from './categoryService';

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

  /**
   * Get a single sensor by slug
   */
  getBySlug: async (slug: string): Promise<Sensor | null> => {
    try {
      const q = query(collection(db, COLLECTION), where('slug', '==', slug), limit(1));
      const snapshot = await getDocs(q);
      return snapshot.empty ? null : ({ id: snapshot.docs[0].id, ...snapshot.docs[0].data() } as Sensor);
    } catch (error) {
      handleFirestoreError(error, OperationType.GET, `${COLLECTION}/slug/${slug}`);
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
        imageStatus: 'missing',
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

  /**
   * Upload an image for a sensor with progress tracking
   */
  uploadImage: async (
    id: string, 
    file: File | Blob, 
    onProgress?: (progress: number) => void
  ): Promise<{ imageUrl: string; storagePath: string }> => {
    const isBlob = !(file instanceof File);
    const fileName = isBlob ? `ai-gen-${Date.now()}.png` : (file as File).name;
    const originalName = isBlob ? 'ai-generated.png' : (file as File).name;

    console.log(`[SensorService] Starting upload for sensor: ${id}, file: ${fileName}`);
    try {
      const sensor = await SensorService.getById(id);
      if (!sensor) throw new Error('Sensor not found');

      const category = await CategoryService.getById(sensor.categoryId);
      const categoryName = category?.name || 'Sensors';
      
      const finalFileName = `${sensor.slug}-${Date.now()}.${fileName.split('.').pop()}`;
      const storagePath = HardwareUtils.getStoragePath(categoryName, finalFileName);
      const storageRef = ref(storage, storagePath);

      console.log(`[SensorService] Storage path generated: ${storagePath}`);

      // Delete old image if exists
      if (sensor.storagePath) {
        try {
          console.log(`[SensorService] Deleting old image: ${sensor.storagePath}`);
          const oldRef = ref(storage, sensor.storagePath);
          await deleteObject(oldRef);
        } catch (e) {
          console.warn('[SensorService] Could not delete old image:', e);
        }
      }

      // Use uploadBytesResumable for progress tracking
      console.log(`[SensorService] Initiating resumable upload...`);
      const uploadTask = uploadBytesResumable(storageRef, file);

      return new Promise((resolve, reject) => {
        uploadTask.on(
          'state_changed',
          (snapshot) => {
            const progress = (snapshot.bytesTransferred / snapshot.totalBytes) * 100;
            console.log(`[SensorService] Upload progress for ${id}: ${progress.toFixed(2)}%`);
            if (onProgress) onProgress(progress);
          },
          (error) => {
            console.error(`[SensorService] Upload failed for ${id}:`, error);
            handleFirestoreError(error, OperationType.UPDATE, `${COLLECTION}/${id}/image-upload`);
            reject(error);
          },
          async () => {
            try {
              console.log(`[SensorService] Upload successful for ${id}. Fetching download URL...`);
              const imageUrl = await getDownloadURL(uploadTask.snapshot.ref);
              console.log(`[SensorService] Download URL: ${imageUrl}`);
              
              console.log(`[SensorService] Updating Firestore metadata for ${id}...`);
              await SensorService.update(id, { 
                imageUrl, 
                storagePath,
                imageStatus: 'pending',
                imageSource: isBlob ? 'ai-generated' : 'upload',
                imageFileName: originalName,
                imageUpdatedAt: new Date().toISOString()
              });
              console.log(`[SensorService] Firestore update complete for ${id}`);

              resolve({ imageUrl, storagePath });
            } catch (error) {
              console.error(`[SensorService] Post-upload error for ${id}:`, error);
              handleFirestoreError(error, OperationType.UPDATE, `${COLLECTION}/${id}/image-metadata`);
              reject(error);
            }
          }
        );
      });
    } catch (error) {
      console.error(`[SensorService] Initialization error for ${id}:`, error);
      handleFirestoreError(error, OperationType.UPDATE, `${COLLECTION}/${id}/image-init`);
      throw error;
    }
  },

  /**
   * Saves an AI generated image for a sensor
   */
  saveAIImage: async (id: string, base64Data: string): Promise<{ imageUrl: string; storagePath: string }> => {
    const blob = HardwareUtils.base64ToBlob(base64Data);
    return SensorService.uploadImage(id, blob);
  },

  /**
   * Delete an image for a sensor
   */
  deleteImage: async (id: string): Promise<void> => {
    try {
      const sensor = await SensorService.getById(id);
      if (!sensor || !sensor.storagePath) return;

      const storageRef = ref(storage, sensor.storagePath);
      await deleteObject(storageRef);

      await SensorService.update(id, { 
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
