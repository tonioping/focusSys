
import React, { useEffect, useState, useRef, useMemo } from 'react';
import { db } from '../services/storage';
import { Item, ItemType, Link } from '../types';
import { IconPlus, IconSparkles, IconLink } from '../components/ui/Icons';

const MindMapView: React.FC = () => {
  const [items, setItems] = useState<Item[]>([]);
  const [links, setLinks] = useState<Link[]>([]);
  const [draggingId, setDraggingId] = useState<string | null>(null);
  const [linkingFromId, setLinkingFromId] = useState<string | null>(null);
  const [offset, setOffset] = useState({ x: 0, y: 0 });
  const containerRef = useRef<HTMLDivElement>(null);

  const itemMap = useMemo(() => {
    const map: Record<string, Item> = {};
    items.forEach(item => { map[item.id] = item; });
    return map;
  }, [items]);

  useEffect(() => {
    const loadData = async () => {
      try {
        const allItems = await db.getItems();
        setItems(allItems.filter(i => i.type === ItemType.IDEA || i.position));
        const allLinks = await db.getLinks();
        setLinks(allLinks);
      } catch (err) {
        console.error("MindMap Load Error:", err);
      }
    };
    loadData();
  }, []);

  const handlePointerDown = (e: React.PointerEvent, id: string) => {
    if (linkingFromId) {
      handleCompleteLink(id);
      return;
    }
    const rect = (e.currentTarget as HTMLElement).getBoundingClientRect();
    setOffset({ x: e.clientX - rect.left, y: e.clientY - rect.top });
    setDraggingId(id);
    (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId);
  };

  const handlePointerMove = (e: React.PointerEvent) => {
    if (!draggingId || !containerRef.current) return;
    const containerRect = containerRef.current.getBoundingClientRect();
    const scrollX = containerRef.current.scrollLeft;
    const scrollY = containerRef.current.scrollTop;
    const x = e.clientX - containerRect.left + scrollX - offset.x;
    const y = e.clientY - containerRect.top + containerRect.scrollTop - offset.y;
    setItems(prev => prev.map(item => item.id === draggingId ? { ...item, position: { x, y } } : item));
  };

  const handlePointerUp = async () => {
    if (!draggingId) return;
    const item = items.find(i => i.id === draggingId);
    if (item && item.position) {
      try { await db.updateItem(item.id, { position: item.position }); } catch(e) {}
    }
    setDraggingId(null);
  };

  // Fix: Added missing handleStartLink function
  const handleStartLink = (id: string) => {
    setLinkingFromId(id);
  };

  const handleCompleteLink = async (targetId: string) => {
    if (!linkingFromId || linkingFromId === targetId) { setLinkingFromId(null); return; }
    try {
      const newLink = await db.createLink(linkingFromId, targetId);
      setLinks(prev => [...prev, newLink]);
    } catch (err) { console.error(err); }
    setLinkingFromId(null);
  };

  const createIdeaAt = async (e: React.MouseEvent) => {
    if (e.target !== containerRef.current && !(e.target as HTMLElement).classList.contains('canvas-overlay')) return;
    const containerRect = containerRef.current!.getBoundingClientRect();
    const x = e.clientX - containerRect.left + containerRef.current!.scrollLeft - 100;
    const y = e.clientY - containerRect.top + containerRef.current!.scrollTop - 40;
    const newItem = await db.createItem({
      title: 'Nouvelle idée',
      description: '',
      type: ItemType.IDEA,
      projectId: null,
      priority: 'LOW',
      dueDate: null,
      position: { x, y }
    });
    setItems([...items, { ...newItem, position: { x, y } }]);
  };

  const getCardCenter = (id: string) => {
    const item = itemMap[id];
    if (!item || !item.position) return null;
    return { x: item.position.x + 96, y: item.position.y + 55 };
  };

  return (
    <div className={`h-full w-full bg-[#020617] relative overflow-hidden font-sans`}>
      <div className="absolute inset-0 opacity-[0.05] pointer-events-none" style={{ backgroundImage: `radial-gradient(#8b5cf6 0.5px, transparent 0.5px)`, backgroundSize: '30px 30px' }} />
      
      <div className="absolute top-6 left-6 z-30">
          <h2 className="text-xl font-bold text-white flex items-center gap-3">
             <span className="p-2 bg-primary/20 rounded-lg shadow-lg shadow-primary/10"><IconSparkles className="w-4 h-4 text-primary" /></span>
             Cerveau Digital
          </h2>
          <p className="text-slate-500 text-[10px] uppercase tracking-[0.2em] font-mono mt-2 ml-1">Double-clic pour créer • Glisser pour lier</p>
      </div>

      {linkingFromId && (
        <div className="absolute top-6 left-1/2 -translate-x-1/2 z-50 animate-slide-down">
            <div className="bg-cyan-500 text-black px-6 py-3 rounded-full flex items-center gap-4 shadow-xl shadow-cyan-500/20">
                <IconLink className="w-4 h-4 animate-pulse" />
                <span className="text-xs font-black uppercase tracking-widest">Sélectionnez la cible</span>
                <button onPointerDown={() => setLinkingFromId(null)} className="ml-4 text-[10px] font-bold bg-black/10 px-3 py-1 rounded-full">ANNULER</button>
            </div>
        </div>
      )}

      <div ref={containerRef} onDoubleClick={createIdeaAt} className="h-full w-full relative overflow-auto scroll-smooth custom-scrollbar">
        <div className="relative canvas-overlay" style={{ width: '3000px', height: '3000px' }}>
          <svg className="absolute inset-0 w-full h-full pointer-events-none overflow-visible z-10">
            {links.map(link => {
              const start = getCardCenter(link.sourceId);
              const end = getCardCenter(link.targetId);
              if (!start || !end) return null;
              const dx = end.x - start.x;
              const controlPointX = start.x + dx / 2;
              return (
                <path 
                  key={link.id} 
                  d={`M ${start.x} ${start.y} C ${controlPointX} ${start.y}, ${controlPointX} ${end.y}, ${end.x} ${end.y}`}
                  stroke="rgba(6, 182, 212, 0.3)"
                  strokeWidth="2"
                  fill="none"
                  className="animate-fade-in"
                />
              );
            })}
          </svg>

          {items.map(item => {
            const isDragging = draggingId === item.id;
            const isLinking = linkingFromId === item.id;
            return (
              <div
                key={item.id}
                onPointerDown={(e) => handlePointerDown(e, item.id)}
                onPointerMove={handlePointerMove}
                onPointerUp={handlePointerUp}
                className={`absolute select-none transition-shadow duration-200 ${isDragging ? 'z-50' : 'z-30'}`}
                style={{
                  transform: `translate3d(${item.position?.x || 0}px, ${item.position?.y || 0}px, 0)`,
                  touchAction: 'none',
                  cursor: isDragging ? 'grabbing' : 'grab'
                }}
              >
                <div className={`w-48 p-4 rounded-2xl border backdrop-blur-md transition-all ${
                  isLinking ? 'bg-cyan-500/20 border-cyan-500 shadow-2xl scale-110' :
                  isDragging ? 'bg-primary/20 border-primary shadow-2xl scale-105' : 'bg-slate-900/80 border-white/5 hover:border-white/20 shadow-xl'
                }`}>
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-[8px] font-mono uppercase tracking-widest text-slate-500">IDÉE</span>
                    <button onPointerDown={(e) => { e.stopPropagation(); handleStartLink(item.id); }} className="p-1 text-slate-500 hover:text-cyan-400"><IconLink className="w-3 h-3" /></button>
                  </div>
                  <textarea 
                    className="bg-transparent border-none text-xs font-bold w-full focus:outline-none text-white placeholder-slate-600 resize-none h-12"
                    value={item.title}
                    onChange={(e) => setItems(prev => prev.map(i => i.id === item.id ? {...i, title: e.target.value} : i))}
                    onBlur={() => db.updateItem(item.id, { title: item.title })}
                    onPointerDown={(e) => e.stopPropagation()} 
                  />
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {!linkingFromId && (
        <button onClick={() => containerRef.current?.scrollTo({ left: 1500, top: 1500, behavior: 'smooth' })} className="fixed bottom-24 right-6 md:bottom-8 md:right-8 w-12 h-12 bg-slate-900 border border-white/10 rounded-full flex items-center justify-center text-slate-400 hover:text-white transition-all shadow-xl z-40">
            <IconSparkles className="w-5 h-5" />
        </button>
      )}
    </div>
  );
};

export default MindMapView;
