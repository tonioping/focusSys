
import React, { useState, useRef, useCallback, useMemo, memo, useEffect } from 'react';
import { Item, ItemState, ItemType, Link } from '../types';
import { IconUndo, IconPlus, IconMinus, IconMap, IconLayout, IconLightbulb, IconTarget, IconLink, IconCheckCircle, IconMoreHorizontal, IconSparkles, IconX } from '../components/ui/Icons';
import { useData } from '../context/DataContext';
import PricingModal from '../components/PricingModal';

// Imports pour l'export PDF via importmap
import { jsPDF } from 'jspdf';
import html2canvas from 'html2canvas';

const CANVAS_SIZE = 4000;
const MIN_ZOOM = 0.3;
const MAX_ZOOM = 2.0;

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

const NodeComponent = memo(({ item, isSelected, isLinkingMode, isLinkingSource, onDown, onUpdate, onDelete, onLinkInitiate }: any) => {
    const [showTypes, setShowTypes] = useState(false);
    const config = NODE_TYPES_CONFIG[item.type] || NODE_TYPES_CONFIG[ItemType.MINDMAP_NODE];

    const handleTypeChange = (newType: ItemType) => {
        onUpdate(item.id, { type: newType });
        setShowTypes(false);
    };

    // Si on est en mode liaison et qu'on n'est PAS la source, on devient une cible géante
    const handleNodeClick = (e: React.PointerEvent) => {
        if (isLinkingMode) {
            e.stopPropagation();
            onDown(e, item.id);
        }
    };

    return (
        <div
            onPointerDown={(e) => isLinkingMode ? handleNodeClick(e) : onDown(e, item.id)}
            className={`absolute flex flex-col backdrop-blur-xl border rounded-2xl shadow-2xl transition-all duration-200 group will-change-transform ${
                isLinkingSource 
                ? 'ring-4 ring-fuchsia-500 scale-[1.05] z-[60] border-fuchsia-400 shadow-fuchsia-500/50'
                : isLinkingMode
                ? 'ring-2 ring-fuchsia-500/40 scale-[1.02] z-50 cursor-pointer border-fuchsia-500/50 hover:bg-fuchsia-500/10'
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
                    <button 
                        onPointerDown={(e) => { 
                            e.stopPropagation(); 
                            if (isLinkingMode && !isLinkingSource) {
                                // Si on clique sur l'icône lien d'une cible potentielle, on valide le lien quand même
                                onDown(e, item.id);
                            } else {
                                onLinkInitiate(item.id); 
                            }
                        }} 
                        className={`p-1.5 rounded-lg transition-all ${isLinkingSource ? 'bg-fuchsia-500 text-white animate-pulse' : 'text-white/40 hover:text-white hover:bg-white/10'}`}
                        title={isLinkingSource ? "Sélectionnez une cible" : "Lier à un autre nœud"}
                    >
                        <IconLink className="w-4 h-4" />
                    </button>
                    {!isLinkingMode && (
                        <button 
                            onPointerDown={(e) => { e.stopPropagation(); onDelete(item.id); }} 
                            className="p-1.5 text-white/40 hover:text-red-400 hover:bg-red-500/10 rounded-lg transition-colors" 
                            title="Supprimer"
                        >
                            <IconUndo className="w-4 h-4 rotate-45" />
                        </button>
                    )}
                </div>
            </div>

            <div className={`p-4 ${isLinkingMode ? 'pointer-events-none' : ''}`}>
                {isLinkingMode && !isLinkingSource ? (
                    <div className="py-2 text-center">
                        <span className="text-[10px] font-black uppercase tracking-widest text-fuchsia-400 animate-pulse">Cliquer pour lier</span>
                    </div>
                ) : (
                    <textarea 
                        rows={item.type === ItemType.MINDMAP_NODE ? 3 : 2} 
                        className={`w-full bg-transparent border-none text-[14px] font-bold focus:outline-none resize-none placeholder-white/20 text-white leading-relaxed`} 
                        value={item.title} 
                        placeholder="Tapez quelque chose..." 
                        onChange={(e) => onUpdate(item.id, { title: e.target.value })} 
                        onPointerDown={(e) => e.stopPropagation()} 
                    />
                )}
            </div>
        </div>
    );
});

const MindMapView: React.FC = () => {
  const { items: allItems, links: allLinks, projects, addItem, updateItem, deleteItem, addLink, deleteLink, notify, setIsImmersive, plan } = useData();
  const [activeMap, setActiveMap] = useState<MapContext | null>(null);
  const [zoom, setZoom] = useState(1);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  
  const [draggingId, setDraggingId] = useState<string | null>(null);
  const [draggingPos, setDraggingPos] = useState<{x: number, y: number} | null>(null);
  const [dragOffset, setDragOffset] = useState({ x: 0, y: 0 });
  
  const [linkingSourceId, setLinkingSourceId] = useState<string | null>(null);
  
  const [isExporting, setIsExporting] = useState(false);
  const [showPricing, setShowPricing] = useState(false);
  
  const containerRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLDivElement>(null);

  const isPro = plan === 'PRO';

  const itemCounts = useMemo(() => {
      const counts: Record<string, number> = { 'INBOX': 0 };
      allItems.forEach(i => {
          if ([ItemType.MINDMAP_NODE, ItemType.IDEA, ItemType.TASK, ItemType.DECISION, ItemType.NOTE].includes(i.type)) {
              if (i.position) {
                  const key = i.projectId || 'INBOX';
                  counts[key] = (counts[key] || 0) + 1;
              }
          }
      });
      return counts;
  }, [allItems]);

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
          behavior: 'smooth'
      });
  }, [mapItems, zoom]);

  const handleNodeDown = useCallback((e: React.PointerEvent, id: string) => {
      e.stopPropagation();
      
      // LOGIQUE DE LIAISON : Si une source est active, n'importe quel clic sur une AUTRE carte valide le lien
      if (linkingSourceId) {
          if (linkingSourceId !== id) {
              addLink(linkingSourceId, id);
              notify("Lien créé avec succès", "success");
              setLinkingSourceId(null);
          } else {
              // Si on reclique sur la source, on annule juste le mode
              setLinkingSourceId(null);
          }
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
      if (item) {
          setDraggingPos(item.position);
      }
      setDraggingId(id);
  }, [linkingSourceId, addLink, zoom, notify, mapItems]);

  const handleNodeMove = useCallback((e: React.PointerEvent) => {
      if (!draggingId || !containerRef.current || linkingSourceId) return;

      const containerRect = containerRef.current.getBoundingClientRect();
      const scrollLeft = containerRef.current.scrollLeft;
      const scrollTop = containerRef.current.scrollTop;
      
      const absoluteX = ((e.clientX - containerRect.left + scrollLeft) / zoom);
      const absoluteY = ((e.clientY - containerRect.top + scrollTop) / zoom);
      
      setDraggingPos({ 
          x: absoluteX - dragOffset.x, 
          y: absoluteY - dragOffset.y 
      });
  }, [draggingId, zoom, dragOffset, linkingSourceId]);

  const handleNodeUp = useCallback(() => {
    if (draggingId && draggingPos) {
        updateItem(draggingId, { position: draggingPos });
    }
    setDraggingId(null);
    setDraggingPos(null);
  }, [draggingId, draggingPos, updateItem]);

  const getPath = (start: {x: number, y: number}, end: {x: number, y: number}) => {
      return `M ${start.x} ${start.y} C ${start.x + 100} ${start.y}, ${end.x - 100} ${end.y}, ${end.x} ${end.y}`;
  };

  const getNodeCenter = (id: string) => {
      const item = mapItems.find(i => i.id === id);
      if (!item) return { x: 0, y: 0 };
      const config = NODE_TYPES_CONFIG[item.type] || NODE_TYPES_CONFIG[ItemType.MINDMAP_NODE];
      return { x: (item.position?.x || 0) + (config.width / 2), y: (item.position?.y || 0) + 50 };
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
    notify("Export HD en cours...", "info");
    try {
        const originalZoom = zoom;
        setZoom(1);
        await new Promise(resolve => setTimeout(resolve, 500));
        
        let minX = CANVAS_SIZE, minY = CANVAS_SIZE, maxX = 0, maxY = 0;
        mapItems.forEach(item => {
            const config = NODE_TYPES_CONFIG[item.type] || NODE_TYPES_CONFIG[ItemType.MINDMAP_NODE];
            if (item.position) {
                minX = Math.min(minX, item.position.x);
                minY = Math.min(minY, item.position.y);
                maxX = Math.max(maxX, item.position.x + config.width);
                maxY = Math.max(maxY, item.position.y + 150);
            }
        });

        const padding = 100;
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

        const imgData = canvas.toDataURL('image/jpeg', 0.95);
        const pdf = new jsPDF({ 
            orientation: width > height ? 'l' : 'p', 
            unit: 'px', 
            format: [width, height] 
        });
        
        pdf.addImage(imgData, 'JPEG', 0, 0, width, height);
        pdf.save(`Focus_MindMap_${activeMap?.name.replace(/\s+/g, '_')}.pdf`);
        setZoom(originalZoom);
        notify("Mind Map exportée avec succès", "success");
    } catch (e) { 
        notify("Erreur lors de l'export", "error"); 
    } finally { 
        setIsExporting(false); 
    }
  };

  const enterMap = (map: MapContext) => {
      if (!isPro && map.type === 'PROJECT') {
          setShowPricing(true);
          return;
      }
      setActiveMap(map);
  }

  useEffect(() => {
    setIsImmersive(!!activeMap);
    if (activeMap) {
        setTimeout(handleRecenter, 200);
    }
    return () => setIsImmersive(false);
  }, [activeMap, handleRecenter, setIsImmersive]);

  if (!activeMap) {
      return (
          <div className="h-full w-full p-8 animate-fade-in overflow-y-auto bg-background">
              {showPricing && <PricingModal onClose={() => setShowPricing(false)} />}
              <header className="mb-12 text-center">
                  <div className="w-24 h-24 bg-gradient-to-br from-primary to-secondary rounded-[2.5rem] mx-auto flex items-center justify-center shadow-2xl shadow-primary/20 mb-8 transform hover:scale-105 transition-transform">
                      <IconMap className="w-12 h-12 text-white" />
                  </div>
                  <h2 className="text-4xl font-black text-slate-900 dark:text-white mb-2 tracking-tight">Atelier Visuel</h2>
                  <p className="text-slate-500 text-xs uppercase tracking-[0.4em] font-black opacity-50">Precision Mapping Engine</p>
              </header>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8 max-w-6xl mx-auto pb-20">
                  <div onClick={() => enterMap({ id: 'INBOX', name: 'Zone d\'Exploration', type: 'INBOX' })} className="group bg-surface border border-slate-200 dark:border-white/10 rounded-[3rem] p-10 cursor-pointer hover:border-primary transition-all shadow-sm hover:shadow-2xl">
                      <div className="w-14 h-14 bg-fuchsia-500/10 rounded-2xl flex items-center justify-center mb-8 group-hover:scale-110 transition-transform">
                        <IconLightbulb className="w-7 h-7 text-fuchsia-500" />
                      </div>
                      <h3 className="text-2xl font-black mb-3 text-slate-900 dark:text-white">Idées Libres</h3>
                      <p className="text-slate-500 text-sm mb-8 leading-relaxed font-medium">Capturez et connectez vos fulgurances avant qu'elles ne s'évaporent.</p>
                      <span className="text-[10px] font-black uppercase tracking-[0.2em] py-2 px-4 bg-fuchsia-500/10 text-fuchsia-500 rounded-full">{itemCounts['INBOX'] || 0} nœuds actifs</span>
                  </div>

                  {projects.map(p => (
                       <div key={p.id} onClick={() => enterMap({ id: p.id, name: p.name, type: 'PROJECT' })} className="group relative bg-surface border border-slate-200 dark:border-white/10 rounded-[3rem] p-10 cursor-pointer hover:border-primary transition-all shadow-sm hover:shadow-2xl overflow-hidden">
                          {!isPro && (
                              <div className="absolute top-6 right-6 text-amber-500">
                                  <IconSparkles className="w-6 h-6 animate-pulse" />
                              </div>
                          )}
                          <div className="w-14 h-14 bg-primary/10 rounded-2xl flex items-center justify-center mb-8 group-hover:scale-110 transition-transform">
                            <IconLayout className="w-7 h-7 text-primary" />
                          </div>
                          <h3 className="text-2xl font-black mb-3 truncate text-slate-900 dark:text-white">{p.name}</h3>
                          <p className="text-slate-500 text-sm mb-8 leading-relaxed font-medium">Architecture structurée et visuelle de votre projet de production.</p>
                          <div className="flex items-center justify-between">
                            <span className="text-[10px] font-black uppercase tracking-[0.2em] py-2 px-4 bg-primary/10 text-primary rounded-full">{itemCounts[p.id] || 0} nœuds actifs</span>
                            {!isPro && <span className="text-[9px] font-black uppercase text-amber-500 tracking-widest border border-amber-500/20 px-3 py-1 rounded-full">Pro requis</span>}
                          </div>
                      </div>
                  ))}
              </div>
          </div>
      );
  }

  return (
    <div className="h-full w-full bg-[#030712] relative flex flex-col overflow-hidden animate-fade-in touch-none" onPointerUp={handleNodeUp} onPointerMove={handleNodeMove}>
        <div className="absolute inset-0 opacity-[0.05] pointer-events-none" 
            style={{ backgroundImage: `radial-gradient(circle at 2px 2px, #6366f1 1px, transparent 0)`, backgroundSize: '40px 40px' }} 
        />
        
        <div className="absolute top-8 left-8 right-8 z-[200] flex items-center justify-between pointer-events-none">
            <div className="flex items-center gap-4 pointer-events-auto">
                <button onPointerDown={(e) => { e.stopPropagation(); setActiveMap(null); }} className="bg-slate-900/90 backdrop-blur-2xl border border-white/10 rounded-2xl p-2 px-6 shadow-2xl flex items-center gap-2 text-[10px] font-black uppercase tracking-widest text-white hover:bg-slate-800 transition-all active:scale-95">← Retour</button>
                <div className="bg-slate-900/90 backdrop-blur-2xl border border-white/10 rounded-2xl px-8 py-3 shadow-2xl">
                    <h4 className="text-[11px] font-black uppercase tracking-[0.3em] text-primary truncate max-w-[200px] md:max-w-none">{activeMap.name}</h4>
                </div>
            </div>
            <div className="flex items-center gap-4 pointer-events-auto">
                {linkingSourceId && (
                    <button onClick={() => setLinkingSourceId(null)} className="bg-fuchsia-500 text-white px-5 py-3 rounded-2xl shadow-2xl text-[10px] font-black uppercase tracking-widest animate-pulse border border-white/20">
                        Annuler la liaison
                    </button>
                )}
                <button onPointerDown={(e) => { e.stopPropagation(); handleExportPDF(); }} disabled={isExporting} className="bg-white text-slate-950 px-8 py-3 rounded-2xl shadow-2xl text-[10px] font-black uppercase tracking-widest hover:scale-105 active:scale-95 transition-all flex items-center gap-2 relative">
                    {isExporting ? <div className="w-4 h-4 border-2 border-slate-950/20 border-t-slate-950 rounded-full animate-spin" /> : <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="7 10 12 15 17 10"/><line x1="12" x2="12" y1="15" y2="3"/></svg>}
                    <span>Export PDF</span>
                </button>
            </div>
        </div>

        <div className="absolute bottom-8 left-1/2 -translate-x-1/2 z-[200] flex items-center gap-2 bg-slate-900/90 backdrop-blur-2xl border border-white/10 p-2.5 rounded-2xl shadow-2xl pointer-events-auto">
            <button onPointerDown={(e) => { e.stopPropagation(); handleZoomOut(); }} className="p-2.5 text-slate-400 hover:text-white transition-colors" title="Zoom Arrière"><IconMinus className="w-6 h-6" /></button>
            <span className="w-20 text-center text-[12px] font-mono font-black text-slate-400">{(zoom * 100).toFixed(0)}%</span>
            <button onPointerDown={(e) => { e.stopPropagation(); handleZoomIn(); }} className="p-2.5 text-slate-400 hover:text-white transition-colors" title="Zoom Avant"><IconPlus className="w-6 h-6" /></button>
            <div className="w-[1px] h-8 bg-white/10 mx-2" />
            <button onPointerDown={(e) => { e.stopPropagation(); handleRecenter(); }} className="p-2.5 text-primary hover:text-white transition-colors" title="Recentrer"><IconTarget className="w-6 h-6" /></button>
        </div>

        <div className="absolute bottom-8 right-8 z-[200] flex flex-col gap-3 pointer-events-auto">
            <div className="flex flex-col gap-2 p-2.5 bg-slate-900/90 backdrop-blur-2xl border border-white/10 rounded-2xl shadow-2xl">
                {Object.entries(NODE_TYPES_CONFIG).map(([type, cfg]) => (
                    <button 
                        key={type}
                        onPointerDown={async (e) => {
                            e.stopPropagation();
                            if (linkingSourceId) return; // Bloquer création en mode lien
                            const scrollX = containerRef.current?.scrollLeft || 0;
                            const scrollY = containerRef.current?.scrollTop || 0;
                            await addItem({
                                title: `Nouveau ${cfg.label}`,
                                type: type as ItemType,
                                projectId: activeMap.type === 'PROJECT' ? activeMap.id : null,
                                position: { x: (scrollX + window.innerWidth/2) / zoom, y: (scrollY + window.innerHeight/2) / zoom }
                            });
                        }}
                        className="w-12 h-12 flex items-center justify-center rounded-xl hover:bg-white/10 transition-all group relative active:scale-90"
                    >
                        <span className="text-2xl group-hover:scale-125 transition-transform">{cfg.icon}</span>
                        <div className="absolute right-full mr-5 px-4 py-2 bg-slate-950 text-[10px] font-black uppercase tracking-[0.2em] text-white opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap rounded-xl pointer-events-none shadow-2xl border border-white/5">
                            Créer {cfg.label}
                        </div>
                    </button>
                ))}
            </div>
        </div>

        <div 
            ref={containerRef} 
            className="flex-1 overflow-auto relative custom-scrollbar bg-transparent scroll-smooth touch-none"
        >
            <div 
                ref={canvasRef} className="relative origin-top-left" 
                style={{ width: `${CANVAS_SIZE}px`, height: `${CANVAS_SIZE}px`, transform: `scale(${zoom})` }}
                onDoubleClick={async (e) => {
                    if (e.target !== e.currentTarget || linkingSourceId) return;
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
                <svg className="absolute inset-0 w-full h-full pointer-events-none z-10 overflow-visible">
                    <defs>
                        <linearGradient id="linkGradient" x1="0%" y1="0%" x2="100%" y2="0%">
                            <stop offset="0%" stopColor="rgba(217, 70, 239, 0.4)" />
                            <stop offset="100%" stopColor="rgba(168, 85, 247, 0.4)" />
                        </linearGradient>
                    </defs>
                    {mapLinks.map(link => {
                        const start = getNodeCenter(link.sourceId);
                        const end = getNodeCenter(link.targetId);
                        const pathData = getPath(start, end);
                        return (
                            <g key={link.id} className="group/link cursor-pointer pointer-events-auto" onClick={(e) => { e.stopPropagation(); handleLinkDelete(link.id); }}>
                                <path d={pathData} stroke="transparent" strokeWidth="20" fill="none" />
                                <path d={pathData} stroke="url(#linkGradient)" strokeWidth="2.5" fill="none" className="opacity-60 animate-dash group-hover/link:stroke-red-500 group-hover/link:opacity-100 group-hover/link:stroke-solid transition-all duration-300" />
                            </g>
                        );
                    })}
                </svg>

                {mapItems.map(item => (
                    <NodeComponent 
                        key={item.id} 
                        item={item} 
                        isSelected={selectedId === item.id} 
                        isLinkingMode={!!linkingSourceId}
                        isLinkingSource={linkingSourceId === item.id}
                        onDown={handleNodeDown} 
                        onUpdate={updateItem} 
                        onDelete={deleteItem} 
                        onLinkInitiate={(id: string) => { 
                            if (linkingSourceId === id) setLinkingSourceId(null);
                            else {
                                setLinkingSourceId(id); 
                                notify("Mode liaison : Cliquez n'importe où sur une autre carte", "info"); 
                            }
                        }} 
                    />
                ))}
            </div>
        </div>
        <style>{`
            @keyframes dash { to { stroke-dashoffset: -40; } } 
            .animate-dash { animation: dash 3s linear infinite; stroke-dasharray: 10 10; } 
            .group-hover\/link\:stroke-solid { stroke-dasharray: none !important; stroke-width: 4px !important; }
            .touch-none { touch-action: none !important; }
        `}</style>
    </div>
  );
};

export default MindMapView;
