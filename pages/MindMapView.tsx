
import React, { useState, useRef, useCallback, useMemo, memo, useEffect } from 'react';
import { Item, ItemState, ItemType, Link } from '../types';
import { IconUndo, IconPlus, IconMinus, IconMap, IconLayout, IconLightbulb, IconTarget, IconLink, IconCheckCircle, IconMoreHorizontal, IconSparkles, IconX } from '../components/ui/Icons';
import { useData } from '../context/DataContext';
import PricingModal from '../components/PricingModal';

// Imports pour l'export PDF via importmap
import { jsPDF } from 'jspdf';
import html2canvas from 'html2canvas';

const CANVAS_SIZE = 4000;
const MIN_ZOOM = 0.2;
const MAX_ZOOM = 2.5;

interface MapContext {
  id: string;
  name: string;
  type: 'INBOX' | 'PROJECT';
}

const NODE_TYPES_CONFIG: Record<string, any> = {
    [ItemType.IDEA]: { icon: '💡', label: 'Idée', gradient: 'from-violet-600/20 to-violet-900/40', border: 'border-violet-500/30', text: 'text-violet-200', width: 200 },
    [ItemType.TASK]: { icon: '✓', label: 'Tâche', gradient: 'from-emerald-600/20 to-emerald-900/40', border: 'border-emerald-500/30', text: 'text-emerald-200', width: 200 },
    [ItemType.MINDMAP_NODE]: { icon: '📁', label: 'Projet', gradient: 'from-blue-600/20 to-blue-900/40', border: 'border-blue-500/30', text: 'text-blue-200', width: 260 },
    [ItemType.NOTE]: { icon: '📝', label: 'Note', gradient: 'from-amber-600/20 to-amber-900/40', border: 'border-amber-500/30', text: 'text-amber-200', width: 180 },
    [ItemType.DECISION]: { icon: '🤔', label: 'Décision', gradient: 'from-orange-600/20 to-orange-900/40', border: 'border-orange-500/30', text: 'text-orange-200', width: 200 }
};

