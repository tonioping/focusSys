import React, { useEffect, useState, useRef, useMemo, useCallback } from 'react';
import { db } from '../services/storage';
import { Item, ItemType, Link } from '../types';
import { IconSparkles, IconLink } from '../components/ui/Icons';

const MindMapView: React.FC = () => {
  const [items, setItems] = useState<Item[]>([]);
  const [links, setLinks] = useState<Link[]>([]);
  const [draggingId, setDraggingId] = useState<string | null>(null);
  const [linkingFromId, setLinkingFromId] = useState<string | null>(null);
  const [offset, setOffset] = useState({ x: 0, y: 0 });
  const containerRef = useRef<HTMLDivElement>(null);

  const itemMap = useMemo(() => {
    const map: Record<string, Item> = {};
    items.forEach(item => { if(item.id) map[item.id] = item; });
    return map;
  }, [items]);

  useEffect(() => {
    const load = async () => {
      const [i, l] = await Promise.all([db.getItems(), db.getLinks()]);
      setItems(i.filter(item => item.type === ItemType.IDEA || item.position));
      setLinks(l);
    };
    load();
    setTimeout(() => { containerRef.current?.scrollTo({ left: 1800, top: 1800 }); }, 50);
  }, []);

  const handlePointerDown = useCallback((e: React.PointerEvent, id: string) => {
    e.stopPropagation();
    if (linkingFromId) {
      completeLink(id);
      return;
    }
    const rect = (e.currentTarget as HTMLElement).getBoundingClientRect();
    setOffset({ x: e.clientX - rect.left, y: e.clientY - rect.top });
    setDraggingId(id);
    (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId);
  }, [linkingFromId]);

  const completeLink = async (targetId: string) => {
    if (!linkingFromId || linkingFromId === targetId) { setLinkingFromId(null); return; }
    const newLink = await db.createLink(linkingFromId, targetId);
    setLinks(prev => [...prev, newLink]);
    setLinkingFromId(null);
  };

  const handlePointerMove = useCallback((e: React.PointerEvent) => {
    if (!draggingId || !containerRef.current) return;
    const containerRect = containerRef.current.getBoundingClientRect();
    const x = e.clientX - containerRect.left + containerRef.current.scrollLeft - offset.x;
    const y = e.clientY - containerRect.top + containerRef.current.scrollTop - offset.y;
    setItems(prev => prev.map(item => item.id === draggingId ? { ...item, position: { x, y } } : item));
  }, [draggingId, offset]);

  const handlePointerUp = async () => {
    if (!draggingId) return;
    const item = items.find(i => i.id === draggingId);
    if (item?.position) await db.updateItem(item.id, { position: item.position });
    setDraggingId(null);
  };

  return (
    <div className="h-full w-full bg-[#020617] relative overflow-hidden">
      <div className="absolute top-6 left-6 z-30 pointer-events-none">
          <h2 className="text-xl font-bold text-white tracking-tight flex items-center gap-2">
            <IconSparkles className="text-primary w-5 h-5" /> MindMap Locale
          </h2>
      </div>

      <div ref={containerRef} className="h-full w-full relative overflow-auto custom-scrollbar">
        <div className="relative" style={{ width: '4000px', height: '4000px', background: 'radial-gradient(circle, rgba(255,255,255,0.02) 1px, transparent 1px)', backgroundSize: '40px 40px' }}>
          <svg className="absolute inset-0 w-full h-full pointer-events-none z-10">
            {links.map(link => {
              const s = itemMap[link.sourceId]?.position;
              const t = itemMap[link.targetId]?.position;
              if (!s || !t) return null;
              return <line key={link.id} x1={s.x + 110} y1={s.y + 40} x2={t.x + 110} y2={t.y + 40} stroke="rgba(6, 182, 212, 0.2)" strokeWidth="1" />;
            })}
          </svg>

          {items.map(item => (
            <div
              key={item.id}
              onPointerDown={(e) => handlePointerDown(e, item.id)}
              onPointerMove={handlePointerMove}
              onPointerUp={handlePointerUp}
              className={`absolute w-[220px] rounded-xl border bg-slate-900/95 backdrop-blur-xl p-3 shadow-2xl cursor-grab active:cursor-grabbing transition-shadow ${draggingId === item.id ? 'z-50 border-primary shadow-primary/20' : 'z-30 border-white/5'}`}
              style={{ transform: `translate3d(${item.position?.x || 0}px, ${item.position?.y || 0}px, 0)` }}
            >
              <div className="flex justify-between items-center mb-1">
                <span className="text-[7px] font-black uppercase text-slate-500 tracking-widest">IDÉE</span>
                <button onPointerDown={(e) => { e.stopPropagation(); setLinkingFromId(item.id); }} className={`p-1 rounded transition-colors ${linkingFromId === item.id ? 'text-primary' : 'text-slate-600 hover:text-white'}`}>
                  <IconLink className="w-3 h-3" />
                </button>
              </div>
              <input 
                className="bg-transparent border-none text-[11px] font-bold w-full focus:outline-none text-white"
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