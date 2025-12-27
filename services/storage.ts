
import { Item, Project, Link, ItemState } from '../types.ts';
import { supabase, clearAllAuth } from './supabaseClient.ts';

class StorageService {
  private async getUserId() {
    try {
        const { data: { user }, error } = await supabase.auth.getUser();
        if (error) {
            // Si c'est juste "pas de session", on retourne null calmement
            if (error.message?.includes('Auth session missing') || error.name === 'AuthSessionMissingError') {
                return null;
            }

            // Si l'erreur est liée au session_id corrompu, on nuke l'auth
            if (error.message?.includes('session_id') || error.status === 403) {
                console.error("StorageService: Critical Session Mismatch. Nuking auth.");
                await clearAllAuth();
                window.location.reload();
            }
            return null;
        }
        return user?.id || null;
    } catch (e: any) {
        // Capture finale générique, on évite de crasher pour une session manquante
        if (e.message?.includes('Auth session missing')) return null;
        return null;
    }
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
