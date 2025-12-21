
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

  // Optimisation : Création d'une table de correspondance pour un accès O(1) aux positions
  const itemMap = useMemo(() => {
    const map: Record<string, Item> = {};
    items.forEach(item => {
      map[item.id] = item;
    });
    return map;
  }, [items]);

  // Fix: Await async db calls in useEffect
  useEffect(() => {
    const loadData = async () => {
      const allItems = await db.getItems();
      setItems(allItems.filter(i => i.type === ItemType.IDEA || i.position));
      const allLinks = await db.getLinks();
      setLinks(allLinks);
    };
    loadData();
  }, []);

  const handlePointerDown = (e: React.PointerEvent, id: string) => {
    if (linkingFromId) {
      handleCompleteLink(id);
      return;
    }
    
    const rect = (e.currentTarget as HTMLElement).getBoundingClientRect();
    setOffset({
      x: e.clientX - rect.left,
      y: e.clientY - rect.top,
    });
    setDraggingId(id);
    (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId);
  };

  const handlePointerMove = (e: React.PointerEvent) => {
    if (!draggingId || !containerRef.current) return;

    const containerRect = containerRef.current.getBoundingClientRect();
    const scrollX = containerRef.current.scrollLeft;
    const scrollY = containerRef.current.scrollTop;
    
    const x = e.clientX - containerRect.left + scrollX - offset.x;
    const y = e.clientY - containerRect.top + scrollY - offset.y;

    setItems(prev => prev.map(item => 
      item.id === draggingId ? { ...item, position: { x, y } } : item
    ));
  };

  // Fix: Await async db update
  const handlePointerUp = async (e: React.PointerEvent) => {
    if (!draggingId) return;
    
    const item = items.find(i => i.id === draggingId);
    if (item && item.position) {
      await db.updateItem(item.id, { position: item.position });
    }
    setDraggingId(null);
  };

  const handleStartLink = (id: string) => {
    setLinkingFromId(id);
  };

  // Fix: Await async link creation
  const handleCompleteLink = async (targetId: string) => {
    if (!linkingFromId || linkingFromId === targetId) {
      setLinkingFromId(null);
      return;
    }
    try {
      const newLink = await db.createLink(linkingFromId, targetId);
      setLinks(prev => [...prev.filter(l => l.id !== newLink.id), newLink]);
    } catch (err) {
      console.error(err);
    }
    setLinkingFromId(null);
  };

  // Fix: Await async item creation
  const createIdeaAt = async (e: React.MouseEvent) => {
    if (e.target !== containerRef.current && !(e.target as HTMLElement).classList.contains('canvas-overlay')) return;
    
    const containerRect = containerRef.current!.getBoundingClientRect();
    const scrollX = containerRef.current!.scrollLeft;
    const scrollY = containerRef.current!.scrollTop;
    
    const x = e.clientX - containerRect.left + scrollX - 50;
    const y = e.clientY - containerRect.top + scrollY - 20;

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
    return {
      x: item.position.x + 96,
      y: item.position.y + 55
    };
  };

  return (
    <div className={`h-full w-full bg-background relative overflow-hidden font-sans transition-colors duration-700 ${linkingFromId ? 'bg-[#010309]' : ''}`}>
      {/* Blueprint Grid Pattern */}
      <div 
        className={`absolute inset-0 opacity-[0.03] pointer-events-none transition-opacity duration-700 ${linkingFromId ? 'opacity-[0.01]' : ''}`}
        style={{
          backgroundImage: `radial-gradient(#fff 1px, transparent 1px)`,
          backgroundSize: '40px 40px'
        }}
      />
      
      {/* TOP HEADER */}
      <div className={`absolute top-6 left-6 z-30 pointer-events-none transition-all duration-700 ${linkingFromId ? 'translate-y-12 opacity-30 scale-90' : ''}`}>
          <h2 className="text-xl md:text-2xl font-bold text-white flex items-center gap-3">
             <span className="p-2 bg-primary/20 rounded-lg"><IconSparkles className="w-4 h-4 md:w-5 md:h-5 text-primary" /></span>
             Cerveau Digital
          </h2>
          <p className="text-slate-500 text-[9px] md:text-[10px] uppercase tracking-[0.2em] font-mono mt-1">
            Défilement libre • Glisser pour organiser
          </p>
      </div>

      {/* BANNIÈRE MODE LIAISON */}
      {linkingFromId && (
        <div className="absolute top-0 left-0 right-0 z-[60] animate-slide-down">
            <div className="bg-secondary text-black px-6 py-4 flex items-center justify-between shadow-[0_10px_40px_rgba(6,182,212,0.4)]">
                <div className="flex items-center gap-5">
                    <div className="w-3 h-3 bg-black rounded-full animate-ping"></div>
                    <div className="flex flex-col">
                        <span className="font-black text-xs md:text-sm tracking-[0.25em] uppercase leading-none">LIAISON</span>
                        <span className="text-[8px] md:text-[9px] font-bold opacity-80 uppercase mt-1">SÉLECTIONNEZ CIBLE</span>
                    </div>
                </div>
                <button 
                    onPointerDown={(e) => { e.stopPropagation(); setLinkingFromId(null); }}
                    className="bg-black text-secondary px-6 md:px-8 py-2 md:py-2.5 rounded-full text-[9px] md:text-[10px] font-black hover:scale-105 active:scale-95 transition-all uppercase tracking-widest"
                >
                    ANNULER
                </button>
            </div>
        </div>
      )}

      {/* Dimming overlay when linking */}
      {linkingFromId && (
          <div className="absolute inset-0 bg-black/60 backdrop-blur-[2px] z-20 pointer-events-none"></div>
      )}

      {/* 
          IMPORTANT: Le conteneur doit avoir overflow-auto et -webkit-overflow-scrolling: touch
          pour une expérience mobile fluide.
      */}
      <div 
        ref={containerRef}
        onDoubleClick={createIdeaAt}
        className={`h-full w-full relative overflow-auto scroll-smooth ${linkingFromId ? 'cursor-crosshair' : 'cursor-default'}`}
        style={{ WebkitOverflowScrolling: 'touch' }}
      >
        <div 
          className="relative canvas-overlay" 
          style={{ width: '4000px', height: '4000px' }}
        >
          {/* SVG Connection Layer */}
          <svg className="absolute inset-0 w-full h-full pointer-events-none overflow-visible z-10">
            <defs>
              <filter id="glow-cyan">
                <feGaussianBlur stdDeviation="3" result="blur"/>
                <feComposite in="SourceGraphic" in2="blur" operator="over"/>
              </filter>
            </defs>
            {links.map(link => {
              const start = getCardCenter(link.sourceId);
              const end = getCardCenter(link.targetId);
              if (!start || !end) return null;
              
              return (
                <g key={link.id} className="animate-fade-in">
                  <line 
                    x1={start.x} y1={start.y} 
                    x2={end.x} y2={end.y} 
                    stroke="#06b6d4" 
                    strokeWidth="2.5"
                    strokeOpacity="0.4"
                    filter="url(#glow-cyan)"
                  />
                  <circle cx={start.x} cy={start.y} r="3" fill="#06b6d4" />
                  <circle cx={end.x} cy={end.y} r="3" fill="#06b6d4" />
                </g>
              );
            })}
          </svg>

          {/* Cards Layer */}
          {items.map(item => {
            const isActiveSource = linkingFromId === item.id;
            const isPotentialTarget = linkingFromId && !isActiveSource;
            const isDragging = draggingId === item.id;

            return (
              <div
                key={item.id}
                onPointerDown={(e) => handlePointerDown(e, item.id)}
                onPointerMove={handlePointerMove}
                onPointerUp={handlePointerUp}
                className={`absolute select-none ${
                    isDragging ? 'z-50' : (linkingFromId ? 'z-40' : 'z-30')
                } transition-shadow duration-300`}
                style={{
                  transform: `translate3d(${item.position?.x || 0}px, ${item.position?.y || 0}px, 0)`,
                  willChange: isDragging ? 'transform' : 'auto',
                  // Bloque le scroll UNIQUEMENT sur la carte quand on drag, 
                  // mais permet le défilement si on touche le canevas vide.
                  touchAction: 'none',
                  cursor: linkingFromId ? 'pointer' : (isDragging ? 'grabbing' : 'grab')
                }}
              >
                <div className={`
                  w-48 p-4 rounded-xl border backdrop-blur-md transition-all duration-300 relative
                  ${isActiveSource 
                    ? 'bg-secondary/30 border-secondary shadow-[0_0_60px_rgba(6,182,212,0.4)] scale-110 ring-2 ring-secondary/20' 
                    : isDragging
                      ? 'bg-primary/20 border-primary shadow-[0_20px_50px_rgba(0,0,0,0.5)] scale-[1.02]' 
                      : isPotentialTarget
                        ? 'bg-slate-800 border-secondary/40 shadow-[0_0_20px_rgba(6,182,212,0.2)] hover:scale-105'
                        : 'bg-slate-900/90 border-white/10 hover:border-white/20 shadow-xl'
                  }
                `}>
                  <div className="flex items-center justify-between mb-2">
                    <div className="flex items-center gap-2">
                      <div className={`w-1.5 h-1.5 rounded-full ${isActiveSource ? 'bg-white animate-ping' : 'bg-secondary'}`}></div>
                      <span className={`text-[8px] font-mono uppercase tracking-widest ${isActiveSource ? 'text-white font-black' : 'text-slate-500'}`}>
                        {isActiveSource ? 'SOURCE' : 'IDÉE'}
                      </span>
                    </div>
                    
                    {!linkingFromId && (
                        <button 
                            onPointerDown={(e) => {
                                e.stopPropagation();
                                handleStartLink(item.id);
                            }}
                            className="p-1.5 -mr-1 text-slate-500 hover:text-secondary transition-all rounded-md hover:bg-secondary/10 group/btn"
                        >
                            <IconLink className="w-4 h-4 group-hover/btn:scale-110 transition-transform" />
                        </button>
                    )}
                  </div>
                  
                  <input 
                    className="bg-transparent border-none text-sm font-bold w-full focus:outline-none text-white placeholder-slate-600"
                    value={item.title}
                    onChange={(e) => {
                        const newTitle = e.target.value;
                        setItems(prev => prev.map(i => i.id === item.id ? {...i, title: newTitle} : i));
                    }}
                    // Fix: Await async update
                    onBlur={async () => await db.updateItem(item.id, { title: item.title })}
                    onPointerDown={(e) => e.stopPropagation()} 
                  />
                  
                  {isPotentialTarget && (
                      <div className="absolute inset-0 border-2 border-dashed border-secondary/50 rounded-xl animate-pulse pointer-events-none"></div>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Action Button */}
      <div className={`fixed bottom-24 right-6 md:bottom-8 md:right-8 z-40 transition-all duration-500 ${linkingFromId ? 'scale-0 translate-y-10 opacity-0' : 'scale-100'}`}>
        <button 
          onClick={async () => {
              const scrollX = containerRef.current?.scrollLeft || 0;
              const scrollY = containerRef.current?.scrollTop || 0;
              const x = scrollX + window.innerWidth / 2 - 100;
              const y = scrollY + window.innerHeight / 2 - 50;
              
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
          }}
          className="w-14 h-14 bg-primary text-white rounded-full flex items-center justify-center shadow-[0_10px_30px_rgba(139,92,246,0.4)] hover:shadow-[0_15px_40px_rgba(139,92,246,0.6)] transition-all hover:scale-110 active:scale-95 group"
        >
          <IconPlus className="w-7 h-7 group-hover:rotate-90 transition-transform duration-300" />
        </button>
      </div>
    </div>
  );
};

export default MindMapView;
