import { useEffect, useRef, useState } from 'react';
import { socket } from './net.js';
import { buildMap } from '@shared/world.js';
import { getClass } from '@shared/umbandaClasses.js';
import { LIMITS, SKINS, HAIRS, TUNICS, HATS, SWORDS, SHIELDS, ORIXA_SKINS, randomAppearance, defaultAppearance } from '@shared/appearance.js';
import RCPanel from './ui/RCPanel.jsx';
import GameHUD from './ui/GameHUD.jsx';
import QuestAndLoreModal from './ui/QuestAndLoreModal.jsx';
import ShopModal from './ui/ShopModal.jsx';
import WorldMapModal from './ui/WorldMapModal.jsx';
import NPCDialog from './ui/NPCDialog.jsx';

const LABELS = { skin: ['Pele', i => SKINS[i]], hair: ['Cabelo', i => HAIRS[i]], tunic: ['Túnica', i => TUNICS[i]], hat: ['Chapéu', i => HATS[i]], sword: ['Espada', i => SWORDS[i]], shield: ['Escudo', i => SHIELDS[i]] };
const pe = 'pointer-events-auto';
const mobileQuery = () => window.matchMedia('(pointer: coarse)').matches || navigator.maxTouchPoints > 0 || /Android|iPhone|iPad|iPod|Mobile/i.test(navigator.userAgent);

function MobileControls({player}) {
  const pad=useRef(null),pointer=useRef(null),origin=useRef({x:0,y:0});
  const [now,setNow]=useState(Date.now());useEffect(()=>{const t=setInterval(()=>setNow(Date.now()),150);return()=>clearInterval(t);},[]);
  const cls=getClass(player?.classId),positions={Q:'col-start-2',E:'col-start-1 row-start-2',R:'col-start-2 row-start-2',F:'col-start-3 row-start-2'},skillButton=key=>{const skill=cls.skills[key],left=Math.max(0,(player?.cooldowns?.[key]||0)-now),pct=left?Math.max(5,left/skill.cooldown*100):0;return <button key={key} aria-label={`${key}: ${skill.name}${left?`, recarrega em ${(left/1000).toFixed(1)} segundos`:''}`} className={`mobile-action relative overflow-hidden ${positions[key]}`} onPointerDown={press(key)}><span className="absolute inset-x-0 bottom-0 bg-black/65" style={{height:`${pct}%`}}/><span className="relative">{key}{left>0&&<small className="absolute inset-0 grid place-items-center bg-black/45 text-[10px]">{(left/1000).toFixed(1)}s</small>}</span></button>;};
  const sendMove=(x,y)=>window.dispatchEvent(new CustomEvent('game:mobile-move',{detail:{x,y}}));
  const action=name=>window.dispatchEvent(new CustomEvent('game:mobile-action',{detail:{action:name}}));
  const move=e=>{if(pointer.current!==e.pointerId)return;const max=43,dx=e.clientX-origin.current.x,dy=e.clientY-origin.current.y,len=Math.hypot(dx,dy),scale=len>max?max/len:1;pad.current?.style.setProperty('--stick-x',`${dx*scale}px`);pad.current?.style.setProperty('--stick-y',`${dy*scale}px`);sendMove(dx*scale/max,dy*scale/max);};
  const start=e=>{e.preventDefault();e.stopPropagation();pointer.current=e.pointerId;origin.current={x:e.clientX,y:e.clientY};pad.current?.setPointerCapture(e.pointerId);move(e);};
  const end=e=>{e.preventDefault();e.stopPropagation();if(pointer.current!==e.pointerId)return;pointer.current=null;pad.current?.releasePointerCapture?.(e.pointerId);pad.current?.style.setProperty('--stick-x','0px');pad.current?.style.setProperty('--stick-y','0px');sendMove(0,0);};
  const press=name=>e=>{e.preventDefault();e.stopPropagation();action(name);};
  return <div className="mobile-controls pointer-events-none absolute inset-0 z-20 select-none" aria-label="Controles de toque">
    <div ref={pad} className="mobile-joystick pointer-events-auto absolute bottom-4 left-3 grid h-[104px] w-[104px] touch-none place-items-center rounded-full border border-white/25 bg-slate-950/45 shadow-lg backdrop-blur-sm" onPointerDown={start} onPointerMove={move} onPointerUp={end} onPointerCancel={end}>
      <div className="pointer-events-none absolute inset-3 rounded-full border border-white/10"/><div className="mobile-stick pointer-events-none z-10 grid h-12 w-12 place-items-center rounded-full border border-white/40 bg-gradient-to-br from-slate-100/70 to-slate-400/40 text-xl text-white shadow-lg">✦</div><span className="pointer-events-none absolute bottom-1 text-[8px] font-bold uppercase tracking-widest text-white/60">Mover</span>
    </div>
    <div className="pointer-events-auto absolute bottom-4 right-2 grid grid-cols-3 items-end gap-1 touch-none">
      {skillButton('Q')}<button className="mobile-action mobile-action-small col-start-3 row-start-1" aria-label="Atacar" onPointerDown={press('attack')}>⚔</button>
      {skillButton('E')}{skillButton('R')}{skillButton('F')}
      <button className="mobile-action mobile-action-small col-start-3 row-start-3" aria-label="Interagir ou coletar" onPointerDown={press('interact')}>✋</button>
    </div>
  </div>;
}

