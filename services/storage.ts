import { Item, Project, Link, ItemState } from '../types.ts';
import { supabase } from './supabaseClient.ts';

class StorageService {
  async getProjects(): Promise<Project[]> {
    const { data, error } = await supabase
      .from('projects')
      .select('*')
      .order('createdAt', { ascending: false });
    
    if (error) throw error;
    return data || [];
  }

  async createProject(project: Omit<Project, 'id' | 'createdAt'>): Promise<Project> {
    const { data, error } = await supabase
      .from('projects')
      .insert([project])
      .select()
      .single();
    
    if (error) throw error;
    return data;
  }

  async getProject(id: string): Promise<Project | undefined> {
    const { data, error } = await supabase
      .from('projects')
      .select('*')
      .eq('id', id)
      .single();
    
    if (error) return undefined;
    return data;
  }

  async getItems(): Promise<Item[]> {
    const { data, error } = await supabase
      .from('items')
      .select('*')
      .order('updatedAt', { ascending: false });
    
    if (error) throw error;
    return data || [];
  }

  async getItemsByProject(projectId: string): Promise<Item[]> {
    const { data, error } = await supabase
      .from('items')
      .select('*')
      .eq('projectId', projectId)
      .order('createdAt', { ascending: true });
    
    if (error) throw error;
    return data || [];
  }

  async getInboxItems(): Promise<Item[]> {
    const { data, error } = await supabase
      .from('items')
      .select('*')
      .is('projectId', null)
      .order('createdAt', { ascending: false });
    
    if (error) throw error;
    return data || [];
  }

  async createItem(item: Omit<Item, 'id' | 'createdAt' | 'updatedAt' | 'state'>): Promise<Item> {
    const { data, error } = await supabase
      .from('items')
      .insert([{
        ...item,
        state: ItemState.BACKLOG,
        updatedAt: new Date().toISOString()
      }])
      .select()
      .single();
    
    if (error) throw error;
    return data;
  }

  async updateItem(id: string, updates: Partial<Item>): Promise<Item> {
    const { data, error } = await supabase
      .from('items')
      .update({ ...updates, updatedAt: new Date().toISOString() })
      .eq('id', id)
      .select()
      .single();
    
    if (error) throw error;
    return data;
  }

  async deleteItem(id: string): Promise<void> {
    const { error } = await supabase
      .from('items')
      .delete()
      .eq('id', id);
    
    if (error) throw error;
  }

  async getLinks(): Promise<Link[]> {
    const { data, error } = await supabase
      .from('links')
      .select('*');
    
    if (error) throw error;
    return data || [];
  }

  async createLink(sourceId: string, targetId: string): Promise<Link> {
    const { data, error } = await supabase
      .from('links')
      .insert([{ sourceId, targetId }])
      .select()
      .single();
    
    if (error) throw error;
    return data;
  }
}

export const db = new StorageService();