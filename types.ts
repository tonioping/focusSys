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
}

export enum ItemState {
  BACKLOG = 'BACKLOG',
  READY = 'READY',
  IN_PROGRESS = 'IN_PROGRESS',
  DONE = 'DONE',
  ABANDONED = 'ABANDONED',
}

export interface Project {
  id: string;
  name: string;
  objective: string;
  type: ProjectType;
  status: ProjectStatus;
  createdAt: number;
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
  dueDate: number | null;
  createdAt: number;
  updatedAt: number;
  position?: { x: number; y: number };
}

export interface CreateItemDTO {
  title: string;
  description?: string;
  type: ItemType;
  projectId?: string;
  priority?: 'LOW' | 'MEDIUM' | 'HIGH';
  dueDate?: number | null;
  position?: { x: number; y: number };
}

export const MAX_IN_PROGRESS = 3;