function Customizer({ app, onChange, onClose }) {
  return (
    <div className={`${pe} absolute right-3 top-14 max-h-[82vh] w-[min(18rem,calc(100vw-1.5rem))] overflow-y-auto rounded-lg border border-slate-600 bg-slate-900/95 p-3 text-xs text-slate-100 shadow-2xl`}>
      <div className="mb-2 flex items-center justify-between font-bold"><span>Aparência (Paper Doll)</span><button onClick={onClose} className="px-1 hover:text-red-400">✕</button></div>
      {Object.entries(LABELS).map(([k, [label, show]]) => (
        <div key={k} className="mb-1 flex items-center gap-2">
          <span className="w-14 text-slate-400">{label}</span>
          <button className="rounded bg-slate-700 px-2 hover:bg-slate-600" onClick={() => onChange({ ...app, [k]: (app[k] + LIMITS[k] - 1) % LIMITS[k] })}>‹</button>
          <span className="flex flex-1 items-center justify-center gap-1">{show(app[k]).startsWith('#') ? <i className="inline-block h-3 w-6 rounded border border-black/40" style={{ background: show(app[k]) }} /> : show(app[k])}</span>
          <button className="rounded bg-slate-700 px-2 hover:bg-slate-600" onClick={() => onChange({ ...app, [k]: (app[k] + 1) % LIMITS[k] })}>›</button>
        </div>
      ))}
      <div className="mb-1 flex items-center gap-2">
        <span className="w-14 text-slate-400">Traje</span>
        <button className="rounded bg-slate-700 px-2 hover:bg-slate-600" onClick={() => onChange({ ...app, outfit: app.outfit === 1 ? 0 : 1 })}>‹</button>
        <span className="flex flex-1 items-center justify-center gap-1">{app.outfit === 1 ? 'Mago Viajante' : 'Paper Doll'}</span>
        <button className="rounded bg-slate-700 px-2 hover:bg-slate-600" onClick={() => onChange({ ...app, outfit: app.outfit === 1 ? 0 : 1 })}>›</button>
      </div>
      <div className="mt-3 border-t border-white/10 pt-3">
        <div className="mb-1 flex items-center justify-between"><b className="text-[10px] uppercase tracking-widest text-amber-200">Trajes inspirados nos Orixás</b><button className="text-[9px] text-slate-400 hover:text-white" onClick={()=>onChange({...app,orixaSkin:null})}>Visual do arquétipo</button></div>
        <p className="mb-2 text-[9px] leading-relaxed text-slate-400">Visuais de fantasia em homenagem às cores e forças dos Orixás.</p>
        <div className="grid grid-cols-2 gap-1.5">{Object.entries(ORIXA_SKINS).map(([id,look])=><button key={id} onClick={()=>onChange({...app,...look.appearance})} className={`flex min-w-0 items-center gap-2 rounded-lg border p-1.5 text-left transition hover:bg-white/10 ${app.orixaSkin===id?'border-amber-200/70 bg-amber-200/10':'border-white/10 bg-white/[.03]'}`}><span className="grid h-8 w-8 shrink-0 place-items-center rounded-lg text-base" style={{color:look.color,background:`${look.color}20`,boxShadow:`inset 0 0 0 1px ${look.color}55`}}>{look.icon}</span><span className="min-w-0"><b className="block truncate text-[10px]" style={{color:look.color}}>{look.name}</b><small className="block truncate text-[8px] text-slate-400">{look.caption}</small></span></button>)}</div>
      </div>
      <button className="mt-2 w-full rounded bg-indigo-600 py-1 hover:bg-indigo-500" onClick={() => onChange(randomAppearance())}>🎲 Aleatório</button>
    </div>
  );
}