const NodeComponent = memo(({ item, isSelected, isLinkingMode, isLinkingSource, onDown, onUpdate, onDelete, onLinkInitiate, onConvertToProject, showConvert }: any) => {
    const [showTypes, setShowTypes] = useState(false);
    const config = NODE_TYPES_CONFIG[item.type] || NODE_TYPES_CONFIG[ItemType.MINDMAP_NODE];

    const handleTypeChange = (newType: ItemType) => {
        onUpdate(item.id, { type: newType });
        setShowTypes(false);
    };

    return (
        <div
            onPointerDown={(e) => onDown(e, item.id)}
            className={`absolute flex flex-col backdrop-blur-xl border rounded-2xl shadow-2xl transition-all duration-200 group will-change-transform ${
                isLinkingSource 
                ? 'ring-4 ring-fuchsia-500 scale-[1.05] z-[60] border-fuchsia-400 shadow-fuchsia-500/50'
                : isLinkingMode
                ? 'ring-2 ring-fuchsia-500/60 scale-[1.03] z-50 cursor-pointer border-fuchsia-500 bg-fuchsia-500/5'
                : isSelected 
                ? 'ring-2 ring-primary scale-[1.02] z-50 shadow-primary/30 border-primary cursor-grabbing' 
                : `${config.border} z-20 hover:scale-[1.01] cursor-grab`
            } bg-gradient-to-br ${config.gradient}`}
            style={{ 
                width: `${config.width}px`, 
                transform: `translate3d(${item.position?.x}px, ${item.position?.y}px, 0)`,
                touchAction: 'none' 
            }}
        >
            <div className="flex items-center justify-between p-2.5 border-b border-white/10 pointer-events-none">
                <div className="flex items-center gap-2 pointer-events-auto">
                    <div className="relative">
                        <button 
                            onPointerDown={(e) => { e.stopPropagation(); if(!isLinkingMode) setShowTypes(!showTypes); }}
                            className="w-7 h-7 flex items-center justify-center bg-black/20 rounded-lg hover:bg-black/40 transition-colors text-sm"
                        >
                            {config.icon}
                        </button>
                        
                        {showTypes && !isLinkingMode && (
                            <div className="absolute top-9 left-0 w-36 bg-slate-900 border border-white/10 rounded-xl shadow-2xl z-[100] overflow-hidden animate-slide-up">
                                {Object.entries(NODE_TYPES_CONFIG).map(([type, cfg]) => (
                                    <button 
                                        key={type}
                                        onPointerDown={(e) => { e.stopPropagation(); handleTypeChange(type as ItemType); }}
                                        className="w-full flex items-center gap-3 px-3 py-2.5 text-[10px] font-black uppercase tracking-widest hover:bg-white/5 text-slate-300 transition-colors border-b border-white/5 last:border-0"
                                    >
                                        <span className="text-sm">{cfg.icon}</span>
                                        <span>{cfg.label}</span>
                                    </button>
                                ))}
                            </div>
                        )}
                    </div>
                    <span className={`text-[9px] font-black uppercase tracking-widest opacity-70 ${config.text}`}>
                        {config.label}
                    </span>
                </div>
                
                <div className="flex items-center gap-1 pointer-events-auto">
                    {showConvert && (
                        <button 
                            onPointerDown={(e) => { e.stopPropagation(); onConvertToProject(item.id); }} 
                            className="p-1.5 text-white/40 hover:text-amber-400 hover:bg-amber-500/10 rounded-lg transition-colors group/convert relative" 
                            title="Convertir en projet"
                        >
                            <IconTarget className="w-4 h-4" />
                            <div className="absolute bottom-full mb-2 right-0 px-2 py-1 bg-slate-900 text-[8px] font-black uppercase tracking-widest text-white opacity-0 group-hover/convert:opacity-100 transition-opacity whitespace-nowrap rounded-md border border-white/10 pointer-events-none">
                                Créer un projet
                            </div>
                        </button>
                    )}
                    <button 
                        onPointerDown={(e) => { e.stopPropagation(); onLinkInitiate(item.id); }} 
                        className={`p-1.5 rounded-lg transition-all ${isLinkingSource ? 'bg-fuchsia-500 text-white animate-pulse' : 'text-white/40 hover:text-white hover:bg-white/10'}`}
                    >
                        <IconLink className="w-4 h-4" />
                    </button>
                    {!isLinkingMode && (
                        <button 
                            onPointerDown={(e) => { e.stopPropagation(); onDelete(item.id); }} 
                            className="p-1.5 text-white/40 hover:text-red-400 hover:bg-red-500/10 rounded-lg transition-colors" 
                        >
                            <IconUndo className="w-4 h-4 rotate-45" />
                        </button>
                    )}
                </div>
            </div>

            <div className={`p-4 ${isLinkingMode ? 'pointer-events-none' : ''}`}>
                {isLinkingMode && !isLinkingSource ? (
                    <div className="py-2 text-center flex flex-col items-center gap-1">
                        <IconCheckCircle className="w-4 h-4 text-fuchsia-400 animate-bounce" />
                        <span className="text-[9px] font-black uppercase tracking-widest text-fuchsia-400">Cliquer ici pour lier</span>
                    </div>
                ) : (
                    <textarea 
                        rows={item.type === ItemType.MINDMAP_NODE ? 3 : 2} 
                        className={`w-full bg-transparent border-none text-[14px] font-bold focus:outline-none resize-none placeholder-white/20 text-white leading-relaxed`} 
                        value={item.title} 
                        placeholder="Écrire..." 
                        onChange={(e) => onUpdate(item.id, { title: e.target.value })} 
                        onPointerDown={(e) => e.stopPropagation()} 
                    />
                )}
            </div>
        </div>
    );
});

