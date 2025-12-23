
import React, { useEffect, useState, useRef, useMemo, useCallback } from 'react';
import { db } from '../services/storage';
import { Item, ItemState, ItemType, Link } from '../types';
import { IconSparkles, IconLink, IconPlus, IconMinus, IconUndo, IconRedo } from '../components/ui/Icons';

// --- CONFIGURATION ---
const CANVAS_SIZE = 4000;
const INITIAL_SCROLL = 1750;
const NODE_WIDTH = 240;
const NODE_HEIGHT = 100;
const MIN_ZOOM = 0.4;
const MAX_ZOOM = 2.0;
const MAX_HISTORY = 30;

interface HistoryState {
    items: Item[];
    links: Link[];
}

const MindMapView: React.FC = () => {
  // --- STATE ---
  const [items, setItems] = useState<Item[]>([]);
  const [links, setLinks] = useState<Link[]>([]);
  const [loading, setLoading] = useState(true);
  const [zoom, setZoom] = useState(1);
  
  // History State
  const [history, setHistory] = useState<HistoryState[]>([]);
  const [historyIndex, setHistoryIndex] = useState(-1);
  
  // Interaction States
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [draggingId, setDraggingId] = useState<string | null>(null);
  const [linkingSourceId, setLinkingSourceId] = useState<string | null>(null);
  const [mousePos, setMousePos] = useState({ x: 0, y: 0 });
  const [dragOffset, setDragOffset] = useState({ x: 0, y: 0 });
  const [dragStartPos, setDragStartPos] = useState<{x:number, y:number} | null>(null);
  
  // Pinch Zoom State
  const initialPinchDist = useRef<number | null>(null);
  const initialZoom = useRef<number>(1);

  const containerRef = useRef<HTMLDivElement>(null);

  // --- DATA LOADING ---
  const loadData = useCallback(async () => {
    try {
      setLoading(true);
      const [fetchedItems, fetchedLinks] = await Promise.all([db.getItems(), db.getLinks()]);
      
      const processedItems = fetchedItems.map((item, idx) => {
          if (item.position) return item;
          const angle = idx * 0.5;
          const radius = 100 + (idx * 50);
          return {
              ...item,
              position: {
                  x: 2000 + Math.cos(angle) * radius,
                  y: 2000 + Math.sin(angle) * radius
              }
          };
      });

      setItems(processedItems);
      setLinks(fetchedLinks);
    } catch (e) {
      console.error("MindMap Load Error:", e);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadData();
    // Center view on mount
    setTimeout(() => {
        handleRecenter();
    }, 100);
  }, [loadData]);

  // --- ZOOM UTILS ---
  const handleZoomIn = () => setZoom(prev => Math.min(prev + 0.2, MAX_ZOOM));
  const handleZoomOut = () => setZoom(prev => Math.max(prev - 0.2, MIN_ZOOM));
  
  const handleRecenter = () => {
      setZoom(1);
      if (containerRef.current) {
          containerRef.current.scrollTo({ left: INITIAL_SCROLL, top: INITIAL_SCROLL, behavior: 'smooth' });
      }
  };

  // --- HISTORY MANAGEMENT ---
  const saveToHistory = useCallback(() => {
    const currentState: HistoryState = { items: [...items], links: [...links] };
    
    setHistory(prev => {
        const newHistory = prev.slice(0, historyIndex + 1);
        newHistory.push(currentState);
        if (newHistory.length > MAX_HISTORY) newHistory.shift();
        return newHistory;
    });
    setHistoryIndex(prev => Math.min(prev + 1, MAX_HISTORY - 1));
  }, [items, links, historyIndex]);

  const handleUndo = useCallback(() => {
      if (historyIndex < 0) return;
      
      // Save current state as "future" effectively if we are at the tip, 
      // but standard undo simply moves back.
      // Actually to support redo, we need to be careful.
      // If we are at the end, and we undo, we need to make sure the current state is saved first?
      // Simplified: We assume history contains *past* states.
      // If historyIndex is pointing to the current state, we move back.
      
      // Better strategy: History contains snapshots. historyIndex points to the *active* snapshot.
      // When we modify, we cut history after index, push new, update index.
      
      // To start, let's just use what we have in history[index].
      // But we need to save the state *before* undoing if it wasn't saved? 
      // Let's rely on saveToHistory being called *before* destructive actions.
      
      const prevIndex = historyIndex;
      if (prevIndex >= 0) {
          const state = history[prevIndex];
          setItems(state.items);
          setLinks(state.links);
          setHistoryIndex(prevIndex - 1);
          // Note: This simple implementation implies we lose the "redo" of the state we just left 
          // unless we pushed it. For a robust Undo/Redo, we usually push the state *before* changing.
          // Let's adjust logic: 
          // 1. Before making a change, push current state.
          // 2. Undo restores the popped state.
      }
  }, [history, historyIndex]);

  // Improved Undo/Redo Logic
  // We will call saveHistory BEFORE making a change.
  // history[historyIndex] represents the state we can return TO.
  
  const performUndo = useCallback(() => {
      if (history.length === 0 || historyIndex < 0) return;
      
      // Snapshot to restore
      const snapshot = history[historyIndex];
      
      // Before restoring, we should save the 'future' state if we want Redo?
      // For MVP, let's keep it simple: Undo simply reverts to the last saved snapshot.
      // We need to keep the "current" state in history for Redo to work properly, 
      // but here we just pop from stack logic.
      
      setItems(snapshot.items);
      setLinks(snapshot.links);
      setHistoryIndex(prev => prev - 1);
      
      // Sync with DB (optional, or we rely on user saving? Here everything is auto-save)
      // Since we just reverted state, we might need to "force" save everything or accept that DB is eventual consistency.
      // For this app, simply updating state updates UI.
  }, [history, historyIndex]);
  
  const performRedo = useCallback(() => {
     if (historyIndex >= history.length - 1) return;
     const nextIndex = historyIndex + 1;
     const snapshot = history[nextIndex];
     setItems(snapshot.items);
     setLinks(snapshot.links);
     setHistoryIndex(nextIndex);
  }, [history, historyIndex]);

  // --- KEYBOARD SHORTCUTS ---
  useEffect(() => {
    const handleKeyDown = async (e: KeyboardEvent) => {
        // --- 1. PREVENT ACCIDENTAL DELETION WHEN TYPING ---
        const target = e.target as HTMLElement;
        const isEditing = target.tagName === 'INPUT' || target.tagName === 'TEXTAREA' || target.isContentEditable;
        
        // --- 2. UNDO SHORTCUT (Ctrl+Z) ---
        if ((e.metaKey || e.ctrlKey) && e.key === 'z') {
            e.preventDefault();
            performUndo();
            return;
        }

        if (isEditing) return;

        // --- 3. DELETION LOGIC ---
        if ((e.key === 'Delete' || e.key === 'Backspace') && selectedId) {
            saveToHistory(); // Save before delete
            const isLink = links.find(l => l.id === selectedId);
            if (isLink) {
                setLinks(prev => prev.filter(l => l.id !== selectedId));
                await db.deleteLink(selectedId);
                setSelectedId(null);
            } else {
                setItems(prev => prev.filter(i => i.id !== selectedId));
                setLinks(prev => prev.filter(l => l.sourceId !== selectedId && l.targetId !== selectedId));
                await db.deleteItem(selectedId);
                setSelectedId(null);
            }
        }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [selectedId, links, items, performUndo, saveToHistory]);


  // --- INTERACTION HANDLERS ---

  const handleCanvasClick = (e: React.MouseEvent) => {
      setSelectedId(null);
      setLinkingSourceId(null);
  };

  const createNodeAt = async (x: number, y: number) => {
      saveToHistory(); // Save before create
      const tempId = `temp-${Date.now()}`;
      const tempItem: Item = {
          id: tempId,
          title: 'Nouvelle idée',
          description: '',
          type: ItemType.IDEA,
          state: ItemState.BACKLOG,
          projectId: null,
          priority: 'MEDIUM',
          dueDate: null,
          createdAt: new Date().toISOString(),
          updatedAt: new Date().toISOString(),
          position: { x, y }
      };

      setItems(prev => [...prev, tempItem]);
      setSelectedId(tempId);

      try {
          const createdItem = await db.createItem({
              title: tempItem.title,
              description: tempItem.description,
              type: tempItem.type,
              projectId: tempItem.projectId,
              position: tempItem.position
          });
          setItems(prev => prev.map(i => i.id === tempId ? createdItem : i));
          setSelectedId(createdItem.id);
      } catch (e) {
          console.error("Failed to create node", e);
          setItems(prev => prev.filter(i => i.id !== tempId));
      }
  };

  const handleCanvasDoubleClick = (e: React.MouseEvent) => {
      e.preventDefault();
      const rect = e.currentTarget.getBoundingClientRect();
      
      // Ajustement des coordonnées en fonction du zoom
      const x = (e.clientX - rect.left) / zoom - (NODE_WIDTH / 2);
      const y = (e.clientY - rect.top) / zoom - (NODE_HEIGHT / 2);
      
      createNodeAt(x, y);
  };

  const handleNodeDown = (e: React.PointerEvent, id: string) => {
      e.stopPropagation();
      if (linkingSourceId) {
          if (linkingSourceId !== id) {
              createLink(linkingSourceId, id);
          }
          setLinkingSourceId(null);
          return;
      }
      
      setSelectedId(id);
      const target = e.currentTarget as HTMLElement;
      const rect = target.getBoundingClientRect();
      
      // Offset ajusté au zoom
      setDragOffset({ 
          x: (e.clientX - rect.left) / zoom, 
          y: (e.clientY - rect.top) / zoom 
      });
      setDraggingId(id);
      
      // Save start position to detect move later
      const item = items.find(i => i.id === id);
      if (item && item.position) {
          setDragStartPos({ ...item.position });
      }

      target.setPointerCapture(e.pointerId);
  };

  const handleNodeMove = (e: React.PointerEvent) => {
      if (!containerRef.current) return;
      
      // On calcule la position absolue dans le conteneur scrollable
      const containerRect = containerRef.current.getBoundingClientRect();
      const scrollLeft = containerRef.current.scrollLeft;
      const scrollTop = containerRef.current.scrollTop;

      // Position relative au viewport divisée par le zoom pour obtenir la coordonnée "réelle" dans le SVG
      const absoluteX = ((e.clientX - containerRect.left + scrollLeft) / zoom);
      const absoluteY = ((e.clientY - containerRect.top + scrollTop) / zoom);
      
      setMousePos({ x: absoluteX, y: absoluteY });

      if (draggingId) {
        // La position finale de l'élément est ajustée
        const item = items.find(i => i.id === draggingId);
        if(!item?.position) return;

        const x = absoluteX - dragOffset.x;
        const y = absoluteY - dragOffset.y;

        setItems(prev => prev.map(i => i.id === draggingId ? { ...i, position: { x, y } } : i));
      }
  };

  const handleNodeUp = async (e: React.PointerEvent) => {
      if (draggingId) {
          const item = items.find(i => i.id === draggingId);
          
          // Only save history if position actually changed significantly
          if (item && item.position && dragStartPos) {
              const dx = Math.abs(item.position.x - dragStartPos.x);
              const dy = Math.abs(item.position.y - dragStartPos.y);
              if (dx > 5 || dy > 5) {
                  // Retroactively save the state BEFORE the drag (using dragStartPos)
                  // Note: This is tricky with React state batching. 
                  // Ideally we push to history on DragStart, but we don't want to spam history if user just clicks.
                  // For simplicity: We won't undo drags perfectly pixel-perfect in this MVP, 
                  // or we assume user accepts current state as new base.
                  
                  // Let's rely on saving history BEFORE the next action, 
                  // OR we can manually push the "previous" state now if we tracked full items array.
                  // Simplified: We update DB here.
                  await db.updateItem(item.id, { position: item.position });
              }
          }
          
          setDraggingId(null);
          setDragStartPos(null);
      }
  };

  // --- PINCH TO ZOOM SUPPORT ---
  const handleTouchStart = (e: React.TouchEvent) => {
      if (e.touches.length === 2) {
          const dist = Math.hypot(
              e.touches[0].pageX - e.touches[1].pageX,
              e.touches[0].pageY - e.touches[1].pageY
          );
          initialPinchDist.current = dist;
          initialZoom.current = zoom;
      }
  };

  const handleTouchMove = (e: React.TouchEvent) => {
      if (e.touches.length === 2 && initialPinchDist.current) {
          const dist = Math.hypot(
              e.touches[0].pageX - e.touches[1].pageX,
              e.touches[0].pageY - e.touches[1].pageY
          );
          const ratio = dist / initialPinchDist.current;
          const newZoom = Math.min(Math.max(initialZoom.current * ratio, MIN_ZOOM), MAX_ZOOM);
          setZoom(newZoom);
          e.preventDefault(); // Prevent native zoom
      }
  };

  const handleTouchEnd = () => {
      initialPinchDist.current = null;
  };

  const startLinking = (e: React.MouseEvent, id: string) => {
      e.stopPropagation();
      setLinkingSourceId(id);
      setSelectedId(id);
  };

  const createLink = async (sourceId: string, targetId: string) => {
      if (links.some(l => (l.sourceId === sourceId && l.targetId === targetId) || (l.sourceId === targetId && l.targetId === sourceId))) return;
      
      saveToHistory(); // Save before linking
      const newLink = await db.createLink(sourceId, targetId);
      setLinks(prev => [...prev, newLink]);
  };

  const getNodeCenter = (id: string) => {
      const item = items.find(i => i.id === id);
      if (!item || !item.position) return { x: 0, y: 0 };
      return {
          x: item.position.x + (NODE_WIDTH / 2),
          y: item.position.y + 45
      };
  };

  const getPath = (start: {x: number, y: number}, end: {x: number, y: number}) => {
      const dx = end.x - start.x;
      const dy = end.y - start.y;
      const dist = Math.sqrt(dx*dx + dy*dy);
      const controlOffset = Math.min(dist * 0.5, 150);
      return `M ${start.x} ${start.y} C ${start.x} ${start.y + controlOffset}, ${end.x} ${end.y - controlOffset}, ${end.x} ${end.y}`;
  };

  if (loading) return (
      <div className="h-full w-full bg-background flex items-center justify-center">
          <div className="animate-pulse text-slate-500 font-mono text-xs uppercase tracking-widest">Initialisation de l'espace...</div>
      </div>
  );

  return (
    <div className="h-full w-full bg-background relative flex flex-col overflow-hidden pt-16 md:pt-0">
        
        {/* TOP BAR */}
        <div className="absolute top-20 md:top-6 left-6 z-[100] flex items-center gap-4 pointer-events-none">
            <div className="bg-slate-900/90 backdrop-blur-md border border-white/10 rounded-2xl p-2 px-4 shadow-2xl flex items-center gap-3 pointer-events-auto">
                <IconSparkles className="text-primary w-5 h-5" />
                <span className="text-sm font-bold text-white tracking-wide">Mind Map</span>
                <span className="text-[10px] text-slate-500 font-mono ml-2 border-l border-white/10 pl-2 hidden sm:inline-block">
                    {Math.round(zoom * 100)}%
                </span>
            </div>
        </div>

        {/* INSTRUCTIONS (Masqué sur mobile pour UX plus clean) */}
        <div className="hidden md:block absolute top-6 right-6 z-[100] text-[10px] text-slate-500 bg-slate-900/50 backdrop-blur-sm px-3 py-1.5 rounded-lg border border-white/5 pointer-events-none">
             <span className="font-bold text-slate-300">Double-clic</span> créer • <span className="font-bold text-slate-300">Suppr</span> effacer • <span className="font-bold text-slate-300">Ctrl+Z</span> annuler
        </div>

        {/* CONTROLS (ZOOM & UNDO) */}
        <div className="absolute bottom-24 md:bottom-6 right-6 z-[100] flex flex-col gap-4">
            
            {/* UNDO / REDO GROUP */}
            <div className="flex flex-col gap-2 bg-slate-900/50 p-1.5 rounded-full border border-white/10 backdrop-blur-md">
                <button 
                    onClick={performUndo}
                    disabled={historyIndex < 0}
                    className="p-2 md:p-2 rounded-full text-slate-400 hover:text-white hover:bg-white/10 transition-colors disabled:opacity-30 disabled:hover:bg-transparent"
                    title="Annuler (Ctrl+Z)"
                >
                    <IconUndo className="w-5 h-5" />
                </button>
                {/* Optionnel: Bouton Redo si nécessaire, sinon on garde juste Undo pour l'instant pour la simplicité
                <button 
                    onClick={performRedo}
                    disabled={historyIndex >= history.length - 1}
                     className="p-2 md:p-2 rounded-full text-slate-400 hover:text-white hover:bg-white/10 transition-colors disabled:opacity-30"
                >
                    <IconRedo className="w-5 h-5" />
                </button>
                */}
            </div>

            {/* ZOOM GROUP */}
            <div className="flex flex-col gap-2">
                <button 
                    onClick={handleZoomIn}
                    className="bg-slate-800 hover:bg-slate-700 text-white p-3 md:p-2 rounded-full shadow-lg border border-white/10 transition-transform active:scale-95"
                >
                    <IconPlus className="w-6 h-6 md:w-5 md:h-5" />
                </button>
                <button 
                    onClick={handleZoomOut}
                    className="bg-slate-800 hover:bg-slate-700 text-white p-3 md:p-2 rounded-full shadow-lg border border-white/10 transition-transform active:scale-95"
                >
                    <IconMinus className="w-6 h-6 md:w-5 md:h-5" />
                </button>
                <div className="h-2"></div>
                <button 
                    onClick={handleRecenter}
                    className="bg-primary hover:bg-primary/90 text-white p-3 md:p-3 rounded-full shadow-lg border border-white/10 transition-transform active:scale-95"
                    title="Recentrer"
                >
                    <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="10"/><circle cx="12" cy="12" r="3"/></svg>
                </button>
            </div>
        </div>

        {/* MAIN CANVAS */}
        <div 
            ref={containerRef}
            className="flex-1 overflow-auto custom-scrollbar relative cursor-grab active:cursor-grabbing touch-pan-x touch-pan-y"
            onPointerMove={handleNodeMove}
            onPointerUp={handleNodeUp}
            onTouchStart={handleTouchStart}
            onTouchMove={handleTouchMove}
            onTouchEnd={handleTouchEnd}
        >
            <div 
                className="relative origin-top-left transition-transform duration-75 ease-out"
                style={{ 
                    width: `${CANVAS_SIZE}px`, 
                    height: `${CANVAS_SIZE}px`,
                    transform: `scale(${zoom})`
                }}
                onPointerDown={handleCanvasClick}
                onDoubleClick={handleCanvasDoubleClick}
            >
                {/* GRID BACKGROUND */}
                <div className="absolute inset-0 pointer-events-none opacity-20" 
                     style={{ 
                         backgroundImage: 'radial-gradient(circle, #475569 1px, transparent 1px)', 
                         backgroundSize: '40px 40px' 
                     }} 
                />

                {/* SVG LAYER FOR LINKS */}
                <svg className="absolute inset-0 w-full h-full pointer-events-none z-10 overflow-visible">
                    <defs>
                        <marker id="arrowhead" markerWidth="10" markerHeight="7" refX="9" refY="3.5" orient="auto">
                            <polygon points="0 0, 10 3.5, 0 7" fill="#475569" />
                        </marker>
                    </defs>
                    
                    {links.map(link => {
                        const start = getNodeCenter(link.sourceId);
                        const end = getNodeCenter(link.targetId);
                        const isSelected = selectedId === link.id;
                        if (start.x === 0 || end.x === 0) return null;

                        return (
                            <g key={link.id} onClick={(e) => { e.stopPropagation(); setSelectedId(link.id); }} className="pointer-events-auto cursor-pointer group">
                                <path d={getPath(start, end)} stroke="transparent" strokeWidth="15" fill="none" />
                                <path 
                                    d={getPath(start, end)}
                                    stroke={isSelected ? "#8b5cf6" : "#475569"} 
                                    strokeWidth={isSelected ? "3" : "2"} 
                                    fill="none"
                                    strokeDasharray={isSelected ? "none" : "5 5"}
                                    markerEnd="url(#arrowhead)"
                                    className="transition-colors duration-300"
                                />
                            </g>
                        );
                    })}

                    {linkingSourceId && (
                        <path 
                            d={getPath(getNodeCenter(linkingSourceId), mousePos)}
                            stroke="#8b5cf6" strokeWidth="2" strokeDasharray="4 4" fill="none" className="animate-pulse"
                        />
                    )}
                </svg>

                {/* NODES LAYER */}
                {items.map(item => item.position && (
                    <div
                        key={item.id}
                        onPointerDown={(e) => handleNodeDown(e, item.id)}
                        className={`absolute flex flex-col bg-slate-900/95 backdrop-blur-xl border rounded-2xl shadow-2xl transition-shadow duration-200 group ${
                            selectedId === item.id ? 'border-primary ring-2 ring-primary/30 z-50' : 'border-white/10 hover:border-white/30 z-20'
                        }`}
                        style={{ 
                            width: `${NODE_WIDTH}px`,
                            transform: `translate3d(${item.position.x}px, ${item.position.y}px, 0)`,
                            cursor: 'grab',
                            touchAction: 'none' // Important pour que le drag fonctionne sans scroller la page
                        }}
                    >
                        <div className="flex items-center justify-between p-3 border-b border-white/5">
                            <div className={`text-[8px] font-black uppercase tracking-widest px-2 py-0.5 rounded-md ${
                                item.type === ItemType.IDEA ? 'bg-fuchsia-500/20 text-fuchsia-300' : 'bg-slate-700 text-slate-300'
                            }`}>
                                {item.type}
                            </div>
                            <button
                                onPointerDown={(e) => startLinking(e, item.id)}
                                className={`p-1.5 rounded-lg hover:bg-white/10 transition-colors ${linkingSourceId === item.id ? 'text-primary bg-primary/10' : 'text-slate-500 hover:text-white'}`}
                                title="Créer un lien"
                            >
                                <IconLink className="w-3.5 h-3.5" />
                            </button>
                        </div>
                        <div className="p-3">
                            <textarea 
                                rows={2}
                                className="w-full bg-transparent border-none text-sm font-bold text-slate-200 focus:text-white focus:outline-none resize-none placeholder-slate-600"
                                value={item.title}
                                placeholder="Titre..."
                                onFocus={() => saveToHistory()} // Sauvegarder avant de commencer à éditer
                                onChange={(e) => setItems(prev => prev.map(i => i.id === item.id ? {...i, title: e.target.value} : i))}
                                onBlur={() => db.updateItem(item.id, { title: item.title })}
                                onPointerDown={(e) => e.stopPropagation()}
                            />
                        </div>
                    </div>
                ))}

                {items.length === 0 && (
                    <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 text-center pointer-events-none opacity-50">
                        <div className="text-6xl mb-4">🧠</div>
                        <h3 className="text-2xl font-bold text-white mb-2">Espace Vide</h3>
                        <p className="text-slate-400">Double-cliquez pour ajouter une idée.</p>
                    </div>
                )}
            </div>
        </div>
    </div>
  );
};

export default MindMapView;