function Login({ onDone,isMobile=false }) {
  const [name, setName] = useState(''), [pw, setPw] = useState(''), [err, setErr] = useState(''), [busy, setBusy] = useState(false);
  useEffect(() => {
    const onConnectError = () => { setBusy(false); setErr('Não foi possível conectar ao servidor. Tente novamente.'); };
    socket.on('connect_error', onConnectError);
    return () => socket.off('connect_error', onConnectError);
  }, []);
  const submit = e => {
    e.preventDefault(); setBusy(true); setErr('');
    const timeout = window.setTimeout(() => { setBusy(false); setErr('O servidor demorou para responder. Tente entrar novamente.'); }, 10000);
    socket.emit('login', { name, password: pw, appearance: randomAppearance() }, r => {
      window.clearTimeout(timeout);
      setBusy(false);
      if (!r) { setErr('Resposta inválida do servidor. Tente novamente.'); return; }
      r.ok ? onDone(name) : setErr(r.error || 'Não foi possível entrar.');
    });
  };
  return (
    <div className={`${pe} absolute inset-0 grid place-items-center bg-black/70`}>
      <form onSubmit={submit} className="w-80 rounded-xl border border-amber-500/40 bg-slate-900 p-6 text-slate-100 shadow-2xl">
        <h1 className="mb-1 text-center text-2xl font-bold text-amber-300">🐺 LokoLobo Brazil</h1>
        <p className="mb-4 text-center text-xs text-slate-400">{isMobile?'Controles de toque para mover, usar poderes e interagir':'WASD/Setas mover • Q E R F poderes • G interagir/porta • Espaço golpear • Enter chat • F2 RC'}</p>
        <input autoFocus={!isMobile} value={name} onChange={e => setName(e.target.value)} placeholder="Nome (3–14 letras)" className="mb-2 w-full rounded bg-slate-800 px-3 py-2 outline-none ring-1 ring-slate-600 focus:ring-amber-400" />
        <input type="password" value={pw} onChange={e => setPw(e.target.value)} placeholder="Senha (opcional; staff obrigatória)" className="mb-3 w-full rounded bg-slate-800 px-3 py-2 outline-none ring-1 ring-slate-600 focus:ring-amber-400" />
        {err && <div className="mb-2 text-sm text-red-400">{err}</div>}
        <button disabled={busy || name.length < 3} className="w-full rounded bg-amber-500 py-2 font-bold text-slate-900 hover:bg-amber-400 disabled:opacity-40">{busy ? 'Entrando…' : 'Entrar'}</button>
      </form>
    </div>
  );
}

