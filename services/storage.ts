
import { Item, Project, Link, ItemState } from '../types.ts';
import { supabase } from './supabaseClient.ts';

class StorageService {
  async getProjects(): Promise<Project[]> {
    // Le RLS filtrera automatiquement par user_id
    const { data, error } = await supabase
      .from('projects')
      .select('*')
      .order('createdAt', { ascending: false });
    
    if (error) console.error("Error fetching projects:", error);
    return data || [];
  }

  async createProject(project: Omit<Project, 'id' | 'createdAt'>): Promise<Project> {
    const { data: { user } } = await supabase.auth.getUser();
    const payload = { ...project, user_id: user?.id };
    
    const { data, error } = await supabase
      .from('projects')
      .insert([payload])
      .select()
      .single();
    
    if (error) throw error;
    return data;
  }

  async getProject(id: string): Promise<Project | undefined> {
    const { data } = await supabase
      .from('projects')
      .select('*')
      .eq('id', id)
      .single();
    return data;
  }

  async deleteProject(id: string): Promise<void> {
    // La suppression des items est gérée par la politique RLS ou le cascade SQL
    await supabase.from('items').delete().eq('projectId', id);
    await supabase.from('projects').delete().eq('id', id);
  }

  async getItems(): Promise<Item[]> {
    const { data } = await supabase
      .from('items')
      .select('*')
      .order('updatedAt', { ascending: false });
    return data || [];
  }

  async getItemsByProject(projectId: string): Promise<Item[]> {
    const { data } = await supabase
      .from('items')
      .select('*')
      .eq('projectId', projectId);
    return data || [];
  }

  async getInboxItems(): Promise<Item[]> {
    const { data } = await supabase
      .from('items')
      .select('*')
      .is('projectId', null)
      .order('createdAt', { ascending: false });
    return data || [];
  }

  async getItemCountsByProject(): Promise<Record<string, number>> {
      const { data } = await supabase.from('items').select('projectId');
      const counts: Record<string, number> = {};
      counts['INBOX'] = 0;
      
      data?.forEach((i: any) => {
          if (i.projectId) {
              counts[i.projectId] = (counts[i.projectId] || 0) + 1;
          } else {
              counts['INBOX'] = (counts['INBOX'] || 0) + 1;
          }
      });
      return counts;
  }

  async createItem(item: any): Promise<Item> {
    const { data: { user } } = await supabase.auth.getUser();
    const payload = {
        state: ItemState.BACKLOG,
        priority: 'MEDIUM',
        ...item,
        user_id: user?.id,
        updatedAt: new Date().toISOString()
    };
    const { data, error } = await supabase.from('items').insert([payload]).select().single();
    if (error) throw error;
    return data;
  }

  async updateItem(id: string, updates: Partial<Item>): Promise<Item> {
    const { data } = await supabase.from('items').update(updates).eq('id', id).select().single();
    return data;
  }

  async deleteItem(id: string): Promise<void> {
    await supabase.from('items').delete().eq('id', id);
  }

  async getLinks(): Promise<Link[]> {
    const { data } = await supabase.from('links').select('*');
    return data || [];
  }

  async createLink(sourceId: string, targetId: string): Promise<Link> {
    const { data: { user } } = await supabase.auth.getUser();
    const { data, error } = await supabase
      .from('links')
      .insert([{ sourceId, targetId, user_id: user?.id }])
      .select()
      .single();
    if (error) throw error;
    return data;
  }

  async deleteLink(id: string): Promise<void> {
    await supabase.from('links').delete().eq('id', id);
  }
}

export const db = new StorageService();
