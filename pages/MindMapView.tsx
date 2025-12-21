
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
    const loadData = async () => {
      try {
        const [allItems, allLinks, allProjects] = await Promise.all([
            db.getItems(),
            db.getLinks(),
            db.getProjects()
        ]);
        // On affiche les IDÉES, mais aussi les TÂCHES qui ont une position définie (pour le contexte)
        setItems(allItems.filter(i => i.type === ItemType.IDEA || i.position));
        setLinks(allLinks);
        setProjects(allProjects);
      } catch (err) {
        console.error("MindMap Load Error:", err);
      }
    };
    loadData();
  }, []);

  const handlePointerDown = (e: React.PointerEvent, id: string) => {
    e.stopPropagation(); // Important: empêche de cliquer à travers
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
    
    // Calcul de la nouvelle position relative au conteneur scrollable
    const x = e.clientX - containerRect.left + scrollX - offset.x;
    const y = e.clientY - containerRect.top + scrollY - offset.y;
    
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

  const handleStartLink = (id: string) => {
    setLinkingFromId(id);
  };

  const handleCompleteLink = async (targetId: string) => {
    if (!linkingFromId || linkingFromId === targetId) { setLinkingFromId(null); return; }
    try {
      // Vérifier si le lien existe déjà
      const exists = links.find(l => (l.sourceId === linkingFromId && l.targetId === targetId) || (l.sourceId === targetId && l.targetId === linkingFromId));
      if (!exists) {
          const newLink = await db.createLink(linkingFromId, targetId);
          setLinks(prev => [...prev, newLink]);
      }
    } catch (err) { console.error(err); }
    setLinkingFromId(null);
  };

  const handleUpdateProject = async (itemId: string, projectId: string) => {
      const pId = projectId === "" ? null : projectId; // Conversion "" -> null pour la DB
      try {
          // Mise à jour locale optimiste
          setItems(prev => prev.map(i => i.id === itemId ? { ...i, projectId: pId } : i));
          // Mise à jour DB
          // Optionnel : Changer le type en TASK si on l'assigne à un projet ? 
          // Pour l'instant on garde le type original pour ne pas perdre la sémantique "Idée"
          await db.updateItem(itemId, { projectId: pId as any }); 
      } catch (e) {
          console.error("Update Project Error", e);
      }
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
      projectId: undefined,
      priority: 'LOW',
      dueDate: null,
      position: { x, y }
    });
    setItems([...items, { ...newItem, position: { x, y } }]);
  };

  const getCardCenter = (id: string) => {
    const item = itemMap[id];
    if (!item || !item.position) return null;
    // Centre approximatif de la carte (W: 200px, H: variable ~100px)
    return { x: item.position.x + 100, y: item.position.y + 50 };
  };

  return (
    <div className={`h-full w-full bg-[#020617] relative overflow-hidden font-sans`}>
      {/* Background Grid */}
      <div className="absolute inset-0 opacity-[0.08] pointer-events-none" 
           style={{ 
               backgroundImage: `linear-gradient(#1e293b 1px, transparent 1px), linear-gradient(90deg, #1e293b 1px, transparent 1px)`, 
               backgroundSize: '40px 40px' 
           }} 
      />
      
      {/* Header UI */}
      <div className="absolute top-6 left-6 z-30 pointer-events-none">
          <div className="pointer-events-auto">
            <h2 className="text-xl font-bold text-white flex items-center gap-3">
                <div className="p-2 bg-gradient-to-br from-primary to-blue-600 rounded-xl shadow-lg shadow-primary/20">
                    <IconSparkles className="w-5 h-5 text-white" />
                </div>
                <span className="tracking-tight">MindMap</span>
            </h2>
            <div className="mt-3 bg-slate-900/80 backdrop-blur border border-white/10 rounded-lg p-3 text-[10px] text-slate-400 max-w-xs shadow-xl">
                <p className="flex items-center gap-2 mb-1"><span className="w-2 h-2 rounded-full bg-cyan-500"></span> Double-clic : Créer</p>
                <p className="flex items-center gap-2 mb-1"><span className="w-2 h-2 rounded-full bg-primary"></span> Glisser : Déplacer</p>
                <p className="flex items-center gap-2"><span className="w-2 h-2 rounded-full bg-white"></span> Lien : Connecter</p>
            </div>
          </div>
      </div>

      {/* Linking Mode Indicator */}
      {linkingFromId && (
        <div className="absolute top-6 left-1/2 -translate-x-1/2 z-50 animate-slide-down">
            <div className="bg-cyan-500 text-black px-6 py-3 rounded-full flex items-center gap-4 shadow-[0_0_30px_rgba(6,182,212,0.4)] border border-cyan-400">
                <IconLink className="w-4 h-4 animate-pulse" />
                <span className="text-xs font-black uppercase tracking-widest">Mode Connexion</span>
                <button onPointerDown={() => setLinkingFromId(null)} className="ml-2 text-[10px] font-bold bg-black/20 hover:bg-black/30 px-3 py-1 rounded-full transition-colors">ANNULER</button>
            </div>
        </div>
      )}

      {/* Canvas Area */}
      <div ref={containerRef} onDoubleClick={createIdeaAt} className="h-full w-full relative overflow-auto scroll-smooth custom-scrollbar cursor-crosshair">
        <div className="relative canvas-overlay" style={{ width: '4000px', height: '4000px' }}>
          
          {/* SVG Layer for Links */}
          <svg className="absolute inset-0 w-full h-full pointer-events-none overflow-visible z-10">
            <defs>
                <marker id="arrowhead" markerWidth="10" markerHeight="7" refX="28" refY="3.5" orient="auto">
                    <polygon points="0 0, 10 3.5, 0 7" fill="rgba(6, 182, 212, 0.5)" />
                </marker>
            </defs>
            {links.map(link => {
              const start = getCardCenter(link.sourceId);
              const end = getCardCenter(link.targetId);
              if (!start || !end) return null;
              
              // Courbe de Bézier simple
              const dx = Math.abs(end.x - start.x);
              const dy = Math.abs(end.y - start.y);
              const controlPointX1 = start.x + dx * 0.5;
              const controlPointY1 = start.y;
              const controlPointX2 = end.x - dx * 0.5;
              const controlPointY2 = end.y;

              return (
                <g key={link.id}>
                    <path 
                    d={`M ${start.x} ${start.y} C ${controlPointX1} ${controlPointY1}, ${controlPointX2} ${controlPointY2}, ${end.x} ${end.y}`}
                    stroke="rgba(6, 182, 212, 0.4)"
                    strokeWidth="2"
                    fill="none"
                    className="animate-fade-in"
                    // markerEnd="url(#arrowhead)" // Optionnel : flèches
                    />
                </g>
              );
            })}
            
            {/* Ligne temporaire pendant la création d'un lien (Optionnel pour UX future) */}
          </svg>

          {/* Nodes Layer */}
          {items.map(item => {
            const isDragging = draggingId === item.id;
            const isLinking = linkingFromId === item.id;
            const project = projects.find(p => p.id === item.projectId);
            
            return (
              <div
                key={item.id}
                onPointerDown={(e) => handlePointerDown(e, item.id)}
                onPointerMove={handlePointerMove}
                onPointerUp={handlePointerUp}
                className={`absolute select-none transition-all duration-200 ${isDragging ? 'z-50 scale-105' : 'z-30'}`}
                style={{
                  transform: `translate3d(${item.position?.x || 0}px, ${item.position?.y || 0}px, 0)`,
                  touchAction: 'none',
                  cursor: isDragging ? 'grabbing' : 'grab'
                }}
              >
                <div className={`w-[220px] rounded-2xl border backdrop-blur-xl flex flex-col overflow-hidden transition-all duration-300 ${
                  isLinking ? 'bg-cyan-900/20 border-cyan-500 shadow-[0_0_20px_rgba(6,182,212,0.3)] ring-2 ring-cyan-500' :
                  isDragging ? 'bg-slate-800/90 border-primary shadow-[0_0_25px_rgba(139,92,246,0.4)]' : 
                  'bg-slate-900/80 border-white/10 hover:border-white/30 shadow-2xl hover:shadow-[0_0_15px_rgba(255,255,255,0.05)]'
                }`}>
                  
                  {/* Card Header */}
                  <div className={`px-3 py-2 border-b border-white/5 flex items-center justify-between ${project ? 'bg-slate-800/50' : 'bg-white/5'}`}>
                    <div className="flex items-center gap-2">
                        <span className={`w-2 h-2 rounded-full ${item.type === ItemType.IDEA ? 'bg-fuchsia-400' : 'bg-blue-400'}`}></span>
                        <span className="text-[9px] font-mono uppercase tracking-widest text-slate-400">
                            {item.type === ItemType.IDEA ? 'IDÉE' : 'TÂCHE'}
                        </span>
                    </div>
                    <button 
                        onPointerDown={(e) => { e.stopPropagation(); handleStartLink(item.id); }} 
                        className="text-slate-500 hover:text-cyan-400 transition-colors p-1 rounded hover:bg-white/10"
                        title="Créer un lien"
                    >
                        <IconLink className="w-3 h-3" />
                    </button>
                  </div>

                  {/* Card Body */}
                  <div className="p-3">
                    <textarea 
                        className="bg-transparent border-none text-sm font-medium w-full focus:outline-none text-white placeholder-slate-600 resize-none h-[3.5em] leading-snug"
                        value={item.title}
                        onChange={(e) => setItems(prev => prev.map(i => i.id === item.id ? {...i, title: e.target.value} : i))}
                        onBlur={() => db.updateItem(item.id, { title: item.title })}
                        onPointerDown={(e) => e.stopPropagation()} // Permet de sélectionner le texte sans draguer
                        placeholder="Titre de l'idée..."
                    />
                    
                    {/* Project Selector */}
                    <div className="mt-2 pt-2 border-t border-white/5">
                        <div className="relative group">
                            <select 
                                className="w-full bg-slate-950/50 border border-white/5 rounded-md px-2 py-1.5 text-[10px] text-slate-300 focus:outline-none focus:border-primary/50 appearance-none cursor-pointer hover:bg-slate-950"
                                value={item.projectId || ""}
                                onChange={(e) => handleUpdateProject(item.id, e.target.value)}
                                onPointerDown={(e) => e.stopPropagation()}
                            >
                                <option value="">📌 Assigner à un projet...</option>
                                {projects.map(p => (
                                    <option key={p.id} value={p.id}>{p.name}</option>
                                ))}
                            </select>
                            {/* Chevron custom */}
                            <div className="absolute right-2 top-1/2 -translate-y-1/2 pointer-events-none opacity-50">
                                <svg width="8" height="8" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M6 9l6 6 6-6"/></svg>
                            </div>
                        </div>
                    </div>
                  </div>
                  
                  {/* Project Indicator (if assigned) */}
                  {project && (
                      <div className="px-3 py-1 bg-primary/10 border-t border-primary/20 flex items-center justify-between">
                          <span className="text-[9px] font-bold text-primary truncate max-w-[150px]">{project.name}</span>
                          <IconTarget className="w-3 h-3 text-primary" />
                      </div>
                  )}

                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Recenter Button */}
      {!linkingFromId && (
        <button 
            onClick={() => containerRef.current?.scrollTo({ left: 1800, top: 1800, behavior: 'smooth' })} 
            className="fixed bottom-24 right-6 md:bottom-8 md:right-8 w-12 h-12 bg-slate-900 border border-white/10 rounded-full flex items-center justify-center text-slate-400 hover:text-white transition-all shadow-xl z-40 hover:scale-110 active:scale-95"
            title="Recentrer"
        >
            <IconLayout className="w-5 h-5" />
        </button>
      )}
    </div>
  );
};

export default MindMapView;
