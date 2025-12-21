import { Item, ItemState, ItemType, Project, ProjectStatus, ProjectType, Link } from '../types';

const STORAGE_KEY_PROJECTS = 'focus_system_projects';
const STORAGE_KEY_ITEMS = 'focus_system_items';
const STORAGE_KEY_LINKS = 'focus_system_links';

const seedProjects: Project[] = [
  {
    id: 'p-1',
    name: 'Lancer le MVP',
    objective: 'Sortir la première version du SaaS.',
    type: ProjectType.PROFESSIONAL,
    status: ProjectStatus.ACTIVE,
    createdAt: Date.now(),
  },
];

const seedItems: Item[] = [
  {
    id: 'i-1',
    title: 'Concevoir le schéma BDD',
    description: 'Brouillon des tables initiales pour Utilisateurs et Projets.',
    type: ItemType.TASK,
    state: ItemState.IN_PROGRESS,
    projectId: 'p-1',
    priority: 'HIGH',
    dueDate: Date.now() + 86400000,
    createdAt: Date.now(),
    updatedAt: Date.now(),
  },
  {
    id: 'i-4',
    title: 'Feature: Mode Sombre ?',
    description: 'Devrions-nous ajouter le mode sombre pour la v1 ?',
    type: ItemType.IDEA,
    state: ItemState.BACKLOG,
    projectId: null,
    priority: 'LOW',
    dueDate: null,
    createdAt: Date.now(),
    updatedAt: Date.now(),
    position: { x: 400, y: 300 }
  },
];

class StorageService {
  private projects: Project[] = [];
  private items: Item[] = [];
  private links: Link[] = [];

  constructor() {
    this.load();
  }

  private load() {
    const p = localStorage.getItem(STORAGE_KEY_PROJECTS);
    const i = localStorage.getItem(STORAGE_KEY_ITEMS);
    const l = localStorage.getItem(STORAGE_KEY_LINKS);

    if (p) this.projects = JSON.parse(p);
    else { this.projects = seedProjects; this.saveProjects(); }

    if (i) this.items = JSON.parse(i);
    else { this.items = seedItems; this.saveItems(); }

    if (l) this.links = JSON.parse(l);
    else { this.links = []; this.saveLinks(); }
  }

  private saveProjects() { localStorage.setItem(STORAGE_KEY_PROJECTS, JSON.stringify(this.projects)); }
  private saveItems() { localStorage.setItem(STORAGE_KEY_ITEMS, JSON.stringify(this.items)); }
  private saveLinks() { localStorage.setItem(STORAGE_KEY_LINKS, JSON.stringify(this.links)); }

  getProjects(): Project[] { return [...this.projects]; }
  getProject(id: string): Project | undefined { return this.projects.find((p) => p.id === id); }
  
  createProject(project: Omit<Project, 'id' | 'createdAt'>): Project {
    const newProject: Project = { ...project, id: `p-${Date.now()}`, createdAt: Date.now() };
    this.projects.push(newProject);
    this.saveProjects();
    return newProject;
  }

  getItems(): Item[] { return [...this.items]; }
  getItemsByProject(projectId: string): Item[] { return this.items.filter((i) => i.projectId === projectId); }
  getInboxItems(): Item[] { return this.items.filter((i) => !i.projectId || (i.type === ItemType.IDEA && i.state === ItemState.BACKLOG)); }
  getInProgressCount(): number { return this.items.filter((i) => i.state === ItemState.IN_PROGRESS).length; }

  createItem(item: Omit<Item, 'id' | 'createdAt' | 'updatedAt' | 'state'>): Item {
    const newItem: Item = { ...item, state: ItemState.BACKLOG, id: `i-${Date.now()}`, createdAt: Date.now(), updatedAt: Date.now() };
    this.items.push(newItem);
    this.saveItems();
    return newItem;
  }

  updateItem(id: string, updates: Partial<Item>): Item {
    const index = this.items.findIndex((i) => i.id === id);
    if (index === -1) throw new Error('Élément introuvable');
    if (updates.state === ItemState.IN_PROGRESS && this.items[index].state !== ItemState.IN_PROGRESS) {
      if (this.getInProgressCount() >= 3) throw new Error('LIMITE DE FOCUS ATTEINTE');
    }
    this.items[index] = { ...this.items[index], ...updates, updatedAt: Date.now() };
    this.saveItems();
    return this.items[index];
  }

  deleteItem(id: string) {
    this.items = this.items.filter((i) => i.id !== id);
    this.links = this.links.filter(l => l.sourceId !== id && l.targetId !== id);
    this.saveItems();
    this.saveLinks();
  }

  getLinks(): Link[] { return [...this.links]; }
  
  createLink(sourceId: string, targetId: string): Link {
    if (sourceId === targetId) throw new Error("Impossible de lier un élément à lui-même");
    const existing = this.links.find(l => (l.sourceId === sourceId && l.targetId === targetId) || (l.sourceId === targetId && l.targetId === sourceId));
    if (existing) return existing;

    const newLink: Link = { id: `l-${Date.now()}`, sourceId, targetId };
    this.links.push(newLink);
    this.saveLinks();
    return newLink;
  }

  deleteLink(id: string) {
    this.links = this.links.filter(l => l.id !== id);
    this.saveLinks();
  }
}

export const db = new StorageService();