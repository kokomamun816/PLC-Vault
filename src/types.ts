import { User } from './firebase';

export type Status = 'not started' | 'ongoing' | 'completed';

export interface Topic {
  id: string;
  title: string;
  description: string;
  status: Status;
  notes: string;
  files: FileItem[];
  isRevised: boolean;
}

export interface FileItem {
  id: string;
  name: string;
  type: string;
  url: string;
  topicId?: string;
  tags: string[];
  createdAt: string;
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
  status: 'present' | 'absent';
}

export interface AppState {
  topics: Topic[];
  notes: Note[];
  projects: Project[];
  tasks: Task[];
  attendance: AttendanceRecord[];
  files: FileItem[];
  user: User | null;
  loading: boolean;
}
