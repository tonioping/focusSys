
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
    [ItemType.IDEA]: { icon: '💡', label: 'Idée', gradient: 'from-violet-600/20 to-violet-900/40', border: 'border-violet-500/30', text: 'text-violet-200', width: 180 },
    [ItemType.TASK]: { icon: '✓', label: 'Tâche', gradient: 'from-emerald-600/20 to-emerald-900/40', border: 'border-emerald-500/30', text: 'text-emerald-200', width: 180 },
    [ItemType.MINDMAP_NODE]: { icon: '📁', label: 'Projet', gradient: 'from-blue-600/20 to-blue-900/40', border: 'border-blue-500/30', text: 'text-blue-200', width: 240 },
    [ItemType.NOTE]: { icon: '📝', label: 'Note', gradient: 'from-amber-600/20 to-amber-900/40', border: 'border-amber-500/30', text: 'text-amber-200', width: 160 },
    [ItemType.DECISION]: { icon: '🤔', label: 'Décision', gradient: 'from-orange-600/20 to-orange-900/40', border: 'border-orange-500/30', text: 'text-orange-200', width: 180 }
};

const NodeComponent = memo(({ item, isSelected, isLinkingSource, onDown, onUpdate, onDelete, onLinkInitiate }: any) => {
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
            className={`absolute flex flex-col backdrop-blur-xl border rounded-2xl shadow-2xl transition-all duration-300 group will-change-transform ${
                isLinkingSource 
                ? 'ring-4 ring-fuchsia-500 scale-[1.05] z-[60] border-fuchsia-400 shadow-fuchsia-500/40'
                : isSelected 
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
                            <div className="absolute top-8 left-0 w-32 bg-slate-900 border border-white/10 rounded-xl shadow-2xl z-[70] overflow-hidden animate-slide-up">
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
                
                {/* Actions toujours visibles sur mobile pour ergonomie tactile */}
                <div className="flex items-center gap-1 md:opacity-0 md:group-hover:opacity-100 transition-opacity">
                    <button 
                        onPointerDown={(e) => { e.stopPropagation(); onLinkInitiate(item.id); }} 
                        className={`p-1.5 rounded-lg transition-colors ${isLinkingSource ? 'bg-fuchsia-500 text-white' : 'text-white/40 hover:text-white hover:bg-white/10'}`}
                        title="Lier (Sélectionner la cible ensuite)"
                    >
                        <IconLink className="w-3.5 h-3.5" />
                    </button>
                    <button 
                        onPointerDown={(e) => { e.stopPropagation(); onDelete(item.id); }} 
                        className="p-1.5 text-white/40 hover:text-red-400 hover:bg-red-500/10 rounded-lg transition-colors" 
                        title="Supprimer"
                    >
                        <IconUndo className="w-3.5 h-3.5 rotate-45" />
                    </button>
                </div>
            </div>

            <div className="p-3">
                <textarea 
                    rows={item.type === ItemType.MINDMAP_NODE ? 3 : 2} 
                    className={`w-full bg-transparent border-none text-[13px] font-bold focus:outline-none resize-none placeholder-white/20 text-white leading-relaxed pointer-events-auto`} 
                    value={item.title} 
                    placeholder="Contenu..." 
                    onChange={(e) => onUpdate(item.id, { title: e.target.value })} 
                    onPointerDown={(e) => e.stopPropagation()} 
                />
            </div>
        </div>
    );
});

const MindMapView: React.FC = () => {
  const { items: allItems, links: allLinks, projects, addItem, updateItem, deleteItem, addLink, deleteLink, notify, setIsImmersive, plan } = useData();
  const [activeMap, setActiveMap] = useState<MapContext | null>(null);
  const [zoom, setZoom] = useState(1);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  
  // États de déplacement optimisés
  const [draggingId, setDraggingId] = useState<string | null>(null);
  const [draggingPos, setDraggingPos] = useState<{x: number, y: number} | null>(null);
  
  // États de liaison "Click-to-Link"
  const [linkingSourceId, setLinkingSourceId] = useState<string | null>(null);
  
  const [dragOffset, setDragOffset] = useState({ x: 0, y: 0 });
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

  const handleNodeDown = useCallback((e: React.PointerEvent, id: string) => {
      e.stopPropagation();
      
      // LOGIQUE DE LIAISON SIMPLIFIÉE : Clic Source -> Clic Cible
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
      
      // Capture du pointeur pour un drag fluide hors limites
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
      if (!draggingId || !containerRef.current) return;

      const containerRect = containerRef.current.getBoundingClientRect();
      const scrollLeft = containerRef.current.scrollLeft;
      const scrollTop = containerRef.current.scrollTop;
      
      const absoluteX = ((e.clientX - containerRect.left + scrollLeft) / zoom);
      const absoluteY = ((e.clientY - containerRect.top + scrollTop) / zoom);
      
      // Mise à jour de la position locale SEULEMENT (pour la fluidité extrême)
      setDraggingPos({ 
          x: absoluteX - dragOffset.x, 
          y: absoluteY - dragOffset.y 
      });
  }, [draggingId, zoom, dragOffset]);

  const handleNodeUp = useCallback(() => {
    // Sauvegarde en base de données seulement au relâchement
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
    notify("Préparation de l'export HD...", "info");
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
        pdf.save(`MindMap_${activeMap?.name.replace(/\s+/g, '_')}.pdf`);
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
        setTimeout(handleRecenter, 100);
    }
    return () => setIsImmersive(false);
  }, [activeMap, handleRecenter, setIsImmersive]);

  if (!activeMap) {
      return (
          <div className="h-full w-full p-8 animate-fade-in overflow-y-auto bg-background">
              {showPricing && <PricingModal onClose={() => setShowPricing(false)} />}
              <header className="mb-12 text-center">
                  <div className="w-20 h-20 bg-gradient-to-br from-primary to-secondary rounded-3xl mx-auto flex items-center justify-center shadow-xl shadow-primary/20 mb-6">
                      <IconMap className="w-10 h-10 text-white" />
                  </div>
                  <h2 className="text-4xl font-black text-slate-900 dark:text-white mb-2 tracking-tight">Atelier Visuel</h2>
                  <p className="text-slate-500 text-sm uppercase tracking-widest font-bold">Cartographiez vos ambitions</p>
              </header>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8 max-w-6xl mx-auto pb-20">
                  <div onClick={() => enterMap({ id: 'INBOX', name: 'Zone d\'Exploration', type: 'INBOX' })} className="group bg-surface border border-slate-200 dark:border-white/10 rounded-[2rem] p-8 cursor-pointer hover:border-primary transition-all shadow-sm hover:shadow-2xl">
                      <div className="w-12 h-12 bg-fuchsia-500/10 rounded-2xl flex items-center justify-center mb-6 group-hover:scale-110 transition-transform">
                        <IconLightbulb className="w-6 h-6 text-fuchsia-500" />
                      </div>
                      <h3 className="text-2xl font-bold mb-2 text-slate-900 dark:text-white">Idées Libres</h3>
                      <p className="text-slate-500 text-sm mb-6 leading-relaxed">Votre carte mentale par défaut pour le brainstorming rapide.</p>
                      <span className="text-xs font-mono font-bold py-1 px-3 bg-fuchsia-500/10 text-fuchsia-500 rounded-full">{itemCounts['INBOX'] || 0} nœuds</span>
                  </div>

                  {projects.map(p => (
                       <div key={p.id} onClick={() => enterMap({ id: p.id, name: p.name, type: 'PROJECT' })} className="group relative bg-surface border border-slate-200 dark:border-white/10 rounded-[2rem] p-8 cursor-pointer hover:border-primary transition-all shadow-sm hover:shadow-2xl overflow-hidden">
                          {!isPro && (
                              <div className="absolute top-4 right-4 text-amber-500">
                                  <IconSparkles className="w-5 h-5" />
                              </div>
                          )}
                          <div className="w-12 h-12 bg-primary/10 rounded-2xl flex items-center justify-center mb-6 group-hover:scale-110 transition-transform">
                            <IconLayout className="w-6 h-6 text-primary" />
                          </div>
                          <h3 className="text-2xl font-bold mb-2 truncate text-slate-900 dark:text-white">{p.name}</h3>
                          <p className="text-slate-500 text-sm mb-6 leading-relaxed">Visualisation structurée du projet.</p>
                          <div className="flex items-center justify-between">
                            <span className="text-xs font-mono font-bold py-1 px-3 bg-primary/10 text-primary rounded-full">{itemCounts[p.id] || 0} nœuds</span>
                            {!isPro && <span className="text-[10px] font-black uppercase text-amber-500 tracking-widest">Abonnement Pro requis</span>}
                          </div>
                      </div>
                  ))}
              </div>
          </div>
      );
  }

  return (
    <div className="h-full w-full bg-[#0B1120] relative flex flex-col overflow-hidden animate-fade-in touch-none" onPointerUp={handleNodeUp} onPointerMove={handleNodeMove}>
        <div className="absolute inset-0 opacity-[0.07] pointer-events-none" 
            style={{ backgroundImage: `radial-gradient(circle at 2px 2px, #4f46e5 1px, transparent 0)`, backgroundSize: '40px 40px' }} 
        />
        
        {/* BARRE SUPÉRIEURE - FIXE */}
        <div className="absolute top-6 left-6 right-6 z-[200] flex items-center justify-between pointer-events-none">
            <div className="flex items-center gap-4 pointer-events-auto">
                <button onPointerDown={(e) => { e.stopPropagation(); setActiveMap(null); }} className="bg-slate-900/90 backdrop-blur-xl border border-white/10 rounded-2xl p-2 px-5 shadow-2xl flex items-center gap-2 text-[10px] font-black uppercase tracking-widest text-white hover:bg-slate-800 transition-all active:scale-95">← Quitter l'atelier</button>
                <div className="bg-slate-900/90 backdrop-blur-xl border border-white/10 rounded-2xl px-6 py-2.5 shadow-2xl">
                    <h4 className="text-[10px] font-black uppercase tracking-[0.2em] text-primary truncate max-w-[120px] md:max-w-none">{activeMap.name}</h4>
                </div>
            </div>
            <div className="flex items-center gap-3 pointer-events-auto">
                <button onPointerDown={(e) => { e.stopPropagation(); handleExportPDF(); }} disabled={isExporting} className="bg-white text-slate-950 px-6 py-2.5 rounded-2xl shadow-2xl text-[10px] font-black uppercase tracking-widest hover:scale-105 active:scale-95 transition-all flex items-center gap-2 relative">
                    {isExporting ? <div className="w-3 h-3 border-2 border-slate-950/20 border-t-slate-950 rounded-full animate-spin" /> : <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="7 10 12 15 17 10"/><line x1="12" x2="12" y1="15" y2="3"/></svg>}
                    <span>{isExporting ? "Génération..." : "Export PDF"}</span>
                </button>
            </div>
        </div>

        {/* CONTRÔLES BAS - FIXES */}
        <div className="absolute bottom-6 left-1/2 -translate-x-1/2 z-[200] flex items-center gap-1 bg-slate-900/90 backdrop-blur-xl border border-white/10 p-2 rounded-2xl shadow-2xl pointer-events-auto">
            <button onPointerDown={(e) => { e.stopPropagation(); handleZoomOut(); }} className="p-2 text-slate-400 hover:text-white transition-colors" title="Zoom Arrière"><IconMinus className="w-5 h-5" /></button>
            <span className="w-16 text-center text-[10px] font-mono font-bold text-slate-400">{(zoom * 100).toFixed(0)}%</span>
            <button onPointerDown={(e) => { e.stopPropagation(); handleZoomIn(); }} className="p-2 text-slate-400 hover:text-white transition-colors" title="Zoom Avant"><IconPlus className="w-5 h-5" /></button>
            <div className="w-[1px] h-6 bg-white/10 mx-2" />
            <button onPointerDown={(e) => { e.stopPropagation(); handleRecenter(); }} className="p-2 text-primary hover:text-white transition-colors" title="Recentrer la carte"><IconTarget className="w-5 h-5" /></button>
        </div>

        {/* TOOLBAR CRÉATION - FIXE */}
        <div className="absolute bottom-6 right-6 z-[200] flex flex-col gap-2 pointer-events-auto">
            <div className="flex flex-col gap-1.5 p-2 bg-slate-900/90 backdrop-blur-xl border border-white/10 rounded-2xl shadow-2xl">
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
                        className="w-11 h-11 flex items-center justify-center rounded-xl hover:bg-white/10 transition-all group relative active:scale-90"
                    >
                        <span className="text-xl group-hover:scale-125 transition-transform">{cfg.icon}</span>
                        <div className="absolute right-full mr-4 px-3 py-1.5 bg-slate-950 text-[8px] font-black uppercase tracking-widest text-white opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap rounded-lg pointer-events-none shadow-xl border border-white/5">
                            {cfg.label}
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
                <svg className="absolute inset-0 w-full h-full pointer-events-none z-10 overflow-visible">
                    {mapLinks.map(link => {
                        const start = getNodeCenter(link.sourceId);
                        const end = getNodeCenter(link.targetId);
                        const pathData = getPath(start, end);
                        return (
                            <g key={link.id} className="group/link cursor-pointer pointer-events-auto" onClick={(e) => { e.stopPropagation(); handleLinkDelete(link.id); }}>
                                <path d={pathData} stroke="transparent" strokeWidth="15" fill="none" />
                                <path d={pathData} stroke="white" strokeWidth="2" fill="none" strokeDasharray="8 4" className="opacity-40 animate-dash group-hover/link:stroke-red-500 group-hover/link:opacity-100 group-hover/link:stroke-solid transition-all duration-200" />
                            </g>
                        );
                    })}
                </svg>

                {mapItems.map(item => (
                    <NodeComponent 
                        key={item.id} 
                        item={item} 
                        isSelected={selectedId === item.id} 
                        isLinkingSource={linkingSourceId === item.id}
                        onDown={handleNodeDown} 
                        onUpdate={updateItem} 
                        onDelete={deleteItem} 
                        onLinkInitiate={(id: string) => { 
                            setLinkingSourceId(id); 
                            notify("Source sélectionnée. Cliquez sur une autre carte pour lier.", "info"); 
                        }} 
                    />
                ))}
            </div>
        </div>
        <style>{`
            @keyframes dash { to { stroke-dashoffset: -24; } } 
            .animate-dash { animation: dash 2s linear infinite; } 
            .group-hover\/link\:stroke-solid { stroke-dasharray: none !important; }
            .touch-none { touch-action: none !important; }
        `}</style>
    </div>
  );
};

export default MindMapView;
