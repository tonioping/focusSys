
import { getSupabase } from './supabaseClient';
import { Item, ItemState, Project, Link } from '../types';

class StorageService {
  private get client() {
    const c = getSupabase();
    if (!c) throw new Error("Client Supabase non initialisé. Vérifiez votre configuration.");
    return c;
  }

  private async getUserId(): Promise<string> {
    // Use any casting to handle version-specific auth methods and missing type definitions in the environment
    const { data: { session } } = await (this.client.auth as any).getSession();
    if (!session) throw new Error("Utilisateur non connecté");
    return session.user.id;
  }

  async getProjects(): Promise<Project[]> {
    const { data, error } = await this.client.from('projects').select('*').order('createdAt', { ascending: false });
    if (error) {
      console.error("Error fetching projects:", error);
      throw error;
    }
    return data || [];
  }

  async getProject(id: string): Promise<Project | undefined> {
    const { data, error } = await this.client.from('projects').select('*').eq('id', id).single();
    if (error) return undefined;
    return data;
  }
  
  async createProject(project: Omit<Project, 'id' | 'createdAt'>): Promise<Project> {
    const userId = await this.getUserId();
    const { data, error } = await this.client.from('projects').insert([{
      ...project,
      user_id: userId,
      createdAt: Date.now()
    }]).select().single();
    if (error) throw error;
    return data;
  }

  async getItems(): Promise<Item[]> {
    const { data, error } = await this.client.from('items').select('*').order('updatedAt', { ascending: false });
    if (error) {
      console.error("Error fetching items:", error);
      throw error;
    }
    return data || [];
  }

  async getItemsByProject(projectId: string): Promise<Item[]> {
    const { data, error } = await this.client.from('items').select('*').eq('projectId', projectId);
    if (error) throw error;
    return data || [];
  }

  async getInboxItems(): Promise<Item[]> {
    const { data, error } = await this.client.from('items')
      .select('*')
      .or(`projectId.is.null,and(type.eq.IDEA,state.eq.BACKLOG)`);
    if (error) throw error;
    return data || [];
  }

  async getInProgressCount(): Promise<number> {
    const { count, error } = await this.client.from('items')
      .select('*', { count: 'exact', head: true })
      .eq('state', ItemState.IN_PROGRESS);
    if (error) throw error;
    return count || 0;
  }

  async createItem(item: Omit<Item, 'id' | 'createdAt' | 'updatedAt' | 'state'>): Promise<Item> {
    const userId = await this.getUserId();
    const { data, error } = await this.client.from('items').insert([{
      ...item,
      user_id: userId,
      state: ItemState.BACKLOG,
      createdAt: Date.now(),
      updatedAt: Date.now()
    }]).select().single();
    if (error) {
      console.error("Error creating item:", error);
      throw error;
    }
    return data;
  }

  async updateItem(id: string, updates: Partial<Item>): Promise<Item> {
    if (updates.state === ItemState.IN_PROGRESS) {
        const currentCount = await this.getInProgressCount();
        if (currentCount >= 3) {
            throw new Error('LIMITE DE FOCUS ATTEINTE (MAX 3)');
        }
    }

    const { data, error } = await this.client.from('items')
      .update({ ...updates, updatedAt: Date.now() })
      .eq('id', id)
      .select()
      .single();
    if (error) throw error;
    return data;
  }

  async deleteItem(id: string): Promise<void> {
    const { error } = await this.client.from('items').delete().eq('id', id);
    if (error) throw error;
  }

  async getLinks(): Promise<Link[]> {
    const { data, error } = await this.client.from('links').select('*');
    if (error) throw error;
    return data || [];
  }
  
  async createLink(sourceId: string, targetId: string): Promise<Link> {
    const userId = await this.getUserId();
    const { data, error } = await this.client.from('links').insert([{
      sourceId,
      targetId,
      user_id: userId
    }]).select().single();
    if (error) throw error;
    return data;
  }

  async deleteLink(id: string): Promise<void> {
    const { error } = await this.client.from('links').delete().eq('id', id);
    if (error) throw error;
  }
}

export const db = new StorageService();
