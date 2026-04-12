import { User } from './firebase';

export type Status = 'not started' | 'ongoing' | 'completed';
export type UserRole = 'admin' | 'viewer' | 'student';

export interface PublicTopic {
  id: string;
  title: string;
  description: string;
  orderIndex: number;
  module: string;
  isVerified?: boolean;
}

export interface UserProgress {
  topicId: string;
  status: Status;
  notes: string;
  isRevised: boolean;
  lastReviewed?: string;
}

export interface Topic extends PublicTopic, UserProgress {}

export interface FileItem {
  id: string;
  name: string;
  type: string;
  size?: number;
  category?: string;
  url: string;
  storagePath?: string;
  topicId?: string;
  tags: string[];
  isFavorite?: boolean;
  createdAt: string;
  uid?: string;
}

export interface Note {
  id: string;
  topicId?: string;
  classDate?: string;
  title: string;
  content: string;
  isPinned: boolean;
  createdAt: string;
}

export interface Project {
  id: string;
  name: string;
  description: string;
  status: Status;
  checklist: { id: string; text: string; completed: boolean }[];
  files: FileItem[];
  notes: string;
  isVerified?: boolean;
}

export interface Task {
  id: string;
  text: string;
  dueDate: string;
  completed: boolean;
  priority: 'low' | 'medium' | 'high';
}

export interface AttendanceRecord {
  date: string;
  status: 'present' | 'absent' | 'normal' | 'cancelled';
  uid?: string;
  note?: string;
}

export interface ToolTemplate {
  id: string;
  toolId: string;
  config: any;
  content: any;
}

export interface QuizQuestion {
  id: string;
  topicId: string;
  question: string;
  options: string[];
  correctAnswer: number;
  explanation: string;
}

export interface Device {
  id: string;
  name: string;
  type: string;
  manufacturer: string;
  specifications: Record<string, string>;
  manualUrl?: string;
  imageUrl?: string;
}

export interface HardwareCategory {
  id: string;
  name: string;
  slug: string;
  description?: string;
  icon?: string;
  status: 'active' | 'draft' | 'archived';
}

export interface HardwareBrand {
  id: string;
  name: string;
  logoUrl?: string;
  isDeltaPartner: boolean;
  status: 'active' | 'draft' | 'archived';
}

export interface HardwareComponent {
  id: string;
  name: string;
  slug: string;
  modelNumber: string;
  brandId: string;
  categoryId: string;
  type: string;
  subType?: string;
  description: string;
  workingPrinciple: string;
  useCases: string[];
  plcConnectionIdea: string;
  wiringNotes: string;
  ioType: 'DI' | 'DO' | 'AI' | 'AO' | 'Mixed';
  deltaAddressingPrefix?: string;
  imageUrl?: string;
  storagePath?: string;
  imageFileName?: string;
  imageStatus: 'approved' | 'pending' | 'missing' | 'rejected';
  imageSource?: 'upload' | 'ai-generated' | 'url';
  imagePrompt?: string;
  imageUpdatedAt?: string;
  tags: string[];
  difficultyLevel: 'Beginner' | 'Intermediate' | 'Advanced';
  status: 'active' | 'draft' | 'archived';
  createdAt: string;
  updatedAt: string;
}

export interface Sensor extends HardwareComponent {
  sensorType: string;
  outputLogic: 'NPN' | 'PNP' | 'Analog' | 'Relay';
  sensingRange?: string;
}

export interface ProjectTemplate {
  id: string;
  projectName: string;
  slug: string;
  description: string;
  requiredComponents: { componentId: string; qty: number; label: string }[];
  optionalComponents: { componentId: string; qty: number; label: string }[];
  plcInputs: { address: string; function: string; componentId: string }[];
  plcOutputs: { address: string; function: string; componentId: string }[];
  logicSummary: string;
  difficultyLevel: 'Beginner' | 'Intermediate' | 'Advanced';
  status: 'active' | 'draft' | 'archived';
}

export interface ProjectComponentMapping {
  projectId: string;
  componentId: string;
  componentType: 'component' | 'sensor';
  ioAddress: string;
  functionInProject: string;
  quantity: number;
}

export interface TroubleshootingEntry {
  id: string;
  problem: string;
  symptoms: string[];
  possibleCauses: string[];
  solutions: string[];
  deviceId?: string;
  category: string;
}

export interface AppState {
  topics: Topic[];
  notes: Note[];
  projects: Project[];
  tasks: Task[];
  attendance: AttendanceRecord[];
  files: FileItem[];
  user: (User & { role?: UserRole }) | null;
  isAdmin: boolean;
  loading: boolean;
  error: string | null;
  isOnline: boolean;
  isSyncing: boolean;
  lastSyncedAt: string | null;
  syncQueue: any[];
}
