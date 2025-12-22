import { Item, ItemState, Project, Link, ItemType } from '../types.ts';

const STORAGE_KEYS = {
  PROJECTS: 'focus_projects_v2',
  ITEMS: 'focus_items_v2',
  LINKS: 'focus_links_v2'
};

class StorageService {
  private _save<T>(key: string, data: T[]): void {
    try {
      localStorage.setItem(key, JSON.stringify(data));
    } catch (e) {
      console.error("Storage Error: Quota sans doute dépassé ou localStorage désactivé.");
    }
  }

  private _load<T>(key: string): T[] {
    try {
      const data = localStorage.getItem(key);
      return data ? JSON.parse(data) : [];
    } catch (e) {
      return [];
    }
  }

  async getProjects(): Promise<Project[]> {
    return this._load<Project>(STORAGE_KEYS.PROJECTS).sort((a, b) => b.createdAt - a.createdAt);
  }

  async createProject(project: Omit<Project, 'id' | 'createdAt'>): Promise<Project> {
    const projects = await this.getProjects();
    const newProject: Project = {
      ...project,
      id: crypto.randomUUID(),
      createdAt: Date.now()
    };
    this._save(STORAGE_KEYS.PROJECTS, [...projects, newProject]);
    return newProject;
  }

  async getProject(id: string): Promise<Project | undefined> {
    const projects = await this.getProjects();
    return projects.find(p => p.id === id);
  }

  async getItems(): Promise<Item[]> {
    return this._load<Item>(STORAGE_KEYS.ITEMS).sort((a, b) => b.updatedAt - a.updatedAt);
  }

  async getItemsByProject(projectId: string): Promise<Item[]> {
    const items = await this.getItems();
    return items.filter(i => i.projectId === projectId);
  }

  async getInboxItems(): Promise<Item[]> {
    const items = await this.getItems();
    return items.filter(item => !item.projectId);
  }

  async createItem(item: Omit<Item, 'id' | 'createdAt' | 'updatedAt' | 'state'>): Promise<Item> {
    const items = await this.getItems();
    const newItem: Item = {
      ...item,
      id: crypto.randomUUID(),
      state: ItemState.BACKLOG,
      createdAt: Date.now(),
      updatedAt: Date.now(),
      projectId: item.projectId || null
    };
    this._save(STORAGE_KEYS.ITEMS, [...items, newItem]);
    return newItem;
  }

  async updateItem(id: string, updates: Partial<Item>): Promise<Item> {
    const items = await this.getItems();
    const index = items.findIndex(i => i.id === id);
    if (index === -1) throw new Error("Item non trouvé");

    const updatedItem = { ...items[index], ...updates, updatedAt: Date.now() };
    const newItems = [...items];
    newItems[index] = updatedItem;
    this._save(STORAGE_KEYS.ITEMS, newItems);
    return updatedItem;
  }

  async deleteItem(id: string): Promise<void> {
    const items = await this.getItems();
    this._save(STORAGE_KEYS.ITEMS, items.filter(i => i.id !== id));
  }

  async getLinks(): Promise<Link[]> {
    return this._load<Link>(STORAGE_KEYS.LINKS);
  }

  async createLink(sourceId: string, targetId: string): Promise<Link> {
    const links = await this.getLinks();
    const newLink: Link = { id: crypto.randomUUID(), sourceId, targetId };
    this._save(STORAGE_KEYS.LINKS, [...links, newLink]);
    return newLink;
  }
}

export const db = new StorageService();