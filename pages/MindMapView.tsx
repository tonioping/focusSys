
import React, { useEffect, useState, useRef, useMemo, useCallback } from 'react';
import { db } from '../services/storage';
import { Item, ItemState, ItemType, Link, Project } from '../types';
import { IconSparkles, IconLink, IconPlus, IconMinus, IconUndo, IconRedo, IconMap, IconLayout, IconLightbulb, IconCheckCircle, IconTarget } from '../components/ui/Icons';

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

interface MapContext {
    id: string; // 'INBOX' ou projectId
    name: string;
    type: 'INBOX' | 'PROJECT';
}

const MindMapView: React.FC = () => {
  // --- GLOBAL NAVIGATION STATE ---
  const [activeMap, setActiveMap] = useState<MapContext | null>(null);
  const [projects, setProjects] = useState<Project[]>([]);
  const [itemCounts, setItemCounts] = useState<Record<string, number>>({});
  const [loadingGallery, setLoadingGallery] = useState(true);

  // --- CANVAS STATE ---
  const [items, setItems] = useState<Item[]>([]);
  const [links, setLinks] = useState<Link[]>([]);
  const [loadingCanvas, setLoadingCanvas] = useState(false);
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

  // --- GALLERY LOADING ---
  useEffect(() => {
      const loadGallery = async () => {
          setLoadingGallery(true);
          const [projs, counts] = await Promise.all([
              db.getProjects(),
              db.getItemCountsByProject()
          ]);
          setProjects(projs);
          setItemCounts(counts);
          setLoadingGallery(false);
      };
      loadGallery();
  }, [activeMap]); // Reload gallery when exiting a map to update counts

  // --- CANVAS DATA LOADING ---
  const loadCanvasData = useCallback(async () => {
    if (!activeMap) return;

    try {
      setLoadingCanvas(true);
      // Reset State
      setHistory([]);
      setHistoryIndex(-1);
      setZoom(1);

      // Fetch Items based on context
      let fetchedItems: Item[] = [];
      if (activeMap.type === 'INBOX') {
          fetchedItems = await db.getInboxItems();
      } else {
          fetchedItems = await db.getItemsByProject(activeMap.id);
      }

      // Fetch ALL links (we will filter visually, simpler for MVP than complex queries)
      // Optimisation: We only keep links where BOTH source and target exist in the current item set
      const allLinks = await db.getLinks();
      
      const processedItems = fetchedItems.map((item, idx) => {
          if (item.position) return item;
          // Auto-layout for items without position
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

      const itemIds = new Set(processedItems.map(i => i.id));
      const relevantLinks = allLinks.filter(l => itemIds.has(l.sourceId) && itemIds.has(l.targetId));

      setItems(processedItems);
      setLinks(relevantLinks);
      
      // Initial History Snapshot
      setHistory([{ items: processedItems, links: relevantLinks }]);
      setHistoryIndex(0);

    } catch (e) {
      console.error("MindMap Load Error:", e);
    } finally {
      setLoadingCanvas(false);
    }
  }, [activeMap]);

  useEffect(() => {
    if (activeMap) {
        loadCanvasData();
        // Center view a bit after load
        setTimeout(() => handleRecenter(), 100);
    }
  }, [activeMap, loadCanvasData]);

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

  const performUndo = useCallback(() => {
      if (history.length === 0 || historyIndex <= 0) return; // Cannot undo initial state
      
      const prevIndex = historyIndex - 1;
      const snapshot = history[prevIndex];
      
      setItems(snapshot.items);
      setLinks(snapshot.links);
      setHistoryIndex(prevIndex);
  }, [history, historyIndex]);

  // --- KEYBOARD SHORTCUTS ---
  useEffect(() => {
    if (!activeMap) return; // Only in canvas mode

    const handleKeyDown = async (e: KeyboardEvent) => {
        const target = e.target as HTMLElement;
        const isEditing = target.tagName === 'INPUT' || target.tagName === 'TEXTAREA' || target.isContentEditable;
        
        if ((e.metaKey || e.ctrlKey) && e.key === 'z') {
            e.preventDefault();
            performUndo();
            return;
        }

        if (isEditing) return;

        if ((e.key === 'Delete' || e.key === 'Backspace') && selectedId) {
            saveToHistory();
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
  }, [activeMap, selectedId, links, items, performUndo, saveToHistory]);


  // --- CANVAS INTERACTION HANDLERS ---

  const handleCanvasClick = (e: React.MouseEvent) => {
      setSelectedId(null);
      setLinkingSourceId(null);
  };

  const createNodeAt = async (x: number, y: number) => {
      if (!activeMap) return;
      saveToHistory();
      
      const tempId = `temp-${Date.now()}`;
      const tempItem: Item = {
          id: tempId,
          title: 'Nouvelle idée',
          description: '',
          // NOUVEAU: On crée un type MINDMAP_NODE par défaut pour ne pas polluer les listes de tâches
          type: ItemType.MINDMAP_NODE,
          state: ItemState.BACKLOG,
          projectId: activeMap.type === 'PROJECT' ? activeMap.id : null,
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

  const handleConvertToTask = async (id: string) => {
      saveToHistory();
      // Optimistic Update
      setItems(prev => prev.map(i => i.id === id ? { ...i, type: ItemType.TASK } : i));
      // DB Update
      await db.updateItem(id, { type: ItemType.TASK });
  };

  const handleCanvasDoubleClick = (e: React.MouseEvent) => {
      e.preventDefault();
      const rect = e.currentTarget.getBoundingClientRect();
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
      
      setDragOffset({ 
          x: (e.clientX - rect.left) / zoom, 
          y: (e.clientY - rect.top) / zoom 
      });
      setDraggingId(id);
      
      const item = items.find(i => i.id === id);
      if (item && item.position) {
          setDragStartPos({ ...item.position });
      }

      target.setPointerCapture(e.pointerId);
  };

  const handleNodeMove = (e: React.PointerEvent) => {
      if (!containerRef.current) return;
      
      const containerRect = containerRef.current.getBoundingClientRect();
      const scrollLeft = containerRef.current.scrollLeft;
      const scrollTop = containerRef.current.scrollTop;

      const absoluteX = ((e.clientX - containerRect.left + scrollLeft) / zoom);
      const absoluteY = ((e.clientY - containerRect.top + scrollTop) / zoom);
      
      setMousePos({ x: absoluteX, y: absoluteY });

      if (draggingId) {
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
          if (item && item.position && dragStartPos) {
              const dx = Math.abs(item.position.x - dragStartPos.x);
              const dy = Math.abs(item.position.y - dragStartPos.y);
              if (dx > 5 || dy > 5) {
                  await db.updateItem(item.id, { position: item.position });
              }
          }
          setDraggingId(null);
          setDragStartPos(null);
      }
  };

  // --- LINKING ---
  const startLinking = (e: React.MouseEvent, id: string) => {
      e.stopPropagation();
      setLinkingSourceId(id);
      setSelectedId(id);
  };

  const createLink = async (sourceId: string, targetId: string) => {
      if (links.some(l => (l.sourceId === sourceId && l.targetId === targetId) || (l.sourceId === targetId && l.targetId === sourceId))) return;
      saveToHistory();
      const newLink = await db.createLink(sourceId, targetId);
      setLinks(prev => [...prev, newLink]);
  };

  // --- DRAWING UTILS ---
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

  // --- STYLES UTILS ---
  const getNodeStyle = (type: ItemType) => {
      if (type === ItemType.MINDMAP_NODE) return 'bg-slate-800 border-slate-600 text-slate-400';
      if (type === ItemType.IDEA) return 'bg-fuchsia-500/10 border-fuchsia-500/30 text-fuchsia-300';
      return 'bg-slate-900 border-blue-500/30 text-blue-300'; // TASK etc.
  };

  const getNodeBadge = (type: ItemType) => {
      if (type === ItemType.MINDMAP_NODE) return 'bg-slate-700 text-slate-400';
      if (type === ItemType.IDEA) return 'bg-fuchsia-500/20 text-fuchsia-300';
      return 'bg-blue-500/20 text-blue-300';
  };


  // ==========================================
  // RENDER: GALLERY MODE (Select a Map)
  // ==========================================
  if (!activeMap) {
      if (loadingGallery) return <div className="h-full flex items-center justify-center text-slate-500 text-xs tracking-widest uppercase animate-pulse">Chargement des cartes...</div>;

      return (
          <div className="h-full w-full p-8 animate-fade-in overflow-y-auto">
              <header className="mb-10 text-center">
                  <div className="w-16 h-16 bg-gradient-to-br from-indigo-500 to-purple-600 rounded-2xl mx-auto flex items-center justify-center shadow-lg shadow-purple-500/20 mb-4">
                      <IconMap className="w-8 h-8 text-white" />
                  </div>
                  <h2 className="text-3xl font-bold text-white mb-2">Galerie Mind Map</h2>
                  <p className="text-slate-400">Sélectionnez un espace pour visualiser vos idées.</p>
              </header>

              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 max-w-5xl mx-auto">
                  
                  {/* INBOX MAP CARD */}
                  <div 
                      onClick={() => setActiveMap({ id: 'INBOX', name: 'Zone de Réflexion (Inbox)', type: 'INBOX' })}
                      className="group relative bg-slate-900/50 border border-white/10 rounded-2xl p-6 cursor-pointer hover:border-fuchsia-500/50 hover:bg-slate-800/50 transition-all duration-300 hover:-translate-y-1"
                  >
                      <div className="absolute top-0 right-0 p-4 opacity-50 group-hover:opacity-100 transition-opacity">
                          <IconLightbulb className="w-6 h-6 text-fuchsia-400" />
                      </div>
                      <h3 className="text-xl font-bold text-white mb-2">Inbox & Idées</h3>
                      <p className="text-sm text-slate-400 mb-6">Votre espace global pour les idées non classées.</p>
                      <div className="flex items-center gap-2 text-xs font-mono text-fuchsia-300 bg-fuchsia-900/20 px-3 py-1.5 rounded-lg w-fit">
                          <span>{itemCounts['INBOX'] || 0} éléments</span>
                      </div>
                  </div>

                  {/* PROJECT MAP CARDS */}
                  {projects.map(project => (
                       <div 
                          key={project.id}
                          onClick={() => setActiveMap({ id: project.id, name: project.name, type: 'PROJECT' })}
                          className="group relative bg-slate-900/50 border border-white/10 rounded-2xl p-6 cursor-pointer hover:border-primary/50 hover:bg-slate-800/50 transition-all duration-300 hover:-translate-y-1"
                      >
                          <div className="absolute top-0 right-0 p-4 opacity-50 group-hover:opacity-100 transition-opacity">
                              <IconLayout className="w-6 h-6 text-primary" />
                          </div>
                          <h3 className="text-xl font-bold text-white mb-2 truncate pr-6">{project.name}</h3>
                          <p className="text-sm text-slate-400 mb-6 line-clamp-2 h-10">{project.objective}</p>
                          <div className="flex items-center gap-2 text-xs font-mono text-primary bg-primary/10 px-3 py-1.5 rounded-lg w-fit">
                              <span>{itemCounts[project.id] || 0} éléments</span>
                          </div>
                      </div>
                  ))}
              </div>
          </div>
      );
  }

  // ==========================================
  // RENDER: CANVAS MODE (Edit a Map)
  // ==========================================
  if (loadingCanvas) return (
      <div className="h-full w-full bg-background flex items-center justify-center">
          <div className="animate-pulse text-slate-500 font-mono text-xs uppercase tracking-widest">Chargement de la carte...</div>
      </div>
  );

  return (
    <div className="h-full w-full bg-background relative flex flex-col overflow-hidden pt-16 md:pt-0 animate-fade-in">
        
        {/* TOP BAR */}
        <div className="absolute top-20 md:top-6 left-6 z-[100] flex items-center gap-4 pointer-events-none">
            {/* BACK BUTTON */}
            <button 
                onClick={() => setActiveMap(null)}
                className="bg-slate-900/90 hover:bg-slate-800 backdrop-blur-md border border-white/10 rounded-xl p-2 px-3 shadow-lg flex items-center gap-2 pointer-events-auto text-slate-300 hover:text-white transition-all"
            >
                <span className="text-lg">←</span>
                <span className="text-xs font-bold uppercase tracking-wider hidden sm:inline">Galerie</span>
            </button>

            <div className="bg-slate-900/90 backdrop-blur-md border border-white/10 rounded-xl p-2 px-4 shadow-2xl flex items-center gap-3 pointer-events-auto">
                <IconSparkles className="text-primary w-5 h-5" />
                <span className="text-sm font-bold text-white tracking-wide max-w-[150px] truncate">{activeMap.name}</span>
                <span className="text-[10px] text-slate-500 font-mono ml-2 border-l border-white/10 pl-2 hidden sm:inline-block">
                    {Math.round(zoom * 100)}%
                </span>
            </div>
        </div>

        {/* CONTROLS (ZOOM & UNDO) */}
        <div className="absolute bottom-24 md:bottom-6 right-6 z-[100] flex flex-col gap-4">
            <div className="flex flex-col gap-2 bg-slate-900/50 p-1.5 rounded-full border border-white/10 backdrop-blur-md">
                <button 
                    onClick={performUndo}
                    disabled={historyIndex <= 0}
                    className="p-2 md:p-2 rounded-full text-slate-400 hover:text-white hover:bg-white/10 transition-colors disabled:opacity-30 disabled:hover:bg-transparent"
                    title="Annuler (Ctrl+Z)"
                >
                    <IconUndo className="w-5 h-5" />
                </button>
            </div>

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
                        className={`absolute flex flex-col backdrop-blur-xl border rounded-2xl shadow-2xl transition-all duration-200 group ${getNodeStyle(item.type)} ${
                            selectedId === item.id ? 'border-primary ring-2 ring-primary/30 z-50' : 'hover:border-white/30 z-20'
                        }`}
                        style={{ 
                            width: `${NODE_WIDTH}px`,
                            transform: `translate3d(${item.position.x}px, ${item.position.y}px, 0)`,
                            cursor: 'grab',
                            touchAction: 'none'
                        }}
                    >
                        <div className="flex items-center justify-between p-3 border-b border-white/5">
                            <div className="flex items-center gap-2">
                                <div className={`text-[8px] font-black uppercase tracking-widest px-2 py-0.5 rounded-md ${getNodeBadge(item.type)}`}>
                                    {item.type === ItemType.MINDMAP_NODE ? 'NOTE' : item.type}
                                </div>
                                {/* Convert Button - Only for MindMap Nodes */}
                                {item.type === ItemType.MINDMAP_NODE && (
                                    <button
                                        onPointerDown={(e) => { e.stopPropagation(); handleConvertToTask(item.id); }}
                                        className="text-slate-500 hover:text-emerald-400 transition-colors p-1"
                                        title="Transformer en Tâche"
                                    >
                                        <IconTarget className="w-3.5 h-3.5" />
                                    </button>
                                )}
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
                                className={`w-full bg-transparent border-none text-sm font-bold focus:outline-none resize-none placeholder-slate-600 ${item.type === ItemType.MINDMAP_NODE ? 'text-slate-300' : 'text-slate-200'}`}
                                value={item.title}
                                placeholder="Titre..."
                                onFocus={() => saveToHistory()}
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
                        <p className="text-slate-400">Double-cliquez pour ajouter une note.</p>
                    </div>
                )}
            </div>
        </div>
    </div>
  );
};

export default MindMapView;
