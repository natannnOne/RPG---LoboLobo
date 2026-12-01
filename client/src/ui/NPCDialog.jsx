import { useEffect, useRef, useState } from 'react';
import { socket } from '../net.js';

const quickReplies=['Quais missões você oferece?','Como posso ajudar?','O que sabe sobre montarias?','Quem é você?'];

export default function NPCDialog({data,player,onClose}){
  const [history,setHistory]=useState([]),[draft,setDraft]=useState('');
  const end=useRef(null),lastNpc=useRef(null);
  useEffect(()=>{setHistory(h=>{if(lastNpc.current!==data.npcId){lastNpc.current=data.npcId;return[{from:data.name,text:data.message}];}const last=h[h.length-1];if(last?.from===data.name&&last?.text===data.message)return h;return [...h,{from:data.name,text:data.message}].slice(-10);});if(lastNpc.current===data.npcId)setDraft('');},[data.npcId,data.message,data.name]);
  useEffect(()=>{end.current?.scrollIntoView({behavior:'smooth'});},[history]);
  const talk=text=>{const t=String(text||draft).trim();if(!t)return;setHistory(h=>[...h,{from:player.name||'Você',text:t}].slice(-10));socket.emit('npc:talk',{npcId:data.npcId,text:t});setDraft('');};
  const quest=data.quest,status=quest?.id===player.questId?(player.questProgress>=quest.count?'ready':'active'):data.status,progress=Math.min(quest?.id===player.questId?player.questProgress:(data.progress||0),quest?.count||1),reward=quest?.reward;
  return <div className="pointer-events-auto absolute inset-0 z-40 grid place-items-center bg-black/60 p-4" onMouseDown={e=>e.target===e.currentTarget&&onClose()}>
    <section className="w-[min(520px,96vw)] overflow-hidden rounded-2xl border border-amber-100/20 bg-gradient-to-b from-[#202d32] to-[#111720] text-slate-100 shadow-[0_22px_70px_#000c]">
      <header className="flex items-center gap-3 border-b border-white/10 bg-gradient-to-r from-emerald-950/80 to-slate-900/80 p-4">
        <div className="grid h-12 w-12 place-items-center rounded-xl border bg-black/20 text-2xl" style={{color:data.color,borderColor:`${data.color}66`}}>{data.icon}</div>
        <div className="min-w-0 flex-1"><h2 className="truncate font-black text-amber-100">{data.name}</h2><p className="text-[10px] uppercase tracking-[.17em] text-slate-400">{data.title}</p></div>
        <button onClick={onClose} className="rounded-lg px-3 py-2 text-slate-400 hover:bg-white/10 hover:text-white">✕</button>
      </header>
      <div className="max-h-56 space-y-2 overflow-y-auto p-4">
        {history.map((line,i)=><div key={`${i}-${line.from}`} className={`max-w-[92%] rounded-xl px-3 py-2 text-xs leading-relaxed ${line.from==='Você'||line.from===player.name?'ml-auto border border-sky-300/10 bg-sky-950/45 text-sky-100':'border border-amber-100/10 bg-black/20 text-slate-200'}`}><span className="mb-1 block text-[9px] font-black uppercase tracking-wider" style={{color:line.from===data.name?data.color:'#9bd9e8'}}>{line.from}</span>{line.text}</div>)}<div ref={end}/>
      </div>
      {quest&&<div className="mx-4 mb-3 rounded-xl border border-emerald-300/15 bg-emerald-950/25 p-3">
        <div className="flex items-start gap-2"><span className="text-lg">🧭</span><div className="min-w-0 flex-1"><div className="text-[9px] font-black uppercase tracking-widest text-emerald-200">Jornada · {status==='active'?'em andamento':status==='ready'?'pronta para entregar':status==='completed'?'concluída':status==='busy'?'outra jornada ativa':'disponível'}</div><h3 className="mt-1 text-sm font-bold">{quest.name}</h3><p className="mt-1 text-[10px] leading-relaxed text-slate-400">{quest.description}</p></div></div>
        {(status==='active'||status==='ready')&&<><div className="mt-3 flex justify-between text-[10px] text-slate-300"><span>{quest.objective}</span><b>{progress}/{quest.count}</b></div><div className="mt-1 h-1.5 overflow-hidden rounded-full bg-black/40"><div className="h-full rounded-full bg-emerald-300 transition-all" style={{width:`${progress/quest.count*100}%`}}/></div></>}
        <div className="mt-2 text-[9px] text-amber-100">◆ {reward?.axe||0} Axé · {reward?.xp||0} XP{reward?.classId==='boiadeiro'?' · 🐂 Manifestação Boiadeiro':''}</div>
        {status==='available'&&<button onClick={()=>socket.emit('npc:quest',{npcId:data.npcId,action:'accept'})} className="mt-3 w-full rounded-lg bg-emerald-500 px-3 py-2 text-xs font-black text-slate-950 hover:bg-emerald-400">Aceitar jornada</button>}
        {status==='ready'&&<button onClick={()=>socket.emit('npc:quest',{npcId:data.npcId,action:'claim'})} className="mt-3 w-full rounded-lg bg-amber-300 px-3 py-2 text-xs font-black text-slate-950 hover:bg-amber-200">Concluir e receber recompensa</button>}
        {status==='completed'&&reward?.classId&&player.ownedClasses?.includes(reward.classId)&&<p className="mt-2 text-[10px] font-bold text-emerald-200">✓ Manifestação Boiadeiro desbloqueada. Ela já pode ser selecionada no painel de arquétipos.</p>}
      </div>}
      {!quest&&<div className="mx-4 mb-3 rounded-lg border border-white/5 bg-white/[.03] p-2 text-[10px] text-slate-400">Converse sobre caminhos, equipamentos e aventuras. Perguntas simples recebem respostas situacionais.</div>}
      <div className="flex flex-wrap gap-1.5 px-4 pb-3">{quickReplies.map(q=><button key={q} onClick={()=>talk(q)} className="rounded-full border border-white/10 bg-white/[.04] px-2.5 py-1.5 text-[9px] text-slate-300 hover:border-amber-200/30 hover:bg-white/10">{q}</button>)}</div>
      <form onSubmit={e=>{e.preventDefault();talk();}} className="flex gap-2 border-t border-white/10 bg-black/15 p-3"><input value={draft} onChange={e=>setDraft(e.target.value)} maxLength={100} placeholder={`Fale com ${data.name}...`} className="min-w-0 flex-1 rounded-lg border border-white/10 bg-slate-950/80 px-3 py-2 text-xs outline-none focus:border-amber-300/50"/><button disabled={!draft.trim()} className="rounded-lg bg-amber-500 px-4 py-2 text-xs font-black text-slate-950 disabled:opacity-40">Enviar</button></form>
    </section>
  </div>;
}

