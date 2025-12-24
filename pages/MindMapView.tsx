
import React, { useState, useRef, useCallback, useMemo, memo, useEffect } from 'react';
import { Item, ItemState, ItemType, Link } from '../types';
import { IconUndo, IconPlus, IconMinus, IconMap, IconLayout, IconLightbulb, IconTarget, IconLink, IconCheckCircle, IconMoreHorizontal } from '../components/ui/Icons';
import { useData } from '../context/DataContext';

// Imports pour l'export PDF
import { jsPDF } from 'https://esm.sh/jspdf@2.5.1';
import html2canvas from 'https://esm.sh/html2canvas@1.4.1';

const CANVAS_SIZE = 4000;
const MIN_ZOOM = 0.3;
const MAX_ZOOM = 2.0;

// Interface for the active map view state
interface MapContext {
  id: string;
  name: string;
  type: 'INBOX' | 'PROJECT';
}

// Configuration des types de nœuds
const NODE_TYPES_CONFIG: Record<string, any> = {
    [ItemType.IDEA]: {
        icon: '💡',
        label: 'Idée',
        gradient: 'from-violet-600/20 to-violet-900/40',
        border: 'border-violet-500/30',
        text: 'text-violet-200',
        width: 180
    },
    [ItemType.TASK]: {
        icon: '✓',
        label: 'Tâche',
        gradient: 'from-emerald-600/20 to-emerald-900/40',
        border: 'border-emerald-500/30',
        text: 'text-emerald-200',
        width: 180
    },
    [ItemType.MINDMAP_NODE]: { // Utilise comme "PROJET" dans la map
        icon: '📁',
        label: 'Projet',
        gradient: 'from-blue-600/20 to-blue-900/40',
        border: 'border-blue-500/30',
        text: 'text-blue-200',
        width: 240
    },
    [ItemType.NOTE]: {
        icon: '📝',
        label: 'Note',
        gradient: 'from-amber-600/20 to-amber-900/40',
        border: 'border-amber-500/30',
        text: 'text-amber-200',
        width: 160
    },
    [ItemType.DECISION]: {
        icon: '🤔',
        label: 'Décision',
        gradient: 'from-orange-600/20 to-orange-900/40',
        border: 'border-orange-500/30',
        text: 'text-orange-200',
        width: 180
    }
};

const NodeComponent = memo(({ item, isSelected, onDown, onUpdate, onDelete, onLink }: any) => {
    const [showTypes, setShowTypes] = useState(false);
    const config = NODE_TYPES_CONFIG[item.type] || NODE_TYPES_CONFIG[ItemType.MINDMAP_NODE];

    const handleTypeChange = (newType: ItemType) => {
        onUpdate(item.id, { type: newType });
        setShowTypes(false);
    };

    return (
        <div
            onPointerDown={(e) => onDown(e, item.id)}
            data-node-id={item.id}
            className={`absolute flex flex-col backdrop-blur-xl border rounded-2xl shadow-2xl transition-all duration-300 group ${
                isSelected 
                ? 'ring-2 ring-primary scale-[1.02] z-50 shadow-primary/30 border-primary' 
                : `${config.border} z-20 hover:scale-[1.01]`
            } bg-gradient-to-br ${config.gradient}`}
            style={{ 
                width: `${config.width}px`, 
                transform: `translate3d(${item.position?.x}px, ${item.position?.y}px, 0)`,
                cursor: 'grab', 
                touchAction: 'none' 
            }}
        >
            {/* Header / Toolbar */}
            <div className="flex items-center justify-between p-2 border-b border-white/10">
                <div className="flex items-center gap-1">
                    <div className="relative">
                        <button 
                            onPointerDown={(e) => { e.stopPropagation(); setShowTypes(!showTypes); }}
                            className="w-6 h-6 flex items-center justify-center bg-black/20 rounded-lg hover:bg-black/40 transition-colors text-sm"
                        >
                            {config.icon}
                        </button>
                        
                        {showTypes && (
                            <div className="absolute top-8 left-0 w-32 bg-slate-900 border border-white/10 rounded-xl shadow-2xl z-[60] overflow-hidden animate-slide-up">
                                {Object.entries(NODE_TYPES_CONFIG).map(([type, cfg]) => (
                                    <button 
                                        key={type}
                                        onPointerDown={(e) => { e.stopPropagation(); handleTypeChange(type as ItemType); }}
                                        className="w-full flex items-center gap-2 px-3 py-2 text-[10px] font-bold uppercase tracking-widest hover:bg-white/5 text-slate-300 transition-colors"
                                    >
                                        <span>{cfg.icon}</span>
                                        <span>{cfg.label}</span>
                                    </button>
                                ))}
                            </div>
                        )}
                    </div>
                    <span className={`text-[8px] font-black uppercase tracking-widest opacity-60 ${config.text}`}>
                        {config.label}
                    </span>
                </div>
                
                <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                    <button onPointerDown={(e) => onLink(e, item.id)} className="p-1.5 text-white/40 hover:text-white transition-colors" title="Lier"><IconLink className="w-3 h-3" /></button>
                    <button onPointerDown={(e) => { e.stopPropagation(); onDelete(item.id); }} className="p-1.5 text-white/40 hover:text-red-400 transition-colors" title="Supprimer"><IconUndo className="w-3 h-3 rotate-45" /></button>
                </div>
            </div>

            {/* Content */}
            <div className="p-3">
                <textarea 
                    rows={item.type === ItemType.MINDMAP_NODE ? 3 : 2} 
                    className={`w-full bg-transparent border-none text-[13px] font-bold focus:outline-none resize-none placeholder-white/20 text-white leading-relaxed`} 
                    value={item.title} 
                    placeholder="Contenu..." 
                    onChange={(e) => onUpdate(item.id, { title: e.target.value })} 
                    onPointerDown={(e) => e.stopPropagation()} 
                />
            </div>

            {/* Interaction Dot for linking visually */}
            <div className="absolute -right-1.5 top-1/2 -translate-y-1/2 w-3 h-3 bg-white/20 rounded-full border border-white/40 opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none" />
        </div>
    );
});

