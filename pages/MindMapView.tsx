
import React, { useEffect, useState, useRef, useMemo, useCallback } from 'react';
import { db } from '../services/storage';
import { Item, ItemType, Link } from '../types';
import { IconSparkles, IconLink, IconPlus } from '../components/ui/Icons';

const MindMapView: React.FC = () => {
  const [items, setItems] = useState<Item[]>([]);
  const [links, setLinks] = useState<Link[]>([]);
  const [loading, setLoading] = useState(true);
  const [draggingId, setDraggingId] = useState<string | null>(null);
  const [linkingFromId, setLinkingFromId] = useState<string | null>(null);
  const [offset, setOffset] = useState({ x: 0, y: 0 });
  const containerRef = useRef<HTMLDivElement>(null);

  // Mapping pour le dessin des lignes
  const itemMap = useMemo(() => {
    const map: Record<string, Item> = {};
    items.forEach(item => { if(item.id) map[item.id] = item; });
    return map;
  }, [items]);

  const loadData = async () => {
    setLoading(true);
    try {
      const [i, l] = await Promise.all([db.getItems(), db.getLinks()]);
      
      // On s'assure que TOUS les éléments ont une position pour être visibles
      const processedItems = i.map((item, index) => {
        if (item.position) return item;
        // Si pas de position, on les place en cercle au centre
        const angle = (index / i.length) * Math.PI * 2;
        const radius = 200 + Math.random() * 50;
        return {
          ...item,
          position: { 
            x: 2000 + Math.cos(angle) * radius, 
            y: 2000 + Math.sin(angle) * radius 
          }
        };
      });
      
      setItems(processedItems);
      setLinks(l);
    } catch (err) {
      console.error("MindMap Load Error:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
    // Centrage forcé du container
    if (containerRef.current) {
        containerRef.current.scrollLeft = 1750;
        containerRef.current.scrollTop = 1750;
    }
  }, []);

  const handlePointerDown = useCallback((e: React.PointerEvent, id: string) => {
    e.stopPropagation();
    if (linkingFromId) {
      completeLink(id);
      return;
    }
    const target = e.currentTarget as HTMLElement;
    const rect = target.getBoundingClientRect();
    setOffset({ x: e.clientX - rect.left, y: e.clientY - rect.top });
    setDraggingId(id);
    target.setPointerCapture(e.pointerId);
  }, [linkingFromId]);

  const handlePointerMove = useCallback((e: React.PointerEvent) => {
    if (!draggingId || !containerRef.current) return;
    const containerRect = containerRef.current.getBoundingClientRect();
    
    // Calcul de la position relative au container scrollable
    const x = e.clientX - containerRect.left + containerRef.current.scrollLeft - offset.x;
    const y = e.clientY - containerRect.top + containerRef.current.scrollTop - offset.y;
    
    setItems(prev => prev.map(item => 
      item.id === draggingId ? { ...item, position: { x, y } } : item
    ));
  }, [draggingId, offset]);

  const handlePointerUp = async () => {
    if (!draggingId) return;
    const item = items.find(i => i.id === draggingId);
    if (item?.position) {
        await db.updateItem(item.id, { position: item.position });
    }
    setDraggingId(null);
  };

  const completeLink = async (targetId: string) => {
    if (!linkingFromId || linkingFromId === targetId) { setLinkingFromId(null); return; }
    try {
      const newLink = await db.createLink(linkingFromId, targetId);
      setLinks(prev => [...prev, newLink]);
    } catch (e) {
      console.error("Link creation error", e);
    } finally {
      setLinkingFromId(null);
    }
  };

  const handleAddQuickIdea = async () => {
    const newItem = await db.createItem({
        title: 'Nouvelle idée',
        description: '',
        type: ItemType.IDEA,
        projectId: null,
        priority: 'MEDIUM',
        dueDate: null,
        position: { x: 2000 + (Math.random() - 0.5) * 100, y: 2000 + (Math.random() - 0.5) * 100 }
    });
    setItems(prev => [...prev, newItem]);
  };

  const centerMap = () => {
    if (containerRef.current) {
        containerRef.current.scrollTo({ left: 1750, top: 1750, behavior: 'smooth' });
    }
  };

  if (loading) return (
    <div className="h-full w-full bg-slate-950 flex flex-col items-center justify-center space-y-4">
        <div className="w-10 h-10 border-4 border-primary/20 border-t-primary rounded-full animate-spin"></div>
        <p className="text-slate-500 font-mono text-[10px] uppercase tracking-widest">Initialisation de la carte...</p>
    </div>
  );

  return (
    <div className="h-full w-full bg-[#020617] relative overflow-hidden flex flex-col">
      {/* HUD Bar */}
      <div className="absolute top-6 left-6 right-6 z-40 flex items-center justify-between pointer-events-none">
          <div className="flex items-center gap-4 pointer-events-auto">
              <h2 className="text-xl font-bold text-white tracking-tight flex items-center gap-3 bg-slate-900/80 backdrop-blur-xl px-5 py-3 rounded-2xl border border-white/10 shadow-2xl">
                <IconSparkles className="text-primary w-5 h-5" /> Mind Map
              </h2>
              <button 
                onClick={handleAddQuickIdea}
                className="bg-white text-black px-5 py-3 rounded-2xl text-xs font-bold flex items-center gap-2 hover:bg-slate-200 transition-all shadow-xl active:scale-95"
              >
                <IconPlus className="w-4 h-4" /> Idée
              </button>
          </div>
          
          <button 
            onClick={centerMap}
            className="pointer-events-auto bg-slate-900/80 text-white px-4 py-3 rounded-2xl text-[10px] font-bold uppercase tracking-widest border border-white/10 hover:bg-slate-800 transition-all"
          >
            Recentrer
          </button>
      </div>

      <div ref={containerRef} className="flex-1 relative overflow-auto custom-scrollbar select-none cursor-grab active:cursor-grabbing">
        <div className="relative" style={{ width: '4000px', height: '4000px', background: 'radial-gradient(circle, rgba(255,255,255,0.02) 1px, transparent 1px)', backgroundSize: '50px 50px' }}>
          
          {/* Couche des Liens (SVG) */}
          <svg className="absolute inset-0 w-full h-full pointer-events-none z-10">
            {links.map(link => {
              const s = itemMap[link.sourceId]?.position;
              const t = itemMap[link.targetId]?.position;
              if (!s || !t) return null;
              return (
                <line 
                    key={link.id} 
                    x1={s.x + 110} y1={s.y + 35} 
                    x2={t.x + 110} y2={t.y + 35} 
                    stroke="rgba(139, 92, 246, 0.4)" 
                    strokeWidth="1.5"
                    strokeDasharray="5 5"
                />
              );
            })}
            {linkingFromId && itemMap[linkingFromId] && (
                <line 
                    x1={itemMap[linkingFromId].position!.x + 110} 
                    y1={itemMap[linkingFromId].position!.y + 35}
                    x2={containerRef.current ? 2000 : 0} // Visual feedback needed here ideally with mouse tracking
                    y2={containerRef.current ? 2000 : 0}
                    stroke="rgba(139, 92, 246, 0.8)"
                    strokeWidth="2"
                />
            )}
          </svg>

          {/* Couche des Éléments (Nodes) */}
          {items.map(item => (
            <div
              key={item.id}
              onPointerDown={(e) => handlePointerDown(e, item.id)}
              onPointerMove={handlePointerMove}
              onPointerUp={handlePointerUp}
              className={`absolute w-[220px] rounded-2xl border bg-slate-900/95 backdrop-blur-xl p-4 shadow-2xl cursor-grab active:cursor-grabbing transition-shadow ${draggingId === item.id ? 'z-50 border-primary ring-4 ring-primary/20 shadow-primary/20' : 'z-30 border-white/10 hover:border-white/30'}`}
              style={{ transform: `translate3d(${item.position?.x || 0}px, ${item.position?.y || 0}px, 0)` }}
            >
              <div className="flex justify-between items-center mb-2">
                <span className={`text-[7px] font-black uppercase tracking-widest px-1.5 py-0.5 rounded ${item.type === ItemType.IDEA ? 'bg-fuchsia-500/10 text-fuchsia-400' : 'bg-blue-500/10 text-blue-400'}`}>
                    {item.type}
                </span>
                <button 
                    onPointerDown={(e) => { e.stopPropagation(); setLinkingFromId(item.id); }} 
                    className={`p-1.5 rounded-lg transition-all ${linkingFromId === item.id ? 'bg-primary text-white scale-110 shadow-lg shadow-primary/50' : 'text-slate-600 hover:text-white hover:bg-white/5'}`}
                    title="Créer un lien"
                >
                    <IconLink className="w-3.5 h-3.5" />
                </button>
              </div>
              <textarea 
                rows={2}
                className="bg-transparent border-none text-[13px] font-bold w-full focus:outline-none text-white resize-none leading-tight placeholder-slate-700"
                value={item.title}
                placeholder="Sans titre..."
                onChange={(e) => setItems(prev => prev.map(i => i.id === item.id ? {...i, title: e.target.value} : i))}
                onBlur={() => db.updateItem(item.id, { title: item.title })}
                onPointerDown={(e) => e.stopPropagation()}
              />
            </div>
          ))}
          
          {items.length === 0 && !loading && (
              <div className="absolute inset-0 flex items-center justify-center">
                  <div className="text-center bg-slate-900/50 backdrop-blur-md p-10 rounded-3xl border border-dashed border-white/10">
                      <p className="text-slate-500 text-sm mb-4">Votre carte est vide.</p>
                      <button onClick={handleAddQuickIdea} className="text-primary font-bold text-xs uppercase tracking-widest hover:underline">
                          Créer ma première idée
                      </button>
                  </div>
              </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default MindMapView;
