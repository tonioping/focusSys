
import { Item, Project, Link, ItemState } from '../types.ts';
import { supabase } from './supabaseClient.ts';

class StorageService {
  private async getUserId() {
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return null;
    return user.id;
  }

  async getProjects(): Promise<Project[]> {
    const userId = await this.getUserId();
    if (!userId) return [];
    
    const { data, error } = await supabase
      .from('projects')
      .select('*')
      .eq('user_id', userId)
      .order('createdAt', { ascending: false });
    
    if (error) console.error("Error fetching projects:", error);
    return data || [];
  }

  async createProject(project: Omit<Project, 'id' | 'createdAt'>): Promise<Project> {
    const userId = await this.getUserId();
    if (!userId) throw new Error("Utilisateur non authentifié");

    const payload = { ...project, user_id: userId };
    
    const { data, error } = await supabase
      .from('projects')
      .insert([payload])
      .select()
      .single();
    
    if (error) throw error;
    return data;
  }

  async getProject(id: string): Promise<Project | undefined> {
    const userId = await this.getUserId();
    if (!userId) return undefined;

    const { data } = await supabase
      .from('projects')
      .select('*')
      .eq('id', id)
      .eq('user_id', userId)
      .single();
    return data;
  }

  async deleteProject(id: string): Promise<void> {
    const userId = await this.getUserId();
    if (!userId) return;

    // Supabase RLS s'occupe de vérifier la propriété, mais on filtre par sécurité
    await supabase.from('items').delete().eq('projectId', id).eq('user_id', userId);
    await supabase.from('projects').delete().eq('id', id).eq('user_id', userId);
  }

  async getItems(): Promise<Item[]> {
    const userId = await this.getUserId();
    if (!userId) return [];

    const { data } = await supabase
      .from('items')
      .select('*')
      .eq('user_id', userId)
      .order('updatedAt', { ascending: false });
    return data || [];
  }

  async createItem(item: any): Promise<Item> {
    const userId = await this.getUserId();
    if (!userId) throw new Error("Utilisateur non authentifié");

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
    if (!userId) throw new Error("Utilisateur non authentifié");

    const { data } = await supabase
      .from('items')
      .update(updates)
      .eq('id', id)
      .eq('user_id', userId)
      .select()
      .single();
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
    
    const { data } = await supabase
      .from('links')
      .select('*')
      .eq('user_id', userId);
    return data || [];
  }

  async createLink(sourceId: string, targetId: string): Promise<Link> {
    const userId = await this.getUserId();
    if (!userId) throw new Error("Utilisateur non authentifié");

    const { data, error } = await supabase
      .from('links')
      .insert([{ sourceId, targetId, user_id: userId }])
      .select()
      .single();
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
