import { useEffect, useRef, useState } from 'react';
import { socket } from '../net.js';
import { LIMITS, HATS, SWORDS, SHIELDS } from '@shared/appearance.js';
import { CLASSES, CLASS_ORDER } from '@shared/umbandaClasses.js';
import { BIOMES, GEAR, ITEMS, MONSTERS } from '@shared/gameContent.js';
import { buildMap, MAP_IDS, O } from '@shared/world.js';

const LOG_COLOR = { conn: 'text-emerald-400', chat: 'text-slate-200', rc: 'text-amber-300', pvp: 'text-rose-400' };
const FIELDS = { skin: ['Pele', null], hair: ['Cabelo', null], tunic: ['Túnica', null], hat: ['Chapéu', HATS], sword: ['Espada', SWORDS], shield: ['Escudo', SHIELDS] };
const btn = 'rounded px-2 py-1 text-xs font-semibold ring-1 ring-black/30 disabled:opacity-30 ';
const fmt = t => new Date(t).toLocaleTimeString('pt-BR');

/** Janela flutuante arrastável/redimensionável (estilo ferramenta de desenvolvimento). */
export default function RCPanel({ onClose }) {
  const [pos, setPos] = useState({ x: 90, y: 70 }), drag = useRef(null);
  const [tab, setTab] = useState('players'), [players, setPlayers] = useState([]), [logs, setLogs] = useState([]);
  const [sel, setSel] = useState(null), [bc, setBc] = useState(''), [amount, setAmount] = useState(100), [speed, setSpeed] = useState(1), [reason, setReason] = useState('');
  const [itemId,setItemId]=useState('pocao');
  const [showInventory,setShowInventory]=useState(false);
  const [worldTool,setWorldTool]=useState('');
  const [collapsed,setCollapsed]=useState(false);
  const [shieldId,setShieldId]=useState(3),[mobId,setMobId]=useState('loboSombrio');
  const [worldObject,setWorldObject]=useState(O.TREE),[buildingType,setBuildingType]=useState('home'),[tileX,setTileX]=useState(64),[tileY,setTileY]=useState(70),[mobTarget,setMobTarget]=useState('');
  const [portalMap,setPortalMap]=useState('overworld'),[portalDest,setPortalDest]=useState('presente'),[portalDestX,setPortalDestX]=useState(32),[portalDestY,setPortalDestY]=useState(40),[portalName,setPortalName]=useState('Portal de Evento');
  const logEnd = useRef(null);
  const target = players.find(p => p.id === sel);
  useEffect(()=>{if(target){setTileX(Math.floor(target.x/16));setTileY(Math.floor(target.y/16));setMobTarget(target.mobs?.[0]?.id||'');if(MAP_IDS.includes(target.map))setPortalMap(target.map);}},[target?.id,target?.map]);

  useEffect(() => {
    socket.emit('rc:sub');
    const a = l => setPlayers(l), b = l => setLogs(l), c = e => setLogs(l => [...l.slice(-499), e]);
    socket.on('rc:players', a); socket.on('rc:logs', b); socket.on('rc:log', c);
    return () => { socket.emit('rc:unsub'); socket.off('rc:players', a); socket.off('rc:logs', b); socket.off('rc:log', c); };
  }, []);
  useEffect(()=>{window.dispatchEvent(new CustomEvent('rc:world-edit-mode',{detail:{active:!!worldTool,tool:worldTool}}));return()=>window.dispatchEvent(new CustomEvent('rc:world-edit-mode',{detail:{active:false}}));},[worldTool]);
  useEffect(() => { if (tab === 'logs') logEnd.current?.scrollIntoView(); }, [logs, tab]);

  const act = (type, value) => socket.emit('rc:action', { type, targetId: sel, value });
  const down = e => { drag.current = { dx: e.clientX - pos.x, dy: e.clientY - pos.y }; e.currentTarget.setPointerCapture(e.pointerId); };
  const move = e => { if (drag.current) setPos({ x: Math.max(0, e.clientX - drag.current.dx), y: Math.max(0, e.clientY - drag.current.dy) }); };
  const up = e => { drag.current = null; e.currentTarget.releasePointerCapture(e.pointerId); };

  return (
    <div className="pointer-events-auto fixed z-50 flex flex-col overflow-hidden rounded-lg border border-slate-500 bg-slate-900/95 text-slate-100 shadow-2xl backdrop-blur"
      style={{ left: pos.x, top: pos.y, width: 700, height: collapsed?38:480, minWidth: 520, minHeight: collapsed?38:320, resize: 'both', maxWidth: '98vw', maxHeight: '95vh' }}>
      <div onPointerDown={down} onPointerMove={move} onPointerUp={up} className="flex cursor-move select-none items-center justify-between bg-gradient-to-r from-indigo-800 to-slate-800 px-3 py-1.5 text-sm font-bold">
        <span>🛠 RC — Remote Control <span className="ml-2 font-normal text-slate-300">{players.length} online</span></span>
        <button onPointerDown={e => e.stopPropagation()} onClick={()=>{setWorldTool(v=>v==='move'?'':'move');setCollapsed(false);setTab('world');}} className={`rounded px-2 ${worldTool==='move'?'bg-emerald-500 text-slate-950':'bg-emerald-900 text-emerald-100'}`}>{worldTool==='move'?'✋ Mover ativo':'✋ Mover'}</button><button onPointerDown={e => e.stopPropagation()} onClick={()=>{setWorldTool(v=>v==='delete'?'':'delete');setCollapsed(false);setTab('world');}} className={`rounded px-2 ${worldTool==='delete'?'bg-red-500 text-white':'bg-red-950 text-red-100'}`}>{worldTool==='delete'?'🗑 Toque para apagar':'🗑 Apagar'}</button><button onPointerDown={e => e.stopPropagation()} onClick={()=>setCollapsed(v=>!v)} className="rounded px-2 hover:bg-slate-600">{collapsed?'▢':'—'}</button><button onPointerDown={e => e.stopPropagation()} onClick={onClose} className="rounded px-2 hover:bg-red-600">✕</button>
      </div>
      {!collapsed&&<div className="flex gap-1 border-b border-slate-700 bg-slate-800 px-2 pt-1 text-xs">
        {[['players', 'Jogadores'], ['world','Mundo'], ['broadcast', 'Broadcast'], ['logs', 'Logs']].map(([k, l]) => (
          <button key={k} onClick={() => setTab(k)} className={`rounded-t px-3 py-1 ${tab === k ? 'bg-slate-900 text-amber-300' : 'text-slate-400 hover:text-white'}`}>{l}</button>))}
        <button onClick={() => socket.emit('rc:action', { type: 'invisible' })} className="ml-auto mb-1 rounded bg-violet-700 px-2 hover:bg-violet-600">👻 Invisível (eu)</button>
        <button onClick={()=>{setTab('world');setWorldTool(v=>v==='move'?'':'move');}} className={`mb-1 rounded px-2 ${worldTool==='move'?'bg-emerald-500 text-slate-950':'bg-emerald-900 text-emerald-100'}`}>{worldTool==='move'?'✋ Mover ativo':'✋ Mover elementos'}</button><button onClick={()=>{setTab('world');setWorldTool(v=>v==='delete'?'':'delete');}} className={`mb-1 rounded px-2 ${worldTool==='delete'?'bg-red-500 text-white':'bg-red-950 text-red-100'}`}>{worldTool==='delete'?'🗑 Toque para apagar':'🗑 Apagar ao tocar'}</button>
      </div>}

      {!collapsed&&tab === 'players' && (
        <div className="flex min-h-0 flex-1 flex-col">
          <div className="min-h-0 flex-1 overflow-auto">
            <table className="w-full text-left text-xs">
              <thead className="sticky top-0 bg-slate-800 text-slate-400"><tr>{['ID', 'Nome', 'Ping', 'Mapa', 'X / Y', 'Axé', 'HP', 'Flags'].map(h => <th key={h} className="px-2 py-1">{h}</th>)}</tr></thead>
              <tbody>{players.map(p => (
                <tr key={p.id} onClick={() => setSel(p.id)} className={`cursor-pointer border-t border-slate-800 hover:bg-slate-700/60 ${sel === p.id ? 'bg-indigo-900/70' : ''}`}>
                  <td className="px-2 py-1 font-mono text-slate-500">{p.id.slice(0, 5)}</td>
                  <td className={`px-2 py-1 font-bold ${p.role === 'staff' ? 'text-amber-300' : ''}`}>{p.name}</td>
                  <td className={`px-2 py-1 ${p.ping > 150 ? 'text-red-400' : 'text-emerald-400'}`}>{p.ping} ms</td>
                  <td className="px-2 py-1">{p.map}</td><td className="px-2 py-1 font-mono">{p.x} / {p.y}</td>
                  <td className="px-2 py-1">{p.gralats}</td><td className="px-2 py-1">{p.hp}/{p.maxHp}</td>
                  <td className="px-2 py-1 text-slate-400">{[p.inv && '👻 invisível', p.noClip&&'👻 No-Clip',p.godMode&&'♾ God',p.jailed && '⛓', p.speed !== 1 && `x${p.speed}`].filter(Boolean).join(' ')}</td>
                </tr>))}</tbody>
            </table>
          </div>
          <div className="space-y-2 border-t border-slate-700 bg-slate-800/70 p-2">
            <div className="text-xs text-slate-400">Selecionado: <b className="text-slate-100">{target?.name ?? '—'}</b></div>
            <button disabled={!sel} onClick={()=>setShowInventory(v=>!v)} className={btn+'bg-slate-700 hover:bg-slate-600'}>🎒 {showInventory?'Ocultar':'Ver'} inventário do jogador</button>
            {showInventory&&target&&<div className="max-h-24 overflow-auto rounded border border-slate-700 bg-slate-950/80 p-2 text-xs"><b className="text-amber-200">Inventário</b><div className="mt-1 flex flex-wrap gap-2">{Object.entries(target.inventory||{}).map(([id,count])=><span key={id} className="rounded bg-slate-800 px-2 py-1">{ITEMS[id]?.icon||'📦'} {ITEMS[id]?.name||id}: <b>{count}</b></span>)}</div><div className="mt-1 text-slate-300">Montaria: {target.mountId||'nenhuma'} · Equipado: {Object.values(target.equipment||{}).map(id=>GEAR[id]?.name).filter(Boolean).join(', ')||'nada'} · Itens de equipamento: {(target.ownedGear||[]).length} · Axé: {target.gralats} · XP: {target.xp||0}</div></div>}
            <div className="flex flex-wrap items-center gap-2 text-xs"><label className="text-slate-300">Arquétipo do alvo <select disabled={!sel} value={target?.classId||'caboclo'} onChange={e=>act('class',e.target.value)} className="ml-2 rounded bg-slate-900 px-2 py-1 ring-1 ring-slate-600">{CLASS_ORDER.map(id=><option key={id} value={id}>{CLASSES[id].name}</option>)}</select></label><button disabled={!sel} onClick={()=>act('reset')} className={btn+'bg-sky-700 hover:bg-sky-600'}>✦ Resetar recargas + curar</button></div>
            <div className="flex flex-wrap items-center gap-1">
              <button disabled={!sel} onClick={() => act('goto')} className={btn + 'bg-sky-700 hover:bg-sky-600'}>➡ Ir até</button>
              <button disabled={!sel} onClick={() => act('summon')} className={btn + 'bg-sky-700 hover:bg-sky-600'}>⬅ Puxar</button>
              <button disabled={!sel} onClick={() => act('jail')} className={btn + 'bg-orange-700 hover:bg-orange-600'}>⛓ Jail</button>
              <button disabled={!sel} onClick={() => act('unjail')} className={btn + 'bg-orange-900 hover:bg-orange-800'}>Soltar</button>
              <button disabled={!sel} onClick={()=>act('staffIsland')} className={btn+'bg-violet-800 hover:bg-violet-700'}>✦ Ilha Staff</button><button disabled={!sel} title="Teletransportar o jogador selecionado para a Ilha dos Eventos" onClick={()=>act('eventIsland')} className={btn+'bg-amber-700 text-amber-50 hover:bg-amber-600'}>🎁 Ilha Evento</button><button disabled={!sel} onClick={()=>act('return')} className={btn+'bg-slate-700 hover:bg-slate-600'}>⌂ Cidade Central</button>
              <input value={reason} onChange={e => setReason(e.target.value)} placeholder="motivo" className="w-28 rounded bg-slate-900 px-2 py-1 text-xs ring-1 ring-slate-600" />
              <button disabled={!sel} onClick={() => act('kick', reason)} className={btn + 'bg-red-700 hover:bg-red-600'}>Kick</button>
              <button disabled={!sel} onClick={() => confirm(`Banir ${target?.name}?`) && act('ban', reason)} className={btn + 'bg-red-900 hover:bg-red-800'}>Ban</button>
            </div>
            <div className="flex flex-wrap items-center gap-1 text-xs">
              <input type="number" value={amount} onChange={e => setAmount(e.target.value)} className="w-20 rounded bg-slate-900 px-2 py-1 ring-1 ring-slate-600" />
              <button disabled={!sel} onClick={() => act('axe:add', +amount)} className={btn + 'bg-emerald-700 hover:bg-emerald-600'}>◆ Dar Axé</button>
              <button disabled={!sel} onClick={() => act('axe:set', +amount)} className={btn + 'bg-emerald-900 hover:bg-emerald-800'}>Definir Axé</button>
              <button disabled={!sel} onClick={() => act('heal')} className={btn + 'bg-rose-700 hover:bg-rose-600'}>❤ Curar</button>
              <select value={itemId} onChange={e=>setItemId(e.target.value)} className="rounded bg-slate-900 px-2 py-1">{Object.values(ITEMS).map(i=><option key={i.id} value={i.id}>{i.name}</option>)}</select><button disabled={!sel} onClick={()=>act('item:grant',{id:itemId,amount:+amount})} className={btn+'bg-violet-700 hover:bg-violet-600'}>Dar itens × quantidade</button>
              <select value={shieldId} onChange={e=>setShieldId(+e.target.value)} className="rounded bg-slate-900 px-2 py-1">{SHIELDS.map((s,i)=><option key={s} value={i}>{s}</option>)}</select><button disabled={!sel} onClick={()=>act('shield:grant',shieldId)} className={btn+'bg-indigo-700 hover:bg-indigo-600'}>Dar acessório</button>
              <select value={mobId} onChange={e=>setMobId(e.target.value)} className="rounded bg-slate-900 px-2 py-1">{Object.values(MONSTERS).map(m=><option key={m.id} value={m.id}>{m.boss?'★ CHEFE · ':''}{m.name}</option>)}</select><button disabled={!sel} onClick={()=>act('spawnMob',mobId)} className={btn+'bg-orange-800 hover:bg-orange-700'}>Invocar criatura</button>
              <input type="number" step="0.25" min="0.05" max="1000" value={speed} onChange={e => setSpeed(e.target.value)} className="ml-2 w-16 rounded bg-slate-900 px-2 py-1 ring-1 ring-slate-600" />
              <button disabled={!sel} onClick={() => act('speed', +speed)} className={btn + 'bg-cyan-700 hover:bg-cyan-600'}>⚡ Velocidade</button>
              <button disabled={!sel} onClick={()=>act('god')} className={btn+'bg-rose-950 hover:bg-rose-900'}>♾ God Mode</button><button disabled={!sel} onClick={()=>act('noclip')} className={btn+'bg-violet-950 hover:bg-violet-900'}>👻 No-Clip</button>
            </div>
            <div className="flex flex-wrap items-center gap-2 text-xs">
              {target && Object.entries(FIELDS).map(([k, [label, names]]) => (
                <label key={k} className="flex items-center gap-1 text-slate-400">{label}
                  <select value={target.app[k]} onChange={e => act('appearance', { ...target.app, [k]: +e.target.value })} className="rounded bg-slate-900 px-1 py-0.5 text-slate-100 ring-1 ring-slate-600">
                    {Array.from({ length: LIMITS[k] }, (_, i) => <option key={i} value={i}>{names ? names[i] : '#' + (i + 1)}</option>)}
                  </select>
                </label>))}
            </div>
          </div>
        </div>
      )}

      {!collapsed&&tab === 'broadcast' && (
        <div className="flex flex-1 flex-col gap-2 p-3">
          <label className="text-xs text-slate-400">Mensagem global (aparece na tela de TODOS os jogadores)</label>
          <textarea value={bc} onChange={e => setBc(e.target.value)} maxLength={200} rows={4} className="rounded bg-slate-950 p-2 text-sm ring-1 ring-slate-600" placeholder="Ex.: Servidor reinicia em 5 minutos!" />
          <button disabled={!bc.trim()} onClick={() => { socket.emit('rc:broadcast', bc); setBc(''); }} className={btn + 'self-start bg-amber-500 px-4 py-2 text-slate-900 hover:bg-amber-400'}>📢 Enviar broadcast</button>
        </div>
      )}

      {!collapsed&&tab==='world'&&<div className="flex min-h-0 flex-1 flex-col gap-3 overflow-auto p-3 text-xs">
        <div className="rounded border border-indigo-500/30 bg-indigo-950/30 p-2 text-slate-300">Alvo: <b className="text-white">{target?`${target.name} · ${target.map}`:'selecione na aba Jogadores'}</b>. Ative <b>Apagar ao tocar</b> e toque numa árvore, construção, portal, objeto ou criatura no mapa visível. O servidor confirma a remoção. Para mover, use <b>Mover elementos</b>.</div>
        <div className="flex items-center gap-2">Tile X <input type="number" value={tileX} onChange={e=>setTileX(e.target.value)} className="w-20 rounded bg-slate-950 px-2 py-1"/> Tile Y <input type="number" value={tileY} onChange={e=>setTileY(e.target.value)} className="w-20 rounded bg-slate-950 px-2 py-1"/><button disabled={!target} onClick={()=>{setTileX(Math.floor(target.x/16));setTileY(Math.floor(target.y/16));}} className={btn+'bg-slate-700'}>Usar posição do alvo</button></div>
        <label className="block text-xs text-slate-300">Nome do portal<input maxLength={40} value={portalName} onChange={e=>setPortalName(e.target.value)} className="ml-2 rounded bg-slate-950 px-2 py-1" placeholder="Ex.: Portal do Festival"/></label>
        <section className="rounded-lg border border-slate-700 p-3"><h3 className="mb-2 font-bold text-amber-200">🏠 Construções</h3><div className="flex flex-wrap gap-2"><select value={buildingType} onChange={e=>setBuildingType(e.target.value)} className="rounded bg-slate-950 px-2 py-1">{[['home','Casa'],['shop','Mercado'],['inn','Estalagem'],['smith','Ferraria'],['stable','Estábulo'],['sanctuary','Santuário'],['townhall','Prefeitura']].map(([id,n])=><option key={id} value={id}>{n}</option>)}</select><button disabled={!target} onClick={()=>act('world:building',{type:buildingType,tx:+tileX,ty:+tileY})} className={btn+'bg-amber-700 hover:bg-amber-600'}>Construir no tile</button><button disabled={!target} onClick={()=>act('world:removeBuilding',{tx:+tileX,ty:+tileY})} className={btn+'bg-red-900 hover:bg-red-800'}>Remover construção neste tile</button></div><p className="mt-2 text-slate-500">O servidor valida a área livre, instala colisão e replica a construção para quem está no mapa.</p></section>
        <section className="rounded-lg border border-slate-700 p-3"><h3 className="mb-2 font-bold text-emerald-200">🌳 Natureza e objetos</h3><div className="flex flex-wrap gap-2"><select value={worldObject} onChange={e=>setWorldObject(+e.target.value)} className="rounded bg-slate-950 px-2 py-1">{[[O.TREE,'Árvore'],[O.FLOWER,'Flores'],[O.ROCK,'Rocha'],[O.BUSH,'Arbusto'],[O.ROOTS,'Raízes'],[O.CRYSTAL,'Cristal'],[O.CACTUS,'Cacto'],[O.TORCH,'Tocha'],[O.NONE,'🗑 Apagar objeto']].map(([id,n])=><option key={id} value={id}>{n}</option>)}</select><button disabled={!target} onClick={()=>act('world:object',{object:+worldObject,tx:+tileX,ty:+tileY})} className={btn+'bg-emerald-800 hover:bg-emerald-700'}>{worldObject===O.NONE?'🗑 Apagar objeto do tile':'Aplicar no tile'}</button></div></section>
        <section className="rounded-lg border border-amber-400/25 bg-amber-950/15 p-3"><h3 className="mb-1 font-bold text-amber-200">🌀 Portal de evento</h3><p className="mb-2 text-slate-400">Coloque o portal no tile escolhido; ao tocar nele, o jogador viaja ao destino. A Ilha dos Presentes entrega uma lembrança e Axé na primeira visita.</p><div className="flex flex-wrap items-center gap-2"><label className="text-slate-300">Mapa de origem<select value={portalMap} onChange={e=>{const id=e.target.value;setPortalMap(id);const m=buildMap(id);setTileX(Math.floor(m.spawn.x/16));setTileY(Math.floor(m.spawn.y/16));}} className="ml-1 rounded bg-slate-950 px-2 py-1">{MAP_IDS.map(id=><option key={id} value={id}>{BIOMES[id]?.name||id}</option>)}</select></label><label>Destino<select value={portalDest} onChange={e=>{const id=e.target.value;setPortalDest(id);const m=buildMap(id);setPortalDestX(Math.floor(m.spawn.x/16));setPortalDestY(Math.floor(m.spawn.y/16));}} className="ml-1 rounded bg-slate-950 px-2 py-1">{MAP_IDS.filter(id=>BIOMES[id]||id==='house').map(id=><option key={id} value={id}>{BIOMES[id]?.name||id}</option>)}</select></label><label>Tile X<input type="number" value={portalDestX} onChange={e=>setPortalDestX(e.target.value)} className="ml-1 w-16 rounded bg-slate-950 px-2 py-1"/></label><label>Y<input type="number" value={portalDestY} onChange={e=>setPortalDestY(e.target.value)} className="ml-1 w-16 rounded bg-slate-950 px-2 py-1"/></label><button onClick={()=>socket.emit('rc:world:portal',{action:'place',mapId:portalMap,x:+tileX,y:+tileY,to:portalDest,tx:+portalDestX,ty:+portalDestY,name:portalName})} className={btn+'bg-amber-700 hover:bg-amber-600'}>✦ Criar portal em {tileX},{tileY}</button><button onClick={()=>socket.emit('rc:world:portal',{action:'remove',mapId:portalMap,x:+tileX,y:+tileY})} className={btn+'bg-red-900 hover:bg-red-800'}>Remover portal deste tile</button></div></section>
        <section className="rounded-lg border border-slate-700 p-3"><h3 className="mb-2 font-bold text-orange-200">🐾 Criaturas e chefes</h3><div className="flex flex-wrap gap-2"><select value={mobTarget} onChange={e=>setMobTarget(e.target.value)} className="max-w-64 rounded bg-slate-950 px-2 py-1"><option value="">Escolha uma criatura do mapa</option>{(target?.mobs||[]).map(m=><option key={m.id} value={m.id}>{m.boss?'★ CHEFE · ':''}{m.name} · {m.id.slice(-8)}</option>)}</select><button disabled={!target||!mobTarget} onClick={()=>act('moveMob',{id:mobTarget,tx:+tileX,ty:+tileY})} className={btn+'bg-orange-800 hover:bg-orange-700'}>Mover para o tile</button><button disabled={!target||!mobTarget} onClick={()=>act('removeMob',{id:mobTarget})} className={btn+'bg-red-900 hover:bg-red-800'}>🗑 Remover criatura</button><select value={mobId} onChange={e=>setMobId(e.target.value)} className="rounded bg-slate-950 px-2 py-1">{Object.values(MONSTERS).map(m=><option key={m.id} value={m.id}>{m.boss?'★ CHEFE · ':''}{m.name}</option>)}</select><button disabled={!target} onClick={()=>act('spawnMob',{type:mobId,tx:+tileX,ty:+tileY})} className={btn+'bg-red-800 hover:bg-red-700'}>Invocar no tile</button></div></section>
      </div>}

      {!collapsed&&tab === 'logs' && (
        <div className="min-h-0 flex-1 overflow-auto bg-black/60 p-2 font-mono text-[11px] leading-5">
          {logs.map((l, i) => <div key={i} className={LOG_COLOR[l.type] || 'text-slate-300'}><span className="text-slate-600">{fmt(l.t)}</span> <b>[{l.type}]</b> {l.msg}</div>)}
          <div ref={logEnd} />
        </div>
      )}
    </div>
  );
}

