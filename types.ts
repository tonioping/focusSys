
export enum ProjectType {
  PROFESSIONAL = 'PROFESSIONAL',
  PERSONAL = 'PERSONAL',
  LEARNING = 'LEARNING',
}

export enum ProjectStatus {
  ACTIVE = 'ACTIVE',
  PAUSED = 'PAUSED',
  ARCHIVED = 'ARCHIVED',
}

export enum ItemType {
  TASK = 'TASK',
  IDEA = 'IDEA',
  DECISION = 'DECISION',
  MEETING = 'MEETING',
  BLOCKER = 'BLOCKER',
  MINDMAP_NODE = 'MINDMAP_NODE',
  NOTE = 'NOTE',
  LEARNING = 'LEARNING',
}

export enum ItemState {
  BACKLOG = 'BACKLOG',
  READY = 'READY',
  IN_PROGRESS = 'IN_PROGRESS',
  DONE = 'DONE',
  ABANDONED = 'ABANDONED',
}

export type PlanType = 'FREE' | 'PRO';
export type ThemeType = 'light' | 'dark' | 'forest' | 'ocean';

export interface Project {
  id: string;
  name: string;
  objective: string;
  type: ProjectType;
  status: ProjectStatus;
  createdAt: string;
  githubUrl?: string;
}

export interface Link {
  id: string;
  sourceId: string;
  targetId: string;
}

export interface Item {
  id: string;
  title: string;
  description: string;
  type: ItemType;
  state: ItemState;
  projectId: string | null;
  priority: 'LOW' | 'MEDIUM' | 'HIGH';
  dueDate: string | null;
  createdAt: string;
  updatedAt: string;
  position?: { x: number; y: number };
  focusTime?: number; // In seconds
  estimatedTime?: number; // In minutes
  pomodoroCount?: number;
}

export interface CreateItemDTO {
  title: string;
  description?: string;
  type: ItemType;
  projectId?: string | null;
  priority?: 'LOW' | 'MEDIUM' | 'HIGH';
  dueDate?: string | null;
  position?: { x: number; y: number };
}

export const MAX_IN_PROGRESS = 3;
export const FREE_PROJECT_LIMIT = 1;
export const FREE_IDEA_LIMIT = 3;
export const FREE_PERSONAL_TASK_LIMIT = 3;