function GameApp() {
  const [logged, setLogged] = useState(false), [me, setMe] = useState({}), [mapName, setMapName] = useState(''), [mapId, setMapId] = useState('overworld');
  const [isMobile,setIsMobile]=useState(()=>mobileQuery());
  const [chat, setChat] = useState([]), [banner, setBanner] = useState(null), [toast, setToast] = useState(null);
  const [rc, setRc] = useState(false), [custom, setCustom] = useState(false), [app, setApp] = useState(defaultAppearance()), [worldModal,setWorldModal]=useState(''),[npcDialog,setNpcDialog]=useState(null);
  const [loginMsg, setLoginMsg] = useState(''), input = useRef(null), role = useRef('player');
  role.current = me.role;

  const openRC = () => socket.emit('rc:open');

  useEffect(() => {
    const checkMobile=()=>setIsMobile(mobileQuery());window.addEventListener('resize',checkMobile);const coarse=window.matchMedia('(pointer: coarse)');coarse.addEventListener?.('change',checkMobile);
    const h = {
      'map:state': s => { setNpcDialog(null);setMe(m => ({ ...m, ...s.you })); setApp(s.you.app); setMapId(s.mapId); setMapName(buildMap(s.mapId).name); },
      'you:update': u => {setMe(m => ({ ...m, ...u }));if(u.appearance)setApp(u.appearance);},
      appearance: a => {setApp(a);setMe(m=>({...m,app:a}));},
      'quest:update': u => setMe(m=>({...m,...u})),
      'npc:dialog': d => setNpcDialog(d),
      'skill:rejected': ({remaining}) => { setToast({text:`Habilidade recarregando · ${(remaining/1000).toFixed(1)}s`,kind:'warn'});clearTimeout(window.__tt);window.__tt=setTimeout(()=>setToast(null),1100); },
      'class:rejected': ({remaining}) => { setToast({text:`Aguarde ${(remaining/1000).toFixed(0)}s para trocar novamente.`,kind:'warn'});clearTimeout(window.__tt);window.__tt=setTimeout(()=>setToast(null),1800); },
      chat: c => setChat(l => [...l.slice(-30), c]),
      'chat:private': c => setChat(l => [...l.slice(-30), c]),
      'discord:message': c => setChat(l => [...l.slice(-30), c]),
      broadcast: b => { setBanner(b); clearTimeout(window.__bn); window.__bn = setTimeout(() => setBanner(null), 7000); },
      toast: t => { setToast(t); clearTimeout(window.__tt); window.__tt = setTimeout(() => setToast(null), 3500); },
      'rc:granted': () => setRc(true),
      'rc:denied': () => setToast({ text: 'Acesso negado: apenas Staff.', kind: 'warn' }),
      kicked: ({ reason }) => { setLogged(false); setRc(false); setLoginMsg(reason); },
      disconnect: () => { setLogged(false); setRc(false); setLoginMsg('Conexão perdida.'); },
    };
    Object.entries(h).forEach(([e, f]) => socket.on(e, f));
    const key = e => {
      const el=e.target,typing=el?.isContentEditable||['INPUT','TEXTAREA','SELECT'].includes(el?.tagName);
      if (e.key === 'F2'&&!typing) { e.preventDefault(); openRC(); }
      else if (e.key === 'Enter' && !typing) { e.preventDefault(); input.current?.focus(); }
      else if (e.key === 'Escape') document.activeElement?.blur?.();
    };
    window.addEventListener('keydown', key);
    return () => { Object.entries(h).forEach(([e, f]) => socket.off(e, f)); window.removeEventListener('keydown', key);window.removeEventListener('resize',checkMobile);coarse.removeEventListener?.('change',checkMobile); };
  }, []);

  const send = e => {
    if (e.key !== 'Enter') return;
    const t = e.target.value.trim(); e.target.value = '';
    if (t === '/rc') openRC();
    else if (t.startsWith('/e ')) socket.emit('emote', t.slice(3).trim());
    else if (/^\/w\s+/i.test(t)) {const [,to,...words]=t.match(/^\/w\s+(\S+)\s+(.+)$/i)||[];if(to)socket.emit('chat:private',{to,message:words.join(' ')});else setToast({text:'Use /w Nome mensagem para enviar no privado.',kind:'warn'});}
    else if (t) socket.emit('chat', t);
    e.target.blur();
  };
  const hpPct = me.maxHp ? (me.hp / me.maxHp) * 100 : 0;

  return (
    <div className="absolute inset-0 text-slate-100">
      {logged && (
        <>
          <GameHUD player={me} mapName={mapName} mapId={mapId} isMobile={isMobile} onOpenLore={()=>setWorldModal('lore')} onOpenShop={()=>setWorldModal('shop')} onOpenMap={()=>setWorldModal('map')}/>
          {isMobile&&<MobileControls player={me}/>}
          <div className={`${pe} absolute ${isMobile?'right-2 top-2 gap-1':'right-3 top-3 gap-2'} flex text-xs`}>
            <button onClick={() => setCustom(v => !v)} className={`rounded-lg bg-slate-950/75 ring-1 ring-white/15 backdrop-blur ${isMobile?'px-2 py-1.5 text-[10px]':'px-3 py-1 hover:bg-slate-700'}`}>👕{isMobile?'':' Aparência'}</button>
            {me.role === 'staff' && <button onClick={openRC} className={`rounded-lg bg-amber-500/90 font-bold text-slate-950 ${isMobile?'px-2 py-1.5 text-[10px]':'px-3 py-1 hover:bg-amber-500'}`}>{isMobile?'RC':'RC (F2)'}</button>}
          </div>
          {custom && <Customizer app={app} onChange={a => { setApp(a); socket.emit('appearance', a); }} onClose={() => setCustom(false)} />}
          <div className={`absolute ${isMobile?'bottom-[112px] left-2 w-[min(52vw,17rem)]':'bottom-3 left-3 w-96 max-w-[90vw]'} text-xs`}>
            <div className={`mb-1 overflow-hidden rounded bg-black/45 p-1.5 [text-shadow:0_1px_2px_#000] ${isMobile?'max-h-14 text-[10px]':'max-h-40'}`}>
              {chat.slice(-8).map((c, i) => <div key={i} className={c.private?'text-violet-100':''}>{c.private&&<span className="mr-1 rounded bg-violet-500/30 px-1 text-[9px]">PRIVADO</span>}<b className="text-amber-200">{c.name}{c.private?(c.id===socket.id?` → ${c.to||'você mesmo'}`:' → você'):''}:</b> {c.text}</div>)}
            </div>
            <input ref={input} data-game-text-input onKeyDown={e=>{e.stopPropagation();send(e);}} maxLength={120} placeholder="Enter: chat • /w Nome mensagem: privado • /e emote" className={`${pe} w-full rounded bg-slate-900/90 px-2 py-1.5 outline-none ring-1 ring-slate-600 focus:ring-amber-400`} />
          </div>
          {banner && <div className="absolute inset-x-0 top-16 mx-auto w-fit max-w-[80vw] animate-pulse rounded-lg border-2 border-amber-400 bg-black/80 px-6 py-3 text-center text-lg font-bold text-amber-300 shadow-2xl">📢 {banner.text}<div className="text-xs font-normal text-slate-400">— {banner.from}</div></div>}
          {toast && <div className={`absolute ${isMobile?'bottom-[11.5rem] max-w-[82vw] text-center text-xs':'bottom-24 text-sm'} left-1/2 z-50 -translate-x-1/2 rounded-lg px-3 py-2 shadow-xl ${toast.kind === 'warn' ? 'bg-red-900/90' : 'bg-slate-800/90'}`}>{toast.text}</div>}
          {rc && <RCPanel onClose={() => setRc(false)} />}
          {worldModal==='lore'&&<QuestAndLoreModal player={me} onClose={()=>setWorldModal('')}/>}
          {worldModal==='shop'&&<ShopModal player={me} mapId={mapId} onClose={()=>setWorldModal('')}/>}
          {worldModal==='map'&&<WorldMapModal player={me} mapId={mapId} onClose={()=>setWorldModal('')}/>}
          {npcDialog&&<NPCDialog data={npcDialog} player={me} onClose={()=>setNpcDialog(null)}/>}
        </>
      )}
      {!logged && (<>
        {loginMsg && <div className="absolute inset-x-0 top-6 z-10 mx-auto w-fit rounded bg-red-900 px-4 py-2 text-sm">{loginMsg}</div>}
        <Login isMobile={isMobile} onDone={() => { setLoginMsg(''); setLogged(true); }} />
      </>)}
    </div>
  );
}

export default function App() {
  return <GameApp/>;
}