const MindMapView: React.FC = () => {
  const { items: allItems, links: allLinks, projects, addItem, updateItem, deleteItem, addLink, deleteLink, notify, setIsImmersive } = useData();
  const [activeMap, setActiveMap] = useState<MapContext | null>(null);
  const [zoom, setZoom] = useState(1);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [draggingId, setDraggingId] = useState<string | null>(null);
  const [linkingSourceId, setLinkingSourceId] = useState<string | null>(null);
  const [mousePos, setMousePos] = useState({ x: 0, y: 0 });
  const [dragOffset, setDragOffset] = useState({ x: 0, y: 0 });
  const [isExporting, setIsExporting] = useState(false);
  const [isUIHidden, setIsUIHidden] = useState(false);
  
  const containerRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLDivElement>(null);
  const hideUITimeoutRef = useRef<number | null>(null);

  const itemCounts = useMemo(() => {
      const counts: Record<string, number> = { 'INBOX': 0 };
      allItems.forEach(i => {
          if ([ItemType.MINDMAP_NODE, ItemType.IDEA, ItemType.TASK, ItemType.DECISION, ItemType.NOTE].includes(i.type)) {
              const key = i.projectId || 'INBOX';
              counts[key] = (counts[key] || 0) + 1;
          }
      });
      return counts;
  }, [allItems]);

  const mapItems = useMemo(() => {
      if (!activeMap) return [];
      const isInbox = activeMap.type === 'INBOX';
      const mapTypes = [ItemType.MINDMAP_NODE, ItemType.IDEA, ItemType.TASK, ItemType.DECISION, ItemType.NOTE];
      
      return allItems
          .filter(i => mapTypes.includes(i.type) && (isInbox ? !i.projectId : i.projectId === activeMap.id))
          .map((item, idx) => ({
              ...item,
              position: item.position || { x: 2000 + (idx * 40), y: 2000 + (idx * 40) }
          }));
  }, [activeMap, allItems]);

  const mapLinks = useMemo(() => {
      const itemIds = new Set(mapItems.map(i => i.id));
      return allLinks.filter(l => itemIds.has(l.sourceId) && itemIds.has(l.targetId));
  }, [allLinks, mapItems]);

  const handleZoomIn = () => setZoom(prev => Math.min(prev + 0.1, MAX_ZOOM));
  const handleZoomOut = () => setZoom(prev => Math.max(prev - 0.1, MIN_ZOOM));
  
  const handleRecenter = useCallback(() => {
      if (!containerRef.current || mapItems.length === 0) {
          if (containerRef.current) {
              containerRef.current.scrollTo({
                  left: (CANVAS_SIZE * zoom) / 2 - containerRef.current.clientWidth / 2,
                  top: (CANVAS_SIZE * zoom) / 2 - containerRef.current.clientHeight / 2,
                  behavior: 'smooth'
              });
          }
          return;
      }

      let minX = CANVAS_SIZE, minY = CANVAS_SIZE, maxX = 0, maxY = 0;
      mapItems.forEach(item => {
          const config = NODE_TYPES_CONFIG[item.type] || NODE_TYPES_CONFIG[ItemType.MINDMAP_NODE];
          minX = Math.min(minX, item.position?.x || 0);
          minY = Math.min(minY, item.position?.y || 0);
          maxX = Math.max(maxX, (item.position?.x || 0) + config.width);
          maxY = Math.max(maxY, (item.position?.y || 0) + 120);
      });

      const centerX = (minX + maxX) / 2;
      const centerY = (minY + maxY) / 2;

      containerRef.current.scrollTo({
          left: (centerX * zoom) - containerRef.current.clientWidth / 2,
          top: (centerY * zoom) - containerRef.current.clientHeight / 2,
          behavior: 'smooth'
      });
  }, [mapItems, zoom]);

  const showUI = useCallback(() => {
    setIsUIHidden(false);
    if (hideUITimeoutRef.current) clearTimeout(hideUITimeoutRef.current);
  }, []);

  const hideUIWithDelay = useCallback(() => {
    if (hideUITimeoutRef.current) clearTimeout(hideUITimeoutRef.current);
    hideUITimeoutRef.current = window.setTimeout(() => {
        setIsUIHidden(true);
    }, 2000);
  }, []);

  const handleNodeDown = useCallback((e: React.PointerEvent, id: string) => {
      e.stopPropagation();
      showUI();
      if (linkingSourceId) {
          if (linkingSourceId !== id) {
              addLink(linkingSourceId, id);
              notify("Lien créé", "success");
          }
          setLinkingSourceId(null);
          return;
      }
      setSelectedId(id);
      const target = e.currentTarget as HTMLElement;
      const rect = target.getBoundingClientRect();
      setDragOffset({ x: (e.clientX - rect.left) / zoom, y: (e.clientY - rect.top) / zoom });
      setDraggingId(id);
      target.setPointerCapture(e.pointerId);
      setIsUIHidden(true); // Cacher l'UI dès qu'on commence à glisser
  }, [linkingSourceId, addLink, zoom, notify, showUI]);

  const handleNodeMove = useCallback((e: React.PointerEvent) => {
      if (!containerRef.current) return;
      const containerRect = containerRef.current.getBoundingClientRect();
      const scrollLeft = containerRef.current.scrollLeft;
      const scrollTop = containerRef.current.scrollTop;
      const absoluteX = ((e.clientX - containerRect.left + scrollLeft) / zoom);
      const absoluteY = ((e.clientY - containerRect.top + scrollTop) / zoom);
      
      setMousePos({ x: absoluteX, y: absoluteY });
      if (draggingId) {
        updateItem(draggingId, { position: { x: absoluteX - dragOffset.x, y: absoluteY - dragOffset.y } });
      }
  }, [draggingId, zoom, dragOffset, updateItem]);

  const handleNodeUp = () => {
    setDraggingId(null);
    showUI();
    hideUIWithDelay();
  };

  const getPath = (start: {x: number, y: number}, end: {x: number, y: number}) => {
      return `M ${start.x} ${start.y} C ${start.x + 100} ${start.y}, ${end.x - 100} ${end.y}, ${end.x} ${end.y}`;
  };

  const getNodeCenter = (id: string) => {
      const item = mapItems.find(i => i.id === id);
      if (!item) return { x: 0, y: 0 };
      const config = NODE_TYPES_CONFIG[item.type] || NODE_TYPES_CONFIG[ItemType.MINDMAP_NODE];
      return { x: (item.position?.x || 0) + (config.width / 2), y: (item.position?.y || 0) + 40 };
  };

  const handleLinkDelete = (id: string) => {
      if (window.confirm("Supprimer ce lien ?")) {
          deleteLink(id);
          notify("Lien supprimé", "info");
      }
  };

  const handleExportPDF = async () => {
    if (!canvasRef.current || isExporting) return;
    setIsExporting(true);
    notify("Export PDF en cours...", "info");

    try {
        const originalZoom = zoom;
        setZoom(1);
        await new Promise(resolve => setTimeout(resolve, 300));

        let minX = CANVAS_SIZE, minY = CANVAS_SIZE, maxX = 0, maxY = 0;
        mapItems.forEach(item => {
            const config = NODE_TYPES_CONFIG[item.type] || NODE_TYPES_CONFIG[ItemType.MINDMAP_NODE];
            if (item.position) {
                minX = Math.min(minX, item.position.x);
                minY = Math.min(minY, item.position.y);
                maxX = Math.max(maxX, item.position.x + config.width);
                maxY = Math.max(maxY, item.position.y + 120);
            }
        });

        const padding = 60;
        minX -= padding; minY -= padding; maxX += padding; maxY += padding;
        const width = maxX - minX;
        const height = maxY - minY;

        const canvas = await html2canvas(canvasRef.current, {
            backgroundColor: '#0B1120',
            scale: 2,
            useCORS: true,
            x: minX,
            y: minY,
            width: width,
            height: height
        });

        const imgData = canvas.toDataURL('image/jpeg', 0.9);
        const pdf = new jsPDF({ orientation: width > height ? 'l' : 'p', unit: 'px', format: [width, height] });
        pdf.addImage(imgData, 'JPEG', 0, 0, width, height);
        pdf.save(`MindMap_${activeMap?.name.replace(/\s+/g, '_')}.pdf`);

        setZoom(originalZoom);
        notify("Exportation réussie", "success");
    } catch (e) { notify("Erreur export PDF", "error"); }
    finally { setIsExporting(false); }
  };

  // Gestion de l'état d'immersion globale
  useEffect(() => {
    setIsImmersive(!!activeMap);
    if (activeMap) {
        setTimeout(handleRecenter, 100);
        hideUIWithDelay();
    }
    // Cleanup : désactiver l'immersion quand on quitte la page
    return () => setIsImmersive(false);
  }, [activeMap, handleRecenter, hideUIWithDelay, setIsImmersive]);

  if (!activeMap) {
      return (
          <div className="h-full w-full p-8 animate-fade-in overflow-y-auto bg-slate-50 dark:bg-[#0B1120]/50">
              <header className="mb-12 text-center">
                  <div className="w-20 h-20 bg-gradient-to-br from-primary to-secondary rounded-3xl mx-auto flex items-center justify-center shadow-xl shadow-primary/20 mb-6">
                      <IconMap className="w-10 h-10 text-white" />
                  </div>
                  <h2 className="text-4xl font-black text-slate-900 dark:text-white mb-2 tracking-tight">Atelier Visuel</h2>
                  <p className="text-slate-500 text-sm uppercase tracking-widest font-bold">Cartographiez vos ambitions</p>
              </header>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8 max-w-6xl mx-auto pb-20">
                  <div onClick={() => setActiveMap({ id: 'INBOX', name: 'Zone d\'Exploration', type: 'INBOX' })} className="group bg-white dark:bg-slate-900/50 border border-slate-200 dark:border-white/10 rounded-3xl p-8 cursor-pointer hover:border-primary transition-all shadow-sm hover:shadow-2xl">
                      <div className="w-12 h-12 bg-fuchsia-500/10 rounded-2xl flex items-center justify-center mb-6 group-hover:scale-110 transition-transform">
                        <IconLightbulb className="w-6 h-6 text-fuchsia-500" />
                      </div>
                      <h3 className="text-2xl font-bold mb-2">Idées Libres</h3>
                      <p className="text-slate-500 text-sm mb-6">Capturez tout sans contrainte projet.</p>
                      <span className="text-xs font-mono font-bold py-1 px-3 bg-fuchsia-500/10 text-fuchsia-500 rounded-full">{itemCounts['INBOX'] || 0} nœuds</span>
                  </div>
                  {projects.map(p => (
                       <div key={p.id} onClick={() => setActiveMap({ id: p.id, name: p.name, type: 'PROJECT' })} className="group bg-white dark:bg-slate-900/50 border border-slate-200 dark:border-white/10 rounded-3xl p-8 cursor-pointer hover:border-primary transition-all shadow-sm hover:shadow-2xl">
                          <div className="w-12 h-12 bg-primary/10 rounded-2xl flex items-center justify-center mb-6 group-hover:scale-110 transition-transform">
                            <IconLayout className="w-6 h-6 text-primary" />
                          </div>
                          <h3 className="text-2xl font-bold mb-2 truncate">{p.name}</h3>
                          <p className="text-slate-500 text-sm mb-6">Architecture visuelle du projet.</p>
                          <span className="text-xs font-mono font-bold py-1 px-3 bg-primary/10 text-primary rounded-full">{itemCounts[p.id] || 0} nœuds</span>
                      </div>
                  ))}
              </div>
          </div>
      );
  }

  return (
    <div className="h-full w-full bg-[#0B1120] relative flex flex-col overflow-hidden animate-fade-in" onPointerDown={() => { showUI(); hideUIWithDelay(); }}>
        {/* --- GRID BACKGROUND --- */}
        <div className="absolute inset-0 opacity-10 pointer-events-none" 
            style={{ backgroundImage: `radial-gradient(circle at 2px 2px, #4f46e5 1px, transparent 0)`, backgroundSize: '40px 40px' }} 
        />

        {/* --- TOP BAR (Auto-hide) --- */}
        <div className={`absolute top-6 left-6 right-6 z-[200] flex items-center justify-between pointer-events-none transition-all duration-500 ${isUIHidden ? '-translate-y-24 opacity-0' : 'translate-y-0 opacity-100'}`}>
            <div className="flex items-center gap-4 pointer-events-auto">
                <button onPointerDown={(e) => { e.stopPropagation(); setActiveMap(null); }} className="bg-slate-900/80 backdrop-blur-xl border border-white/10 rounded-2xl p-2 px-4 shadow-2xl flex items-center gap-2 text-xs font-black uppercase tracking-widest text-white hover:bg-slate-800 transition-all">← Retour</button>
                <div className="bg-slate-900/80 backdrop-blur-xl border border-white/10 rounded-2xl px-6 py-2.5 shadow-2xl">
                    <h4 className="text-xs font-black uppercase tracking-[0.2em] text-primary truncate max-w-[120px] md:max-w-none">{activeMap.name}</h4>
                </div>
            </div>

            <div className="flex items-center gap-3 pointer-events-auto">
                <button onPointerDown={(e) => { e.stopPropagation(); handleExportPDF(); }} disabled={isExporting} className="bg-white text-slate-950 px-5 py-2.5 rounded-2xl shadow-2xl text-xs font-black uppercase tracking-widest hover:scale-105 active:scale-95 transition-all flex items-center gap-2">
                    {isExporting ? <div className="w-3 h-3 border-2 border-slate-950/20 border-t-slate-950 rounded-full animate-spin" /> : <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="7 10 12 15 17 10"/><line x1="12" x2="12" y1="15" y2="3"/></svg>}
                    <span className="hidden sm:inline">{isExporting ? "Export..." : "PDF"}</span>
                </button>
            </div>
        </div>

        {/* --- ZOOM & VIEW CONTROLS (Auto-hide) --- */}
        <div className={`absolute bottom-6 left-1/2 -translate-x-1/2 z-[200] flex items-center gap-1 bg-slate-900/80 backdrop-blur-xl border border-white/10 p-1.5 rounded-2xl shadow-2xl pointer-events-auto transition-all duration-500 ${isUIHidden ? 'translate-y-24 opacity-0' : 'translate-y-0 opacity-100'}`}>
            <button onPointerDown={(e) => { e.stopPropagation(); handleZoomOut(); }} className="p-2 text-slate-400 hover:text-white transition-colors" title="Zoom Arrière"><IconMinus className="w-5 h-5" /></button>
            <span className="w-16 text-center text-[10px] font-mono font-bold text-slate-400">{(zoom * 100).toFixed(0)}%</span>
            <button onPointerDown={(e) => { e.stopPropagation(); handleZoomIn(); }} className="p-2 text-slate-400 hover:text-white transition-colors" title="Zoom Avant"><IconPlus className="w-5 h-5" /></button>
            <div className="w-[1px] h-6 bg-white/10 mx-1" />
            <button onPointerDown={(e) => { e.stopPropagation(); handleRecenter(); }} className="p-2 text-primary hover:text-white transition-colors" title="Recentrer la vue"><IconTarget className="w-5 h-5" /></button>
        </div>

        {/* --- QUICK ADD TYPES TOOLBAR (Auto-hide) --- */}
        <div className={`absolute bottom-6 right-6 z-[200] flex flex-col gap-2 pointer-events-auto transition-all duration-500 ${isUIHidden ? 'translate-x-24 opacity-0' : 'translate-x-0 opacity-100'}`}>
            <div className="flex flex-col gap-1 p-2 bg-slate-900/80 backdrop-blur-xl border border-white/10 rounded-2xl shadow-2xl">
                {Object.entries(NODE_TYPES_CONFIG).map(([type, cfg]) => (
                    <button 
                        key={type}
                        onPointerDown={async (e) => {
                            e.stopPropagation();
                            const scrollX = containerRef.current?.scrollLeft || 0;
                            const scrollY = containerRef.current?.scrollTop || 0;
                            await addItem({
                                title: `Nouveau ${cfg.label}`,
                                type: type as ItemType,
                                projectId: activeMap.type === 'PROJECT' ? activeMap.id : null,
                                position: { x: (scrollX + window.innerWidth/2) / zoom, y: (scrollY + window.innerHeight/2) / zoom }
                            });
                        }}
                        className="w-10 h-10 flex items-center justify-center rounded-xl hover:bg-white/10 transition-all group relative"
                    >
                        <span className="text-xl group-hover:scale-125 transition-transform">{cfg.icon}</span>
                        <div className="absolute right-full mr-3 px-2 py-1 bg-slate-950 text-[8px] font-black uppercase tracking-widest text-white opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap rounded-md pointer-events-none">
                            {cfg.label}
                        </div>
                    </button>
                ))}
            </div>
        </div>

        {/* --- CANVAS --- */}
        <div ref={containerRef} className="flex-1 overflow-auto relative custom-scrollbar bg-transparent scroll-smooth" onPointerMove={handleNodeMove} onPointerUp={handleNodeUp} onScroll={() => { if(!isUIHidden) hideUIWithDelay(); }}>
            <div 
                ref={canvasRef}
                className="relative origin-top-left" 
                style={{ width: `${CANVAS_SIZE}px`, height: `${CANVAS_SIZE}px`, transform: `scale(${zoom})` }}
                onDoubleClick={async (e) => {
                    if (e.target !== e.currentTarget) return;
                    const rect = (e.currentTarget as HTMLElement).getBoundingClientRect();
                    const x = (e.clientX - rect.left) / zoom;
                    const y = (e.clientY - rect.top) / zoom;
                    await addItem({
                        title: 'Nouveau point',
                        type: ItemType.IDEA,
                        projectId: activeMap.type === 'PROJECT' ? activeMap.id : null,
                        position: { x, y }
                    });
                }}
            >
                {/* Liens SVG */}
                <svg className="absolute inset-0 w-full h-full pointer-events-none z-10 overflow-visible">
                    <defs>
                        <linearGradient id="linkGradient" x1="0%" y1="0%" x2="100%" y2="0%">
                            <stop offset="0%" stopColor="rgba(139,92,246,0.5)" />
                            <stop offset="100%" stopColor="rgba(6,182,212,0.5)" />
                        </linearGradient>
                    </defs>
                    {mapLinks.map(link => {
                        const start = getNodeCenter(link.sourceId);
                        const end = getNodeCenter(link.targetId);
                        const pathData = getPath(start, end);
                        return (
                            <g key={link.id} className="group/link cursor-pointer pointer-events-auto" onClick={(e) => { e.stopPropagation(); handleLinkDelete(link.id); }}>
                                {/* Hit area invisible pour faciliter le clic */}
                                <path d={pathData} stroke="transparent" strokeWidth="15" fill="none" />
                                {/* Ligne visible */}
                                <path 
                                    d={pathData} 
                                    stroke="url(#linkGradient)" 
                                    strokeWidth="2.5" 
                                    fill="none" 
                                    strokeDasharray="8 4" 
                                    className="animate-dash group-hover/link:stroke-red-500 group-hover/link:stroke-solid transition-colors duration-200" 
                                />
                            </g>
                        );
                    })}
                    {linkingSourceId && <path d={getPath(getNodeCenter(linkingSourceId), mousePos)} stroke="rgba(255,255,255,0.3)" strokeWidth="2" strokeDasharray="4 4" fill="none" />}
                </svg>

                {/* Nœuds */}
                {mapItems.map(item => (
                    <NodeComponent 
                        key={item.id} 
                        item={item} 
                        isSelected={selectedId === item.id} 
                        onDown={handleNodeDown} 
                        onUpdate={updateItem} 
                        onDelete={deleteItem}
                        onLink={(e: any, id: string) => { e.stopPropagation(); setLinkingSourceId(id); notify("Cliquez sur un autre nœud pour lier", "info"); }}
                    />
                ))}
            </div>
        </div>

        <style>{`
            @keyframes dash {
                to { stroke-dashoffset: -24; }
            }
            .animate-dash {
                animation: dash 2s linear infinite;
            }
            .group-hover\/link\:stroke-solid {
                stroke-dasharray: none !important;
            }
        `}</style>
    </div>
  );
};

export default MindMapView;
