
import React, { useState, useRef, useCallback, useMemo, memo } from 'react';
import { Item, ItemState, ItemType, Link } from '../types';
import { IconUndo, IconPlus, IconMinus, IconMap, IconLayout, IconLightbulb, IconTarget, IconLink, IconCheckCircle } from '../components/ui/Icons';
import { useData } from '../context/DataContext';

// Imports pour l'export PDF
import { jsPDF } from 'https://esm.sh/jspdf@2.5.1';
import html2canvas from 'https://esm.sh/html2canvas@1.4.1';

const CANVAS_SIZE = 4000;
const NODE_WIDTH = 180;
const NODE_HEIGHT = 80;
const MIN_ZOOM = 0.4;
const MAX_ZOOM = 2.0;

interface MapContext {
    id: string;
    name: string;
    type: 'INBOX' | 'PROJECT';
}

const NodeComponent = memo(({ item, isSelected, onDown, onUpdate, onDelete, onLink, onConvert }: any) => {
    return (
        <div
            onPointerDown={(e) => onDown(e, item.id)}
            data-node-id={item.id}
            className={`absolute flex flex-col backdrop-blur-xl border rounded-xl shadow-xl transition-shadow duration-200 group ${
                isSelected 
                ? 'bg-white dark:bg-slate-800 border-primary ring-2 ring-primary/30 z-50 shadow-primary/20' 
                : 'bg-white/80 dark:bg-slate-800/80 border-slate-200 dark:border-slate-600 hover:border-slate-400 z-20'
            }`}
            style={{ 
                width: `${NODE_WIDTH}px`, 
                transform: `translate3d(${item.position?.x}px, ${item.position?.y}px, 0)`,
                cursor: 'grab', 
                touchAction: 'none' 
            }}
        >
            <div className="flex items-center justify-between p-2 border-b border-slate-100 dark:border-white/5">
                <div className="flex items-center gap-1.5">
                    <button onPointerDown={(e) => { e.stopPropagation(); onConvert(item.id); }} className="text-slate-400 hover:text-emerald-500 transition-colors p-1" title="Convertir en tâche"><IconTarget className="w-3 h-3" /></button>
                    <button onPointerDown={(e) => { e.stopPropagation(); onDelete(item.id); }} className="text-slate-400 hover:text-red-500 transition-colors p-1" title="Supprimer"><IconUndo className="w-3 h-3 rotate-45" /></button>
                </div>
                <button onPointerDown={(e) => onLink(e, item.id)} className="text-slate-400 hover:text-primary p-1" title="Lier"><IconLink className="w-3 h-3" /></button>
            </div>
            <div className="p-2">
                <textarea 
                    rows={2} 
                    className="w-full bg-transparent border-none text-[13px] font-bold focus:outline-none resize-none placeholder-slate-400 text-slate-800 dark:text-slate-200" 
                    value={item.title} 
                    placeholder="Note..." 
                    onChange={(e) => onUpdate(item.id, { title: e.target.value })} 
                    onPointerDown={(e) => e.stopPropagation()} 
                />
            </div>
        </div>
    );
});

