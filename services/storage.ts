
import { Item, Project, Link, ItemState } from '../types.ts';
import { supabase } from './supabaseClient.ts';

class StorageService {
  // Récupération de l'ID via la session locale uniquement.
  // Cela évite les appels API superflus et les échecs si le réseau vacille.
  private async getUserId() {
    const { data: { session } } = await supabase.auth.getSession();
    return session?.user?.id || null;
  }

  async getProjects(): Promise<Project[]> {
    const userId = await this.getUserId();
    if (!userId) return [];
    
    const { data, error } = await supabase
      .from('projects')
      .select('*')
      .eq('user_id', userId)
      .order('createdAt', { ascending: false });
    
    if (error) {
        console.error("Error fetching projects:", error);
        return [];
    }
    return data || [];
  }

  async createProject(project: Omit<Project, 'id' | 'createdAt'>): Promise<Project> {
    const userId = await this.getUserId();
    if (!userId) throw new Error("Authentification requise pour créer un projet.");

    const payload = { ...project, user_id: userId };
    const { data, error } = await supabase.from('projects').insert([payload]).select().single();
    if (error) throw error;
    return data;
  }

  async updateProject(id: string, updates: Partial<Project>): Promise<void> {
    const userId = await this.getUserId();
    if (!userId) return;
    const { error } = await supabase.from('projects').update(updates).eq('id', id).eq('user_id', userId);
    if (error) throw error;
  }

  async deleteProject(id: string): Promise<void> {
    const userId = await this.getUserId();
    if (!userId) return;
    await supabase.from('items').delete().eq('projectId', id).eq('user_id', userId);
    await supabase.from('projects').delete().eq('id', id).eq('user_id', userId);
  }

  async getItems(): Promise<Item[]> {
    const userId = await this.getUserId();
    if (!userId) return [];

    const { data, error } = await supabase
      .from('items')
      .select('*')
      .eq('user_id', userId)
      .order('updatedAt', { ascending: false });
    
    if (error) {
        console.error("Error fetching items:", error);
        return [];
    }
    return data || [];
  }

  async createItem(item: any): Promise<Item> {
    const userId = await this.getUserId();
    if (!userId) throw new Error("Authentification requise");

    const payload = {
        state: ItemState.BACKLOG,
        priority: 'MEDIUM',
        ...item,
        user_id: userId,
        updatedAt: new Date().toISOString()
    };
    const { data, error } = await supabase.from('items').insert([payload]).select().single();
    if (error) throw error;
    return data;
  }

  async updateItem(id: string, updates: Partial<Item>): Promise<Item> {
    const userId = await this.getUserId();
    if (!userId) throw new Error("Authentification requise");

    const { data, error } = await supabase
      .from('items')
      .update(updates)
      .eq('id', id)
      .eq('user_id', userId)
      .select()
      .single();
    if (error) throw error;
    return data;
  }

  async deleteItem(id: string): Promise<void> {
    const userId = await this.getUserId();
    if (!userId) return;
    await supabase.from('items').delete().eq('id', id).eq('user_id', userId);
  }

  async getLinks(): Promise<Link[]> {
    const userId = await this.getUserId();
    if (!userId) return [];
    const { data, error } = await supabase.from('links').select('*').eq('user_id', userId);
    if (error) return [];
    return data || [];
  }

  async createLink(sourceId: string, targetId: string): Promise<Link> {
    const userId = await this.getUserId();
    if (!userId) throw new Error("Authentification requise");
    const { data, error } = await supabase.from('links').insert([{ sourceId, targetId, user_id: userId }]).select().single();
    if (error) throw error;
    return data;
  }

  async deleteLink(id: string): Promise<void> {
    const userId = await this.getUserId();
    if (!userId) return;
    await supabase.from('links').delete().eq('id', id).eq('user_id', userId);
  }
}

export const db = new StorageService();
