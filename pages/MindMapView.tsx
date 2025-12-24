
import React, { useState, useRef, useCallback, useMemo, memo } from 'react';
import { Item, ItemState, ItemType, Link } from '../types';
import { IconUndo, IconPlus, IconMinus, IconMap, IconLayout, IconLightbulb, IconTarget, IconLink } from '../components/ui/Icons';
import { useData } from '../context/DataContext';

const CANVAS_SIZE = 4000;
const INITIAL_SCROLL = 1910;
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
                    <button onPointerDown={(e) => { e.stopPropagation(); onConvert(item.id); }} className="text-slate-400 hover:text-emerald-500 transition-colors p-1"><IconTarget className="w-3 h-3" /></button>
                    <button onPointerDown={(e) => { e.stopPropagation(); onDelete(item.id); }} className="text-slate-400 hover:text-red-500 transition-colors p-1"><IconUndo className="w-3 h-3 rotate-45" /></button>
                </div>
                <button onPointerDown={(e) => onLink(e, item.id)} className="text-slate-400 hover:text-primary p-1"><IconLink className="w-3 h-3" /></button>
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
  const { items: allItems, links: allLinks, projects, addItem, updateItem, deleteItem, addLink } = useData();
  const [activeMap, setActiveMap] = useState<MapContext | null>(null);
  const [zoom, setZoom] = useState(1);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [draggingId, setDraggingId] = useState<string | null>(null);
  const [linkingSourceId, setLinkingSourceId] = useState<string | null>(null);
  const [mousePos, setMousePos] = useState({ x: 0, y: 0 });
  const [dragOffset, setDragOffset] = useState({ x: 0, y: 0 });
  
  const containerRef = useRef<HTMLDivElement>(null);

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
      return { x: item.position!.x + (NODE_WIDTH / 2), y: item.position!.y + (NODE_HEIGHT / 2) };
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
        <div className="absolute top-6 left-6 z-[100] flex items-center gap-4">
            <button onClick={() => setActiveMap(null)} className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-white/10 rounded-xl p-2 px-3 shadow-lg flex items-center gap-2">← Retour</button>
            <div className="bg-white/80 dark:bg-slate-900/80 backdrop-blur-md border border-slate-200 dark:border-white/5 rounded-xl px-4 py-2">
                <h4 className="text-xs font-bold truncate max-w-[200px]">{activeMap.name}</h4>
            </div>
        </div>
        <div className="absolute bottom-6 right-6 z-[100] flex flex-col gap-2">
            <button onClick={handleZoomIn} className="bg-white dark:bg-slate-800 p-3 rounded-full shadow-lg border border-slate-200">+</button>
            <button onClick={handleZoomOut} className="bg-white dark:bg-slate-800 p-3 rounded-full shadow-lg border border-slate-200">-</button>
        </div>
        <div ref={containerRef} className="flex-1 overflow-auto relative" onPointerMove={handleNodeMove} onPointerUp={handleNodeUp}>
            <div className="relative origin-top-left" style={{ width: `${CANVAS_SIZE}px`, height: `${CANVAS_SIZE}px`, transform: `scale(${zoom})` }}>
                <svg className="absolute inset-0 w-full h-full pointer-events-none z-10 overflow-visible">
                    {mapLinks.map(link => {
                        const start = getNodeCenter(link.sourceId);
                        const end = getNodeCenter(link.targetId);
                        return <path key={link.id} d={getPath(start, end)} stroke={selectedId === link.id ? "#8b5cf6" : "#475569"} strokeWidth="1.5" fill="none" strokeDasharray="4 4" />;
                    })}
                    {linkingSourceId && <path d={getPath(getNodeCenter(linkingSourceId), mousePos)} stroke="#8b5cf6" strokeWidth="2" strokeDasharray="4 4" fill="none" />}
                </svg>
                {mapItems.map(item => (
                    <NodeComponent 
                        key={item.id} 
                        item={item} 
                        isSelected={selectedId === item.id} 
                        onDown={handleNodeDown} 
                        onUpdate={updateItem} 
                        onDelete={deleteItem}
                        onLink={(e: any, id: string) => { e.stopPropagation(); setLinkingSourceId(id); }}
                        onConvert={(id: string) => updateItem(id, { type: ItemType.TASK })}
                    />
                ))}
            </div>
        </div>
    </div>
  );
};

export default MindMapView;