const MindMapView: React.FC = () => {
  const { items: allItems, links: allLinks, projects, addItem, updateItem, deleteItem, addLink, notify } = useData();
  const [activeMap, setActiveMap] = useState<MapContext | null>(null);
  const [zoom, setZoom] = useState(1);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [draggingId, setDraggingId] = useState<string | null>(null);
  const [linkingSourceId, setLinkingSourceId] = useState<string | null>(null);
  const [mousePos, setMousePos] = useState({ x: 0, y: 0 });
  const [dragOffset, setDragOffset] = useState({ x: 0, y: 0 });
  const [isExporting, setIsExporting] = useState(false);
  
  const containerRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLDivElement>(null);

  const itemCounts = useMemo(() => {
      const counts: Record<string, number> = { 'INBOX': 0 };
      allItems.forEach(i => {
          if (i.type === ItemType.MINDMAP_NODE) {
              const key = i.projectId || 'INBOX';
              counts[key] = (counts[key] || 0) + 1;
          }
      });
      return counts;
  }, [allItems]);

  const mapItems = useMemo(() => {
      if (!activeMap) return [];
      const isInbox = activeMap.type === 'INBOX';
      return allItems
          .filter(i => i.type === ItemType.MINDMAP_NODE && (isInbox ? !i.projectId : i.projectId === activeMap.id))
          .map((item, idx) => ({
              ...item,
              position: item.position || { x: 2000 + (idx * 20), y: 2000 + (idx * 20) }
          }));
  }, [activeMap, allItems]);

  const mapLinks = useMemo(() => {
      const itemIds = new Set(mapItems.map(i => i.id));
      return allLinks.filter(l => itemIds.has(l.sourceId) && itemIds.has(l.targetId));
  }, [allLinks, mapItems]);

  const handleZoomIn = () => setZoom(prev => Math.min(prev + 0.2, MAX_ZOOM));
  const handleZoomOut = () => setZoom(prev => Math.max(prev - 0.2, MIN_ZOOM));
  
  const handleNodeDown = useCallback((e: React.PointerEvent, id: string) => {
      e.stopPropagation();
      if (linkingSourceId) {
          if (linkingSourceId !== id) addLink(linkingSourceId, id);
          setLinkingSourceId(null);
          return;
      }
      setSelectedId(id);
      const target = e.currentTarget as HTMLElement;
      const rect = target.getBoundingClientRect();
      setDragOffset({ x: (e.clientX - rect.left) / zoom, y: (e.clientY - rect.top) / zoom });
      setDraggingId(id);
      target.setPointerCapture(e.pointerId);
  }, [linkingSourceId, addLink, zoom]);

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

  const handleNodeUp = () => setDraggingId(null);

  const getPath = (start: {x: number, y: number}, end: {x: number, y: number}) => {
      return `M ${start.x} ${start.y} C ${start.x} ${start.y + 60}, ${end.x} ${end.y - 60}, ${end.x} ${end.y}`;
  };

  const getNodeCenter = (id: string) => {
      const item = mapItems.find(i => i.id === id);
      if (!item) return { x: 0, y: 0 };
      return { x: (item.position?.x || 0) + (NODE_WIDTH / 2), y: (item.position?.y || 0) + (NODE_HEIGHT / 2) };
  };

  // --- FONCTION EXPORT PDF ---
  const handleExportPDF = async () => {
    if (!canvasRef.current || isExporting) return;
    
    setIsExporting(true);
    notify("Préparation de l'export PDF...", "info");

    try {
        // Sauvegarder le zoom actuel pour le restaurer après
        const originalZoom = zoom;
        setZoom(1); // Mettre le zoom à 1 pour une capture propre

        // Attendre que le re-render du zoom s'applique
        await new Promise(resolve => setTimeout(resolve, 300));

        // Trouver les limites de la zone contenant des nœuds
        let minX = CANVAS_SIZE, minY = CANVAS_SIZE, maxX = 0, maxY = 0;
        mapItems.forEach(item => {
            if (item.position) {
                minX = Math.min(minX, item.position.x);
                minY = Math.min(minY, item.position.y);
                maxX = Math.max(maxX, item.position.x + NODE_WIDTH);
                maxY = Math.max(maxY, item.position.y + NODE_HEIGHT);
            }
        });

        // Ajouter une marge
        const padding = 100;
        minX -= padding; minY -= padding; maxX += padding; maxY += padding;
        const width = maxX - minX;
        const height = maxY - minY;

        // Capture via html2canvas
        const canvas = await html2canvas(canvasRef.current, {
            backgroundColor: document.documentElement.classList.contains('dark') ? '#0B1120' : '#F8FAFC',
            scale: 2, // Haute résolution
            useCORS: true,
            x: minX,
            y: minY,
            width: width,
            height: height,
            logging: false
        });

        const imgData = canvas.toDataURL('image/jpeg', 0.95);
        const pdf = new jsPDF({
            orientation: width > height ? 'l' : 'p',
            unit: 'px',
            format: [width, height]
        });

        pdf.addImage(imgData, 'JPEG', 0, 0, width, height);
        pdf.save(`Focus_MindMap_${activeMap?.name.replace(/\s+/g, '_')}.pdf`);

        setZoom(originalZoom); // Restaurer le zoom
        notify("Mind Map exportée avec succès !", "success");
    } catch (error) {
        console.error("PDF Export Error:", error);
        notify("Erreur lors de l'export PDF", "error");
    } finally {
        setIsExporting(false);
    }
  };

  if (!activeMap) {
      return (
          <div className="h-full w-full p-8 animate-fade-in overflow-y-auto">
              <header className="mb-10 text-center">
                  <div className="w-16 h-16 bg-gradient-to-br from-indigo-500 to-purple-600 rounded-2xl mx-auto flex items-center justify-center shadow-lg mb-4">
                      <IconMap className="w-8 h-8 text-white" />
                  </div>
                  <h2 className="text-3xl font-bold text-slate-900 dark:text-white mb-2">Maps</h2>
              </header>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 max-w-5xl mx-auto">
                  <div onClick={() => setActiveMap({ id: 'INBOX', name: 'Idées Libres', type: 'INBOX' })} className="bg-white dark:bg-slate-900/50 border border-slate-200 dark:border-white/10 rounded-2xl p-6 cursor-pointer hover:border-primary/50 transition-all">
                      <IconLightbulb className="w-6 h-6 text-fuchsia-400 mb-4" />
                      <h3 className="text-xl font-bold mb-1">Idées Libres</h3>
                      <span className="text-xs font-mono text-fuchsia-500">{itemCounts['INBOX'] || 0} nœuds</span>
                  </div>
                  {projects.map(p => (
                       <div key={p.id} onClick={() => setActiveMap({ id: p.id, name: p.name, type: 'PROJECT' })} className="bg-white dark:bg-slate-900/50 border border-slate-200 dark:border-white/10 rounded-2xl p-6 cursor-pointer hover:border-primary/50 transition-all">
                          <IconLayout className="w-6 h-6 text-primary mb-4" />
                          <h3 className="text-xl font-bold mb-1 truncate">{p.name}</h3>
                          <span className="text-xs font-mono text-primary">{itemCounts[p.id] || 0} nœuds</span>
                      </div>
                  ))}
              </div>
          </div>
      );
  }

  return (
    <div className="h-full w-full bg-slate-50 dark:bg-background relative flex flex-col overflow-hidden animate-fade-in">
        {/* --- TOP BAR --- */}
        <div className="absolute top-6 left-6 right-6 z-[100] flex items-center justify-between pointer-events-none">
            <div className="flex items-center gap-4 pointer-events-auto">
                <button onClick={() => setActiveMap(null)} className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-white/10 rounded-xl p-2 px-3 shadow-lg flex items-center gap-2 text-sm font-bold hover:scale-105 transition-transform active:scale-95">← Retour</button>
                <div className="bg-white/80 dark:bg-slate-900/80 backdrop-blur-md border border-slate-200 dark:border-white/5 rounded-xl px-4 py-2 shadow-sm">
                    <h4 className="text-xs font-bold truncate max-w-[200px]">{activeMap.name}</h4>
                </div>
            </div>

            <button 
                onClick={handleExportPDF}
                disabled={isExporting}
                className={`pointer-events-auto flex items-center gap-2 px-4 py-2 bg-white dark:bg-slate-900 border border-slate-200 dark:border-white/10 rounded-xl shadow-lg text-xs font-bold uppercase tracking-widest transition-all ${isExporting ? 'opacity-50 cursor-not-allowed' : 'hover:border-primary hover:text-primary active:scale-95'}`}
            >
                {isExporting ? (
                    <div className="w-4 h-4 border-2 border-primary/30 border-t-primary rounded-full animate-spin" />
                ) : (
                    <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="7 10 12 15 17 10"/><line x1="12" x2="12" y1="15" y2="3"/></svg>
                )}
                <span>{isExporting ? "Génération..." : "Export PDF"}</span>
            </button>
        </div>

        {/* --- ZOOM CONTROLS --- */}
        <div className="absolute bottom-6 right-6 z-[100] flex flex-col gap-2">
            <button onClick={handleZoomIn} className="bg-white dark:bg-slate-800 p-3 rounded-full shadow-lg border border-slate-200 hover:scale-110 transition-transform active:scale-90" title="Zoom In"><IconPlus className="w-5 h-5" /></button>
            <button onClick={handleZoomOut} className="bg-white dark:bg-slate-800 p-3 rounded-full shadow-lg border border-slate-200 hover:scale-110 transition-transform active:scale-90" title="Zoom Out"><IconMinus className="w-5 h-5" /></button>
        </div>

        {/* --- CANVAS --- */}
        <div ref={containerRef} className="flex-1 overflow-auto relative custom-scrollbar" onPointerMove={handleNodeMove} onPointerUp={handleNodeUp}>
            <div 
                ref={canvasRef}
                className="relative origin-top-left" 
                style={{ width: `${CANVAS_SIZE}px`, height: `${CANVAS_SIZE}px`, transform: `scale(${zoom})` }}
            >
                {/* Liens SVG */}
                <svg className="absolute inset-0 w-full h-full pointer-events-none z-10 overflow-visible">
                    {mapLinks.map(link => {
                        const start = getNodeCenter(link.sourceId);
                        const end = getNodeCenter(link.targetId);
                        return <path key={link.id} d={getPath(start, end)} stroke={selectedId === link.id ? "#8b5cf6" : "#475569"} strokeWidth="1.5" fill="none" strokeDasharray="4 4" />;
                    })}
                    {linkingSourceId && <path d={getPath(getNodeCenter(linkingSourceId), mousePos)} stroke="#8b5cf6" strokeWidth="2" strokeDasharray="4 4" fill="none" />}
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
                        onLink={(e: any, id: string) => { e.stopPropagation(); setLinkingSourceId(id); }}
                        onConvert={(id: string) => {
                            updateItem(id, { type: ItemType.TASK });
                            notify("Nœud converti en tâche !", "success");
                        }}
                    />
                ))}

                {/* Bouton rapide de création si double clic sur le fond */}
                <div 
                    className="absolute inset-0 -z-10" 
                    onDoubleClick={async (e) => {
                        const rect = (e.currentTarget as HTMLElement).getBoundingClientRect();
                        const x = (e.clientX - rect.left) / zoom;
                        const y = (e.clientY - rect.top) / zoom;
                        await addItem({
                            title: 'Nouveau nœud',
                            type: ItemType.MINDMAP_NODE,
                            projectId: activeMap.type === 'PROJECT' ? activeMap.id : null,
                            position: { x, y }
                        });
                    }}
                />
            </div>
        </div>
    </div>
  );
};

export default MindMapView;
