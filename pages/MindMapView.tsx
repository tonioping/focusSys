
import React, { useEffect, useState, useRef, useMemo } from 'react';
import { db } from '../services/storage';
import { Item, ItemType, Link, Project } from '../types';
import { IconPlus, IconSparkles, IconLink, IconLayout, IconTarget } from '../components/ui/Icons';

const MindMapView: React.FC = () => {
  const [items, setItems] = useState<Item[]>([]);
  const [links, setLinks] = useState<Link[]>([]);
  const [projects, setProjects] = useState<Project[]>([]);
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
    loadData();
    // Center initially
    setTimeout(() => { containerRef.current?.scrollTo({ left: 1800, top: 1800 }); }, 100);
  }, []);

  const loadData = async () => {
    try {
      const [allItems, allLinks, allProjects] = await Promise.all([
          db.getItems(),
          db.getLinks(),
          db.getProjects()
      ]);
      setItems(allItems.filter(i => i.type === ItemType.IDEA || i.position));
      setLinks(allLinks);
      setProjects(allProjects);
    } catch (err) {}
  };

  const autoLayout = async () => {
    const centerX = 2000;
    const centerY = 2000;
    const radius = 300;
    
    const updatedItems = items.map((item, index) => {
      const angle = (index / items.length) * Math.PI * 2;
      const x = centerX + Math.cos(angle) * radius - 100;
      const y = centerY + Math.sin(angle) * radius - 50;
      return { ...item, position: { x, y } };
    });

    setItems(updatedItems);
    for (const item of updatedItems) {
      await db.updateItem(item.id, { position: item.position });
    }
  };

  const handlePointerDown = (e: React.PointerEvent, id: string) => {
    e.stopPropagation();
    if (linkingFromId) { handleCompleteLink(id); return; }
    const rect = (e.currentTarget as HTMLElement).getBoundingClientRect();
    setOffset({ x: e.clientX - rect.left, y: e.clientY - rect.top });
    setDraggingId(id);
    (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId);
  };

  const handlePointerMove = (e: React.PointerEvent) => {
    if (!draggingId || !containerRef.current) return;
    const containerRect = containerRef.current.getBoundingClientRect();
    const x = e.clientX - containerRect.left + containerRef.current.scrollLeft - offset.x;
    const y = e.clientY - containerRect.top + containerRef.current.scrollTop - offset.y;
    setItems(prev => prev.map(item => item.id === draggingId ? { ...item, position: { x, y } } : item));
  };

  const handlePointerUp = async () => {
    if (!draggingId) return;
    const item = items.find(i => i.id === draggingId);
    if (item && item.position) {
      await db.updateItem(item.id, { position: item.position });
    }
    setDraggingId(null);
  };

  const handleCompleteLink = async (targetId: string) => {
    if (!linkingFromId || linkingFromId === targetId) { setLinkingFromId(null); return; }
    try {
      const exists = links.find(l => (l.sourceId === linkingFromId && l.targetId === targetId) || (l.sourceId === targetId && l.targetId === linkingFromId));
      if (!exists) {
          const newLink = await db.createLink(linkingFromId, targetId);
          setLinks(prev => [...prev, newLink]);
      }
    } catch (err) {}
    setLinkingFromId(null);
  };

  const createIdeaAt = async (e: React.MouseEvent) => {
    if (!(e.target as HTMLElement).classList.contains('canvas-overlay')) return;
    const containerRect = containerRef.current!.getBoundingClientRect();
    const x = e.clientX - containerRect.left + containerRef.current!.scrollLeft - 100;
    const y = e.clientY - containerRect.top + containerRef.current!.scrollTop - 40;
    const newItem = await db.createItem({
      title: 'Nouvelle idée',
      description: '',
      type: ItemType.IDEA,
      projectId: undefined,
      priority: 'LOW',
      dueDate: null,
      position: { x, y }
    });
    setItems([...items, { ...newItem, position: { x, y } }]);
  };

  return (
    <div className="h-full w-full bg-[#020617] relative overflow-hidden font-sans">
      <div className="absolute inset-0 opacity-[0.05] pointer-events-none" style={{ backgroundImage: 'radial-gradient(#ffffff 1px, transparent 1px)', backgroundSize: '40px 40px' }} />
      
      <div className="absolute top-6 left-6 z-30 flex gap-4 items-center">
          <h2 className="text-xl font-bold text-white tracking-tight flex items-center gap-2">
            <IconSparkles className="text-primary w-5 h-5" /> MindMap
          </h2>
          <button onClick={autoLayout} className="bg-slate-900/80 border border-white/10 px-3 py-1.5 rounded-lg text-[10px] font-bold text-slate-400 hover:text-white hover:border-primary transition-all backdrop-blur">
            MAGIE LAYOUT
          </button>
      </div>

      <div ref={containerRef} onDoubleClick={createIdeaAt} className="h-full w-full relative overflow-auto scroll-smooth custom-scrollbar cursor-crosshair">
        <div className="relative canvas-overlay" style={{ width: '4000px', height: '4000px' }}>
          <svg className="absolute inset-0 w-full h-full pointer-events-none overflow-visible z-10">
            {links.map(link => {
              const start = itemMap[link.sourceId]?.position ? { x: itemMap[link.sourceId].position!.x + 110, y: itemMap[link.sourceId].position!.y + 40 } : null;
              const end = itemMap[link.targetId]?.position ? { x: itemMap[link.targetId].position!.x + 110, y: itemMap[link.targetId].position!.y + 40 } : null;
              if (!start || !end) return null;
              return <path key={link.id} d={`M ${start.x} ${start.y} L ${end.x} ${end.y}`} stroke="rgba(6, 182, 212, 0.2)" strokeWidth="1.5" fill="none" />;
            })}
          </svg>

          {items.map(item => (
            <div
              key={item.id}
              onPointerDown={(e) => handlePointerDown(e, item.id)}
              onPointerMove={handlePointerMove}
              onPointerUp={handlePointerUp}
              className={`absolute w-[220px] rounded-xl border bg-slate-900/90 backdrop-blur-xl p-3 shadow-2xl transition-all cursor-grab active:cursor-grabbing ${draggingId === item.id ? 'z-50 border-primary scale-105' : 'z-30 border-white/10'}`}
              style={{ transform: `translate3d(${item.position?.x || 0}px, ${item.position?.y || 0}px, 0)` }}
            >
              <div className="flex justify-between items-center mb-2">
                <span className="text-[8px] font-black uppercase text-slate-500 tracking-widest">{item.type}</span>
                <button onPointerDown={(e) => { e.stopPropagation(); setLinkingFromId(item.id); }} className="text-slate-500 hover:text-cyan-400"><IconLink className="w-3 h-3" /></button>
              </div>
              <textarea 
                className="bg-transparent border-none text-xs font-bold w-full focus:outline-none text-white resize-none"
                value={item.title}
                onChange={(e) => setItems(prev => prev.map(i => i.id === item.id ? {...i, title: e.target.value} : i))}
                onBlur={() => db.updateItem(item.id, { title: item.title })}
                onPointerDown={(e) => e.stopPropagation()}
              />
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default MindMapView;