const MindMapView: React.FC = () => {
  const { items: allItems, links: allLinks, projects, addItem, updateItem, deleteItem, addLink, deleteLink, convertToProject, notify, setIsImmersive, plan } = useData();
  const [activeMap, setActiveMap] = useState<MapContext | null>(null);
  const [zoom, setZoom] = useState(1);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  
  const [draggingId, setDraggingId] = useState<string | null>(null);
  const [draggingPos, setDraggingPos] = useState<{x: number, y: number} | null>(null);
  const [dragOffset, setDragOffset] = useState({ x: 0, y: 0 });
  const [linkingSourceId, setLinkingSourceId] = useState<string | null>(null);
  
  const [isExporting, setIsExporting] = useState(false);
  const [showPricing, setShowPricing] = useState(false);
  const [isPanning, setIsPanning] = useState(false);
  
  const containerRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLDivElement>(null);

  // États pour le support tactile & souris (Gestures)
  const activePointers = useRef<Map<number, { x: number, y: number }>>(new Map());
  const lastPinchDist = useRef<number | null>(null);
  const lastPanPos = useRef<{ x: number, y: number } | null>(null);

  const isPro = plan === 'PRO';

  const handleConvertToProject = useCallback(async (id: string) => {
    const projectId = await convertToProject(id);
    if (projectId) {
        const item = allItems.find(i => i.id === id);
        setActiveMap({ id: projectId, name: item?.title || "Nouveau Projet", type: 'PROJECT' });
    }
  }, [convertToProject, allItems]);

  const mapItems = useMemo(() => {
      if (!activeMap) return [];
      const isInbox = activeMap.type === 'INBOX';
      const mapTypes = [ItemType.MINDMAP_NODE, ItemType.IDEA, ItemType.TASK, ItemType.DECISION, ItemType.NOTE];
      
      return allItems
          .filter(i => 
              mapTypes.includes(i.type) && 
              (isInbox ? !i.projectId : i.projectId === activeMap.id) &&
              i.position 
          )
          .map((item) => {
              if (item.id === draggingId && draggingPos) {
                  return { ...item, position: draggingPos };
              }
              return { ...item, position: item.position! };
          });
  }, [activeMap, allItems, draggingId, draggingPos]);

  const mapLinks = useMemo(() => {
      const itemIds = new Set(mapItems.map(i => i.id));
      return allLinks.filter(l => itemIds.has(l.sourceId) && itemIds.has(l.targetId));
  }, [allLinks, mapItems]);

  const handleZoomIn = () => setZoom(prev => Math.min(prev + 0.1, MAX_ZOOM));
  const handleZoomOut = () => setZoom(prev => Math.max(prev - 0.1, MIN_ZOOM));
  
  const handleRecenter = useCallback(() => {
      if (!containerRef.current) return;
      if (mapItems.length === 0) {
          containerRef.current.scrollTo({
              left: (CANVAS_SIZE * zoom) / 2 - containerRef.current.clientWidth / 2,
              top: (CANVAS_SIZE * zoom) / 2 - containerRef.current.clientHeight / 2,
              behavior: 'smooth'
          });
          return;
      }
      let minX = CANVAS_SIZE, minY = CANVAS_SIZE, maxX = 0, maxY = 0;
      mapItems.forEach(item => {
          const config = NODE_TYPES_CONFIG[item.type] || NODE_TYPES_CONFIG[ItemType.MINDMAP_NODE];
          minX = Math.min(minX, item.position?.x || 0);
          minY = Math.min(minY, item.position?.y || 0);
          maxX = Math.max(maxX, (item.position?.x || 0) + config.width);
          maxY = Math.max(maxY, (item.position?.y || 0) + 150);
      });
      const centerX = (minX + maxX) / 2;
      const centerY = (minY + maxY) / 2;
      containerRef.current.scrollTo({
          left: (centerX * zoom) - containerRef.current.clientWidth / 2,
          top: (centerY * zoom) - containerRef.current.clientHeight / 2,
          behavior: 'auto'
      });
  }, [mapItems, zoom]);

  const handleNodeDown = useCallback((e: React.PointerEvent, id: string) => {
      e.stopPropagation();
      
      if (linkingSourceId) {
          if (linkingSourceId !== id) {
              addLink(linkingSourceId, id);
              notify("Lien créé avec succès", "success");
          }
          setLinkingSourceId(null);
          return;
      }
      
      setSelectedId(id);
      const target = e.currentTarget as HTMLElement;
      const rect = target.getBoundingClientRect();
      target.setPointerCapture(e.pointerId);
      
      setDragOffset({ 
          x: (e.clientX - rect.left) / zoom, 
          y: (e.clientY - rect.top) / zoom 
      });
      
      const item = mapItems.find(i => i.id === id);
      if (item) setDraggingPos(item.position);
      setDraggingId(id);
  }, [linkingSourceId, addLink, zoom, notify, mapItems]);

  const handleGlobalPointerDown = (e: React.PointerEvent) => {
    activePointers.current.set(e.pointerId, { x: e.clientX, y: e.clientY });
    
    // Si on clique sur le fond (pas sur un nœud), on prépare le déplacement de la vue
    if (!draggingId && !linkingSourceId && activePointers.current.size === 1) {
        lastPanPos.current = { x: e.clientX, y: e.clientY };
        setIsPanning(true);
    }
  };

  const handleGlobalPointerMove = useCallback((e: React.PointerEvent) => {
      activePointers.current.set(e.pointerId, { x: e.clientX, y: e.clientY });

      // 1. GESTION DU ZOOM TACTILE (2 doigts)
      if (activePointers.current.size === 2) {
          const pointers = Array.from(activePointers.current.values()) as { x: number, y: number }[];
          const dist = Math.hypot(pointers[0].x - pointers[1].x, pointers[0].y - pointers[1].y);
          
          if (lastPinchDist.current !== null) {
              const delta = dist / lastPinchDist.current;
              setZoom(z => Math.min(MAX_ZOOM, Math.max(MIN_ZOOM, z * delta)));
          }
          lastPinchDist.current = dist;
          return;
      }

      // 2. GESTION DU DRAG D'UN NŒUD (1 doigt/souris sur un nœud)
      if (draggingId && containerRef.current && !linkingSourceId) {
          const containerRect = containerRef.current.getBoundingClientRect();
          const scrollLeft = containerRef.current.scrollLeft;
          const scrollTop = containerRef.current.scrollTop;
          const absoluteX = ((e.clientX - containerRect.left + scrollLeft) / zoom);
          const absoluteY = ((e.clientY - containerRect.top + scrollTop) / zoom);
          setDraggingPos({ x: absoluteX - dragOffset.x, y: absoluteY - dragOffset.y });
          return;
      }

      // 3. GESTION DU PANNING DE LA VUE (1 doigt/souris sur le fond)
      if (activePointers.current.size === 1 && !draggingId && lastPanPos.current && containerRef.current) {
          const dx = e.clientX - lastPanPos.current.x;
          const dy = e.clientY - lastPanPos.current.y;
          
          containerRef.current.scrollLeft -= dx;
          containerRef.current.scrollTop -= dy;
          
          lastPanPos.current = { x: e.clientX, y: e.clientY };
      }
  }, [draggingId, zoom, dragOffset, linkingSourceId]);

  const handleGlobalPointerUp = useCallback((e: React.PointerEvent) => {
    activePointers.current.delete(e.pointerId);
    
    if (activePointers.current.size < 2) {
        lastPinchDist.current = null;
    }
    if (activePointers.current.size === 0) {
        lastPanPos.current = null;
        setIsPanning(false);
    }

    if (draggingId && draggingPos) {
        updateItem(draggingId, { position: draggingPos });
    }
    setDraggingId(null);
    setDraggingPos(null);
  }, [draggingId, draggingPos, updateItem]);

  // AJOUT : Gestion de la molette pour le zoom sur PC
  const handleWheel = useCallback((e: WheelEvent) => {
      if (!activeMap) return;
      // On bloque le scroll par défaut pour le remplacer par le zoom
      e.preventDefault();
      const delta = e.deltaY > 0 ? 0.9 : 1.1;
      setZoom(z => Math.min(MAX_ZOOM, Math.max(MIN_ZOOM, z * delta)));
  }, [activeMap]);

  useEffect(() => {
      const container = containerRef.current;
      if (container) {
          // Utilisation de { passive: false } pour permettre e.preventDefault()
          container.addEventListener('wheel', handleWheel, { passive: false });
      }
      return () => {
          if (container) container.removeEventListener('wheel', handleWheel);
      };
  }, [handleWheel]);

  const getNodeCenter = (id: string) => {
      const item = mapItems.find(i => i.id === id);
      if (!item) return { x: 0, y: 0 };
      const config = NODE_TYPES_CONFIG[item.type] || NODE_TYPES_CONFIG[ItemType.MINDMAP_NODE];
      return { x: (item.position?.x || 0) + (config.width / 2), y: (item.position?.y || 0) + 50 };
  };

  const handleExportPDF = async () => {
    if (!canvasRef.current || isExporting) return;
    setIsExporting(true);
    notify("Export HD en cours...", "info");
    try {
        const originalZoom = zoom;
        setZoom(1);
        await new Promise(r => setTimeout(r, 500));
        let minX = CANVAS_SIZE, minY = CANVAS_SIZE, maxX = 0, maxY = 0;
        mapItems.forEach(item => {
            const config = NODE_TYPES_CONFIG[item.type] || NODE_TYPES_CONFIG[ItemType.MINDMAP_NODE];
            if (item.position) {
                minX = Math.min(minX, item.position.x); minY = Math.min(minY, item.position.y);
                maxX = Math.max(maxX, item.position.x + config.width); maxY = Math.max(maxY, item.position.y + 150);
            }
        });
        const p = 100; minX -= p; minY -= p; maxX += p; maxY += p;
        const width = maxX - minX; const height = maxY - minY;
        const canvas = await html2canvas(canvasRef.current, { backgroundColor: '#030712', scale: 2, useCORS: true, x: minX, y: minY, width, height });
        const imgData = canvas.toDataURL('image/jpeg', 0.95);
        const pdf = new jsPDF({ orientation: width > height ? 'l' : 'p', unit: 'px', format: [width, height] });
        pdf.addImage(imgData, 'JPEG', 0, 0, width, height);
        pdf.save(`Focus_MindMap_${activeMap?.name}.pdf`);
        setZoom(originalZoom);
        notify("Export réussi", "success");
    } catch (e) { notify("Erreur export", "error"); } finally { setIsExporting(false); }
  };

  useEffect(() => {
    setIsImmersive(!!activeMap);
    if (activeMap) setTimeout(handleRecenter, 200);
    return () => setIsImmersive(false);
  }, [activeMap, handleRecenter, setIsImmersive]);

  if (!activeMap) {
      return (
          <div className="h-full w-full p-8 animate-fade-in overflow-y-auto bg-background">
              {showPricing && <PricingModal onClose={() => setShowPricing(false)} />}
              <header className="mb-12 text-center">
                  <div className="w-24 h-24 bg-gradient-to-br from-primary to-secondary rounded-[2.5rem] mx-auto flex items-center justify-center shadow-2xl mb-8">
                      <IconMap className="w-12 h-12 text-white" />
                  </div>
                  <h2 className="text-4xl font-black text-slate-900 dark:text-white mb-2 tracking-tight">Atelier Visuel</h2>
                  <p className="text-slate-500 text-xs uppercase tracking-[0.4em] font-black opacity-50">Precision Mapping Engine</p>
              </header>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8 max-w-6xl mx-auto pb-20">
                  <div onClick={() => setActiveMap({ id: 'INBOX', name: 'Zone d\'Exploration', type: 'INBOX' })} className="group bg-surface border border-slate-200 dark:border-white/10 rounded-[3rem] p-10 cursor-pointer hover:border-primary transition-all shadow-sm hover:shadow-2xl text-center">
                      <IconLightbulb className="w-10 h-10 text-fuchsia-500 mx-auto mb-6" />
                      <h3 className="text-2xl font-black mb-3">Idées Libres</h3>
                      <p className="text-slate-500 text-sm mb-6">Capturez et connectez vos fulgurances.</p>
                      <span className="text-[10px] font-black uppercase py-2 px-4 bg-fuchsia-500/10 text-fuchsia-500 rounded-full">Gratuit</span>
                  </div>
                  {projects.map(p => (
                       <div key={p.id} onClick={() => isPro ? setActiveMap({ id: p.id, name: p.name, type: 'PROJECT' }) : setShowPricing(true)} className="group bg-surface border border-slate-200 dark:border-white/10 rounded-[3rem] p-10 cursor-pointer hover:border-primary transition-all shadow-sm hover:shadow-2xl relative">
                          <IconLayout className="w-10 h-10 text-primary mx-auto mb-6" />
                          <h3 className="text-2xl font-black mb-3 truncate text-center">{p.name}</h3>
                          <div className="flex items-center justify-between mt-6">
                            <span className="text-[10px] font-black uppercase py-2 px-4 bg-primary/10 text-primary rounded-full">Projet</span>
                            {!isPro && <IconSparkles className="w-5 h-5 text-amber-500" />}
                          </div>
                      </div>
                  ))}
              </div>
          </div>
      );
  }

  return (
    <div 
        className={`h-full w-full bg-[#030712] relative flex flex-col overflow-hidden animate-fade-in touch-none ${isPanning ? 'cursor-grabbing' : 'cursor-grab'}`} 
        onPointerDown={handleGlobalPointerDown}
        onPointerMove={handleGlobalPointerMove}
        onPointerUp={handleGlobalPointerUp}
        onPointerCancel={handleGlobalPointerUp}
    >
        <div className="absolute inset-0 opacity-[0.05] pointer-events-none" style={{ backgroundImage: `radial-gradient(circle at 2px 2px, #6366f1 1px, transparent 0)`, backgroundSize: '40px 40px' }} />
        
        {/* BARRE HAUTE */}
        <div className="absolute top-6 left-6 right-6 z-[200] flex items-center justify-between pointer-events-none">
            <button onPointerDown={(e) => { e.stopPropagation(); setActiveMap(null); }} className="pointer-events-auto bg-slate-900/90 backdrop-blur-2xl border border-white/10 rounded-2xl p-2 px-6 text-[10px] font-black uppercase tracking-widest text-white hover:bg-slate-800 transition-all">← Retour</button>
            <button onPointerDown={(e) => { e.stopPropagation(); handleExportPDF(); }} disabled={isExporting} className="pointer-events-auto bg-white text-slate-950 px-8 py-3 rounded-2xl text-[10px] font-black uppercase tracking-widest hover:scale-105 active:scale-95 transition-all">Export PDF</button>
        </div>

        {/* CONTRÔLES ZOOM - ÉLÉVATION MOBILE POUR EVITER NAV BAR */}
        <div className="absolute bottom-32 md:bottom-8 left-1/2 -translate-x-1/2 z-[200] flex items-center gap-2 bg-slate-900/90 backdrop-blur-2xl border border-white/10 p-2.5 rounded-2xl shadow-2xl pointer-events-auto">
            <button onPointerDown={(e) => { e.stopPropagation(); handleZoomOut(); }} className="p-2.5 text-slate-400 hover:text-white transition-colors"><IconMinus className="w-6 h-6" /></button>
            <span className="w-20 text-center text-[12px] font-mono font-black text-slate-400">{(zoom * 100).toFixed(0)}%</span>
            <button onPointerDown={(e) => { e.stopPropagation(); handleZoomIn(); }} className="p-2.5 text-slate-400 hover:text-white transition-colors"><IconPlus className="w-6 h-6" /></button>
            <div className="w-[1px] h-8 bg-white/10 mx-2" />
            <button onPointerDown={(e) => { e.stopPropagation(); handleRecenter(); }} className="p-2.5 text-primary hover:text-white transition-colors"><IconTarget className="w-6 h-6" /></button>
        </div>

        {/* TOOLBAR CREATION - ÉLÉVATION MOBILE */}
        <div className="absolute bottom-32 md:bottom-8 right-6 md:right-8 z-[200] flex flex-col gap-3 pointer-events-auto">
            <div className="flex flex-col gap-2 p-2.5 bg-slate-900/90 backdrop-blur-2xl border border-white/10 rounded-2xl shadow-2xl">
                {Object.entries(NODE_TYPES_CONFIG).map(([type, cfg]) => (
                    <button 
                        key={type}
                        onPointerDown={async (e) => {
                            e.stopPropagation();
                            if (linkingSourceId) return;
                            const scrollX = containerRef.current?.scrollLeft || 0;
                            const scrollY = containerRef.current?.scrollTop || 0;
                            await addItem({ title: `Nouveau`, type: type as ItemType, projectId: activeMap.type === 'PROJECT' ? activeMap.id : null, position: { x: (scrollX + window.innerWidth/2) / zoom, y: (scrollY + window.innerHeight/2) / zoom } });
                        }}
                        className="w-12 h-12 flex items-center justify-center rounded-xl hover:bg-white/10 transition-all group relative active:scale-90"
                    >
                        <span className="text-2xl group-hover:scale-125 transition-transform">{cfg.icon}</span>
                        <div className="absolute right-full mr-5 px-4 py-2 bg-slate-950 text-[10px] font-black uppercase tracking-[0.2em] text-white opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap rounded-xl pointer-events-none border border-white/5">{cfg.label}</div>
                    </button>
                ))}
            </div>
        </div>

        <div ref={containerRef} className="flex-1 overflow-hidden relative bg-transparent touch-none select-none">
            <div 
                ref={canvasRef} className="relative origin-top-left will-change-transform" 
                style={{ width: `${CANVAS_SIZE}px`, height: `${CANVAS_SIZE}px`, transform: `scale(${zoom})` }}
                onDoubleClick={async (e) => {
                    if (e.target !== e.currentTarget || linkingSourceId) return;
                    const rect = (e.currentTarget as HTMLElement).getBoundingClientRect();
                    await addItem({ title: 'Nouveau', type: ItemType.IDEA, projectId: activeMap.type === 'PROJECT' ? activeMap.id : null, position: { x: (e.clientX - rect.left) / zoom, y: (e.clientY - rect.top) / zoom } });
                }}
            >
                <svg className="absolute inset-0 w-full h-full pointer-events-none z-10 overflow-visible">
                    {mapLinks.map(link => {
                        const start = getNodeCenter(link.sourceId); const end = getNodeCenter(link.targetId);
                        const pathData = `M ${start.x} ${start.y} C ${start.x + 100} ${start.y}, ${end.x - 100} ${end.y}, ${end.x} ${end.y}`;
                        return (
                            <g key={link.id} className="group/link cursor-pointer pointer-events-auto" onClick={(e) => { e.stopPropagation(); deleteLink(link.id); }}>
                                <path d={pathData} stroke="transparent" strokeWidth="20" fill="none" />
                                <path d={pathData} stroke="rgba(139, 92, 246, 0.4)" strokeWidth="2.5" fill="none" className="opacity-60 animate-dash group-hover/link:stroke-red-500 group-hover/link:opacity-100 transition-all duration-300" />
                            </g>
                        );
                    })}
                </svg>

                {mapItems.map(item => (
                    <NodeComponent 
                        key={item.id} item={item} 
                        isSelected={selectedId === item.id} 
                        isLinkingMode={!!linkingSourceId}
                        isLinkingSource={linkingSourceId === item.id}
                        onDown={handleNodeDown} onUpdate={updateItem} onDelete={deleteItem} 
                        onLinkInitiate={(id: string) => { 
                            if (linkingSourceId === id) setLinkingSourceId(null);
                            else { setLinkingSourceId(id); notify("Sélectionnez la carte cible", "info"); }
                        }} 
                        onConvertToProject={handleConvertToProject}
                        showConvert={activeMap.type === 'INBOX'}
                    />
                ))}
            </div>
        </div>
        <style>{`
            @keyframes dash { to { stroke-dashoffset: -40; } } 
            .animate-dash { animation: dash 3s linear infinite; stroke-dasharray: 10 10; }
            .custom-scrollbar::-webkit-scrollbar { display: none; }
            .custom-scrollbar { -ms-overflow-style: none; scrollbar-width: none; }
        `}</style>
    </div>
  );
};

export default MindMapView;
