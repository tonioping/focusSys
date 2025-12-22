import { Item, Project, Link, ItemState } from '../types.ts';
import { supabase } from './supabaseClient.ts';

class StorageService {
  async getProjects(): Promise<Project[]> {
    const { data, error } = await supabase
      .from('projects')
      .select('*')
      .order('createdAt', { ascending: false });
    
    if (error) {
      console.error("Supabase Get Projects Error:", error);
      throw error;
    }
    return data || [];
  }

  async createProject(project: Omit<Project, 'id' | 'createdAt'>): Promise<Project> {
    console.log("Creating project with payload:", project);
    const { data, error } = await supabase
      .from('projects')
      .insert([project])
      .select()
      .single();
    
    if (error) {
        console.error("Supabase Create Project Error:", error);
        throw new Error(`Erreur DB: ${error.message}`);
    }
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
    
    if (error) {
        console.error("Error fetching inbox:", error);
        throw error;
    }
    return data || [];
  }

  async createItem(item: Omit<Item, 'id' | 'createdAt' | 'updatedAt' | 'state'>): Promise<Item> {
    // Construction explicite du payload pour éviter d'envoyer des champs undefined qui bloquent Supabase
    // Supabase préfère NULL à undefined
    const payload = {
        title: item.title,
        description: item.description || '',
        type: item.type,
        state: ItemState.BACKLOG,
        priority: item.priority || 'MEDIUM',
        projectId: item.projectId || null, 
        dueDate: item.dueDate || null,
        position: item.position || null,
        updatedAt: new Date().toISOString()
        // createdAt est géré par la DB (default now())
    };

    console.log("Sending Item Payload:", payload);

    const { data, error } = await supabase
      .from('items')
      .insert([payload])
      .select()
      .single();
    
    if (error) {
        console.error("Supabase Create Item FATAL Error:", error);
        throw new Error(`Erreur Création Tâche: ${error.message} (${error.code})`);
    }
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