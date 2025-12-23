
import React, { useState, useRef, useCallback, useMemo } from 'react';
import { Item, ItemState, ItemType, Link } from '../types';
import { IconUndo, IconPlus, IconMinus, IconMap, IconLayout, IconLightbulb, IconTarget, IconLink } from '../components/ui/Icons';
import { useData } from '../context/DataContext';

// --- CONFIGURATION ---
const CANVAS_SIZE = 4000;
const INITIAL_SCROLL = 1910; // Ajusté pour le nouveau centre
const NODE_WIDTH = 180; // Réduit de 240
const NODE_HEIGHT = 80;  // Réduit de 100
const MIN_ZOOM = 0.4;
const MAX_ZOOM = 2.0;

interface MapContext {
    id: string; // 'INBOX' ou projectId
    name: string;
    type: 'INBOX' | 'PROJECT';
}

const MindMapView: React.FC = () => {
  const { items: allItems, links: allLinks, projects, addItem, updateItem, deleteItem, addLink, deleteLink } = useData();

  // --- GLOBAL NAVIGATION STATE ---
  const [activeMap, setActiveMap] = useState<MapContext | null>(null);

  // --- CANVAS STATE ---
  const [zoom, setZoom] = useState(1);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [draggingId, setDraggingId] = useState<string | null>(null);
  const [linkingSourceId, setLinkingSourceId] = useState<string | null>(null);
  const [mousePos, setMousePos] = useState({ x: 0, y: 0 });
  const [dragOffset, setDragOffset] = useState({ x: 0, y: 0 });
  const [dragStartPos, setDragStartPos] = useState<{x:number, y:number} | null>(null);
  
  const containerRef = useRef<HTMLDivElement>(null);

  // Compute Item Counts for Gallery
  const itemCounts = useMemo(() => {
      const counts: Record<string, number> = { 'INBOX': 0 };
      allItems.forEach(i => {
          if (i.type === ItemType.MINDMAP_NODE) {
              if (i.projectId) {
                  counts[i.projectId] = (counts[i.projectId] || 0) + 1;
              } else {
                  counts['INBOX'] = (counts['INBOX'] || 0) + 1;
              }
          }
      });
      return counts;
  }, [allItems]);

  // Filter Items for Current Map
  const mapItems = useMemo(() => {
      if (!activeMap) return [];
      
      let filtered = (activeMap.type === 'INBOX' 
          ? allItems.filter(i => !i.projectId)
          : allItems.filter(i => i.projectId === activeMap.id)
      ).filter(i => i.type === ItemType.MINDMAP_NODE);
      
      return filtered.map((item, idx) => {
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
  }, [activeMap, allItems]);

  const mapLinks = useMemo(() => {
      const itemIds = new Set(mapItems.map(i => i.id));
      return allLinks.filter(l => itemIds.has(l.sourceId) && itemIds.has(l.targetId));
  }, [allLinks, mapItems]);

  // --- ZOOM UTILS ---
  const handleZoomIn = () => setZoom(prev => Math.min(prev + 0.2, MAX_ZOOM));
  const handleZoomOut = () => setZoom(prev => Math.max(prev - 0.2, MIN_ZOOM));
  
  const handleRecenter = () => {
      setZoom(1);
      if (containerRef.current) {
          containerRef.current.scrollTo({ left: INITIAL_SCROLL, top: INITIAL_SCROLL, behavior: 'smooth' });
      }
  };

  const handleSmartZoom = () => {
      if (!containerRef.current || mapItems.length === 0) {
          handleRecenter();
          return;
      }

      // Calcul du bounding box
      let minX = CANVAS_SIZE, maxX = 0, minY = CANVAS_SIZE, maxY = 0;
      mapItems.forEach(item => {
          if (item.position) {
              minX = Math.min(minX, item.position.x);
              maxX = Math.max(maxX, item.position.x + NODE_WIDTH);
              minY = Math.min(minY, item.position.y);
              maxY = Math.max(maxY, item.position.y + NODE_HEIGHT);
          }
      });

      // Centre du contenu
      const centerX = (minX + maxX) / 2;
      const centerY = (minY + maxY) / 2;

      // Taille du viewport
      const { clientWidth, clientHeight } = containerRef.current;

      // Scroll vers le centre (ajusté par le zoom)
      containerRef.current.scrollTo({
          left: (centerX * zoom) - (clientWidth / 2),
          top: (centerY * zoom) - (clientHeight / 2),
          behavior: 'smooth'
      });
  };

  // --- INTERACTION HANDLERS ---
  const handleCanvasClick = (e: React.MouseEvent) => {
      setSelectedId(null);
      setLinkingSourceId(null);
  };

  const createNodeAt = async (x: number, y: number) => {
      if (!activeMap) return;
      
      await addItem({
          title: '',
          description: '',
          type: ItemType.MINDMAP_NODE,
          state: ItemState.BACKLOG,
          projectId: activeMap.type === 'PROJECT' ? activeMap.id : null,
          priority: 'MEDIUM',
          dueDate: null,
          position: { x, y }
      });
  };

  const handleConvertToTask = async (id: string) => {
      updateItem(id, { type: ItemType.TASK });
      setSelectedId(null);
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
              addLink(linkingSourceId, id);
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
      
      const item = mapItems.find(i => i.id === id);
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
        const x = absoluteX - dragOffset.x;
        const y = absoluteY - dragOffset.y;
        updateItem(draggingId, { position: { x, y } });
      }
  };

  const handleNodeUp = async (e: React.PointerEvent) => {
      setDraggingId(null);
      setDragStartPos(null);
  };

  const startLinking = (e: React.MouseEvent, id: string) => {
      e.stopPropagation();
      setLinkingSourceId(id);
      setSelectedId(id);
  };

  // --- DRAWING UTILS ---
  const getNodeCenter = (id: string) => {
      const item = mapItems.find(i => i.id === id);
      if (!item || !item.position) return { x: 0, y: 0 };
      return {
          x: item.position.x + (NODE_WIDTH / 2),
          y: item.position.y + (NODE_HEIGHT / 2.2)
      };
  };

  const getPath = (start: {x: number, y: number}, end: {x: number, y: number}) => {
      const dx = end.x - start.x;
      const dy = end.y - start.y;
      const dist = Math.sqrt(dx*dx + dy*dy);
      const controlOffset = Math.min(dist * 0.4, 120);
      return `M ${start.x} ${start.y} C ${start.x} ${start.y + controlOffset}, ${end.x} ${end.y - controlOffset}, ${end.x} ${end.y}`;
  };

  if (!activeMap) {
      return (
          <div className="h-full w-full p-8 animate-fade-in overflow-y-auto">
              <header className="mb-10 text-center">
                  <div className="w-16 h-16 bg-gradient-to-br from-indigo-500 to-purple-600 rounded-2xl mx-auto flex items-center justify-center shadow-lg shadow-purple-500/20 mb-4">
                      <IconMap className="w-8 h-8 text-white" />
                  </div>
                  <h2 className="text-3xl font-bold text-slate-900 dark:text-white mb-2">Galerie Mind Map</h2>
                  <p className="text-slate-500">Espaces de schématisation et d'exploration visuelle.</p>
              </header>

              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 max-w-5xl mx-auto">
                  <div 
                      onClick={() => setActiveMap({ id: 'INBOX', name: 'Zone de Réflexion (Inbox)', type: 'INBOX' })}
                      className="group relative bg-white dark:bg-slate-900/50 border border-slate-200 dark:border-white/10 rounded-2xl p-6 cursor-pointer hover:border-fuchsia-500/50 hover:bg-slate-50 dark:hover:bg-slate-800/50 transition-all duration-300 hover:-translate-y-1"
                  >
                      <div className="absolute top-0 right-0 p-4 opacity-50 group-hover:opacity-100 transition-opacity">
                          <IconLightbulb className="w-6 h-6 text-fuchsia-400" />
                      </div>
                      <h3 className="text-xl font-bold text-slate-800 dark:text-white mb-2">Inbox & Idées</h3>
                      <p className="text-sm text-slate-500 mb-6 font-light">Explorez visuellement vos pensées libres.</p>
                      <div className="flex items-center gap-2 text-xs font-mono text-fuchsia-500 bg-fuchsia-500/10 px-3 py-1.5 rounded-lg w-fit">
                          <span>{itemCounts['INBOX'] || 0} nœuds</span>
                      </div>
                  </div>

                  {projects.map(project => (
                       <div 
                          key={project.id}
                          onClick={() => setActiveMap({ id: project.id, name: project.name, type: 'PROJECT' })}
                          className="group relative bg-white dark:bg-slate-900/50 border border-slate-200 dark:border-white/10 rounded-2xl p-6 cursor-pointer hover:border-primary/50 hover:bg-slate-50 dark:hover:bg-slate-800/50 transition-all duration-300 hover:-translate-y-1"
                      >
                          <div className="absolute top-0 right-0 p-4 opacity-50 group-hover:opacity-100 transition-opacity">
                              <IconLayout className="w-6 h-6 text-primary" />
                          </div>
                          <h3 className="text-xl font-bold text-slate-800 dark:text-white mb-2 truncate pr-6">{project.name}</h3>
                          <p className="text-sm text-slate-500 mb-6 line-clamp-2 h-10 font-light">{project.objective}</p>
                          <div className="flex items-center gap-2 text-xs font-mono text-primary bg-primary/10 px-3 py-1.5 rounded-lg w-fit">
                              <span>{itemCounts[project.id] || 0} nœuds</span>
                          </div>
                      </div>
                  ))}
              </div>
          </div>
      );
  }

  return (
    <div className="h-full w-full bg-slate-50 dark:bg-background relative flex flex-col overflow-hidden pt-16 md:pt-0 animate-fade-in">
        <div className="absolute top-20 md:top-6 left-6 z-[100] flex items-center gap-4 pointer-events-none">
            <button 
                onClick={() => setActiveMap(null)}
                className="bg-white/90 dark:bg-slate-900/90 backdrop-blur-md border border-slate-200 dark:border-white/10 rounded-xl p-2 px-3 shadow-lg flex items-center gap-2 pointer-events-auto text-slate-600 dark:text-slate-300 hover:text-primary dark:hover:text-white transition-all"
            >
                <span className="text-lg">←</span>
                <span className="text-xs font-bold uppercase tracking-wider hidden sm:inline">Galerie Maps</span>
            </button>
            <div className="bg-white/50 dark:bg-slate-900/50 backdrop-blur-md border border-slate-200 dark:border-white/5 rounded-xl px-4 py-2 pointer-events-auto">
                <p className="text-[10px] font-black uppercase tracking-widest text-primary/60 mb-0.5">Espace Actif</p>
                <h4 className="text-xs font-bold text-slate-800 dark:text-white truncate max-w-[200px]">{activeMap.name}</h4>
            </div>
        </div>

        <div className="absolute bottom-24 md:bottom-6 right-6 z-[100] flex flex-col gap-4">
            <div className="flex flex-col gap-2">
                <button onClick={handleZoomIn} className="bg-white dark:bg-slate-800 hover:bg-slate-100 dark:hover:bg-slate-700 text-slate-900 dark:text-white p-3 md:p-2 rounded-full shadow-lg border border-slate-200 dark:border-white/10 transition-transform active:scale-95">
                    <IconPlus className="w-6 h-6 md:w-5 md:h-5" />
                </button>
                <button onClick={handleZoomOut} className="bg-white dark:bg-slate-800 hover:bg-slate-100 dark:hover:bg-slate-700 text-slate-900 dark:text-white p-3 md:p-2 rounded-full shadow-lg border border-slate-200 dark:border-white/10 transition-transform active:scale-95">
                    <IconMinus className="w-6 h-6 md:w-5 md:h-5" />
                </button>
                <div className="h-2"></div>
                <button 
                    onClick={handleSmartZoom} 
                    className="bg-primary hover:bg-primary/90 text-white p-3 md:p-3 rounded-full shadow-lg border border-white/10 transition-transform active:scale-95 group" 
                    title="Focus Intelligent"
                >
                    <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="group-hover:scale-110 transition-transform">
                        <path d="M3 7V5a2 2 0 0 1 2-2h2"/><path d="M17 3h2a2 2 0 0 1 2 2v2"/><path d="M21 17v2a2 2 0 0 1-2 2h-2"/><path d="M7 21H5a2 2 0 0 1-2-2v-2"/><circle cx="12" cy="12" r="3"/>
                    </svg>
                </button>
            </div>
        </div>

        <div ref={containerRef} className="flex-1 overflow-auto custom-scrollbar relative cursor-grab active:cursor-grabbing touch-pan-x touch-pan-y" onPointerMove={handleNodeMove} onPointerUp={handleNodeUp}>
            <div 
                className="relative origin-top-left transition-transform duration-75 ease-out"
                style={{ width: `${CANVAS_SIZE}px`, height: `${CANVAS_SIZE}px`, transform: `scale(${zoom})` }}
                onPointerDown={handleCanvasClick}
                onDoubleClick={handleCanvasDoubleClick}
            >
                <div className="absolute inset-0 pointer-events-none opacity-20 dark:opacity-20" style={{ backgroundImage: 'radial-gradient(circle, #475569 1px, transparent 1px)', backgroundSize: '40px 40px' }} />

                <svg className="absolute inset-0 w-full h-full pointer-events-none z-10 overflow-visible">
                    <defs>
                        <marker id="arrowhead" markerWidth="8" markerHeight="6" refX="7" refY="3" orient="auto">
                            <polygon points="0 0, 8 3, 0 6" fill="#475569" />
                        </marker>
                    </defs>
                    {mapLinks.map(link => {
                        const start = getNodeCenter(link.sourceId);
                        const end = getNodeCenter(link.targetId);
                        const isSelected = selectedId === link.id;
                        if (start.x === 0 || end.x === 0) return null;
                        return (
                            <g key={link.id} onClick={(e) => { e.stopPropagation(); setSelectedId(link.id); }} className="pointer-events-auto cursor-pointer group">
                                <path d={getPath(start, end)} stroke="transparent" strokeWidth="15" fill="none" />
                                <path d={getPath(start, end)} stroke={isSelected ? "#8b5cf6" : "#475569"} strokeWidth={isSelected ? "3" : "1.5"} fill="none" strokeDasharray={isSelected ? "none" : "4 4"} markerEnd="url(#arrowhead)" className="transition-colors duration-300" />
                            </g>
                        );
                    })}
                    {linkingSourceId && (
                        <path d={getPath(getNodeCenter(linkingSourceId), mousePos)} stroke="#8b5cf6" strokeWidth="2" strokeDasharray="4 4" fill="none" className="animate-pulse" />
                    )}
                </svg>

                {mapItems.map(item => item.position && (
                    <div
                        key={item.id}
                        onPointerDown={(e) => handleNodeDown(e, item.id)}
                        className={`absolute flex flex-col backdrop-blur-xl border rounded-xl shadow-xl transition-all duration-200 group ${
                            selectedId === item.id 
                            ? 'bg-white dark:bg-slate-800 border-primary ring-2 ring-primary/30 z-50' 
                            : 'bg-white/80 dark:bg-slate-800/80 border-slate-200 dark:border-slate-600 hover:border-slate-400 dark:hover:border-white/30 z-20 shadow-md'
                        }`}
                        style={{ width: `${NODE_WIDTH}px`, transform: `translate3d(${item.position.x}px, ${item.position.y}px, 0)`, cursor: 'grab', touchAction: 'none' }}
                    >
                        <div className="flex items-center justify-between p-2 border-b border-slate-100 dark:border-white/5">
                            <div className="flex items-center gap-1.5">
                                <button onPointerDown={(e) => { e.stopPropagation(); handleConvertToTask(item.id); }} className="text-slate-400 hover:text-emerald-500 transition-colors p-1" title="Vers Tâche">
                                    <IconTarget className="w-3 h-3" />
                                </button>
                                <button onPointerDown={(e) => { e.stopPropagation(); deleteItem(item.id); }} className="text-slate-400 hover:text-red-500 transition-colors p-1" title="Supprimer">
                                    <IconUndo className="w-3 h-3 rotate-45" />
                                </button>
                            </div>
                            <button onPointerDown={(e) => startLinking(e, item.id)} className={`p-1 rounded-lg hover:bg-slate-100 dark:hover:bg-white/10 transition-colors ${linkingSourceId === item.id ? 'text-primary bg-primary/10' : 'text-slate-400 hover:text-slate-900 dark:hover:text-white'}`} title="Lien">
                                <IconLink className="w-3 h-3" />
                            </button>
                        </div>
                        <div className="p-2">
                            <textarea 
                                rows={2} 
                                className="w-full bg-transparent border-none text-[13px] font-bold focus:outline-none resize-none placeholder-slate-400 text-slate-800 dark:text-slate-200 leading-snug" 
                                value={item.title} 
                                placeholder="Note..." 
                                onChange={(e) => updateItem(item.id, { title: e.target.value })} 
                                onPointerDown={(e) => e.stopPropagation()} 
                            />
                        </div>
                    </div>
                ))}
            </div>
        </div>
    </div>
  );
};

export default MindMapView;
