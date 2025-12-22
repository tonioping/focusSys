import { db_fs, auth } from './firebaseClient.ts';
import { 
  collection, 
  addDoc, 
  updateDoc, 
  deleteDoc, 
  doc, 
  query, 
  where, 
  getDocs, 
  getDoc,
  orderBy,
  limit,
  Timestamp,
  and,
  or
} from 'firebase/firestore';
import { Item, ItemState, Project, Link, ItemType } from '../types.ts';

class StorageService {
  private get db() {
    if (!db_fs) throw new Error("Firebase non configuré.");
    return db_fs;
  }

  private get userId() {
    const user = auth?.currentUser;
    if (!user) throw new Error("Utilisateur non connecté");
    return user.uid;
  }

  async getProjects(): Promise<Project[]> {
    const q = query(
      collection(this.db, 'projects'), 
      where('user_id', '==', this.userId),
      orderBy('createdAt', 'desc')
    );
    const snap = await getDocs(q);
    return snap.docs.map(d => ({ id: d.id, ...d.data() } as Project));
  }

  async getProject(id: string): Promise<Project | undefined> {
    const d = await getDoc(doc(this.db, 'projects', id));
    if (!d.exists()) return undefined;
    return { id: d.id, ...d.data() } as Project;
  }

  async createProject(project: Omit<Project, 'id' | 'createdAt'>): Promise<Project> {
    const data = {
      ...project,
      user_id: this.userId,
      createdAt: Date.now()
    };
    const ref = await addDoc(collection(this.db, 'projects'), data);
    return { id: ref.id, ...data } as Project;
  }

  async getItems(): Promise<Item[]> {
    const q = query(
      collection(this.db, 'items'),
      where('user_id', '==', this.userId),
      orderBy('updatedAt', 'desc')
    );
    const snap = await getDocs(q);
    return snap.docs.map(d => ({ id: d.id, ...d.data() } as Item));
  }

  async getItemsByProject(projectId: string): Promise<Item[]> {
    const q = query(
      collection(this.db, 'items'),
      where('projectId', '==', projectId)
    );
    const snap = await getDocs(q);
    return snap.docs.map(d => ({ id: d.id, ...d.data() } as Item));
  }

  async getInboxItems(): Promise<Item[]> {
    // Firestore queries are more restrictive with or/and logic.
    // For simplicity in MVP, we fetch and filter in memory if necessary, 
    // or use multiple simple queries.
    const itemsRef = collection(this.db, 'items');
    
    // Query 1: projectId is null
    const q1 = query(itemsRef, where('user_id', '==', this.userId), where('projectId', '==', null));
    const snap1 = await getDocs(q1);
    
    // Query 2: IDEA + BACKLOG
    const q2 = query(
      itemsRef, 
      where('user_id', '==', this.userId),
      where('type', '==', ItemType.IDEA),
      where('state', '==', ItemState.BACKLOG)
    );
    const snap2 = await getDocs(q2);
    
    const combined = [...snap1.docs, ...snap2.docs].map(d => ({ id: d.id, ...d.data() } as Item));
    // Remove duplicates by ID
    return Array.from(new Map(combined.map(item => [item.id, item])).values());
  }

  async getInProgressCount(): Promise<number> {
    const q = query(
      collection(this.db, 'items'),
      where('user_id', '==', this.userId),
      where('state', '==', ItemState.IN_PROGRESS)
    );
    const snap = await getDocs(q);
    return snap.size;
  }

  async createItem(item: Omit<Item, 'id' | 'createdAt' | 'updatedAt' | 'state'>): Promise<Item> {
    const data = {
      ...item,
      user_id: this.userId,
      state: ItemState.BACKLOG,
      createdAt: Date.now(),
      updatedAt: Date.now()
    };
    const ref = await addDoc(collection(this.db, 'items'), data);
    return { id: ref.id, ...data } as Item;
  }

  async updateItem(id: string, updates: Partial<Item>): Promise<Item> {
    if (updates.state === ItemState.IN_PROGRESS) {
      const count = await this.getInProgressCount();
      if (count >= 3) throw new Error('LIMITE DE FOCUS ATTEINTE (MAX 3)');
    }
    const itemRef = doc(this.db, 'items', id);
    const cleanUpdates = { ...updates, updatedAt: Date.now() };
    await updateDoc(itemRef, cleanUpdates);
    const updated = await getDoc(itemRef);
    return { id: updated.id, ...updated.data() } as Item;
  }

  async deleteItem(id: string): Promise<void> {
    await deleteDoc(doc(this.db, 'items', id));
  }

  async getLinks(): Promise<Link[]> {
    const q = query(collection(this.db, 'links'), where('user_id', '==', this.userId));
    const snap = await getDocs(q);
    return snap.docs.map(d => ({ id: d.id, ...d.data() } as Link));
  }

  async createLink(sourceId: string, targetId: string): Promise<Link> {
    const data = { sourceId, targetId, user_id: this.userId };
    const ref = await addDoc(collection(this.db, 'links'), data);
    return { id: ref.id, ...data } as Link;
  }

  async deleteLink(id: string): Promise<void> {
    await deleteDoc(doc(this.db, 'links', id));
  }
}

export const db = new StorageService();
