import { useMemo, useState } from 'react';
import { SHOP_CATALOG } from '@shared/loreAndWorldData.js';
import { GEAR, ITEMS } from '@shared/gameContent.js';
import { socket } from '../net.js';

const FILTERS=['Todos','Armas','Armaduras','Calçados','Amuletos','Suprimentos','Materiais','Chapéus','Acessórios','Manifestações'];
export default function ShopModal({player,mapId,onClose}){
  const [filter,setFilter]=useState('Todos');
  const items=useMemo(()=>SHOP_CATALOG.filter(i=>filter==='Todos'||i.category===filter),[filter]);
  const stats=id=>{const g=GEAR[id];return g?[g.attack&&`⚔ +${g.attack}`,g.defense&&`🛡 +${g.defense}`,g.speed&&`💨 +${Math.round(g.speed*100)}%`].filter(Boolean).join(' · '):'';};
  return <div className="pointer-events-auto absolute inset-0 z-40 grid place-items-center bg-[#080d16]/80 p-4 backdrop-blur-sm" onMouseDown={e=>e.target===e.currentTarget&&onClose()}>
    <section className="max-h-[88vh] w-[min(820px,97vw)] overflow-hidden rounded-2xl border border-amber-200/25 bg-[#101925] text-slate-100 shadow-[0_24px_100px_#000d]">
      <header className="relative overflow-hidden border-b border-amber-100/15 bg-gradient-to-r from-[#392b26] via-[#253746] to-[#152431] p-4">
        <div className="absolute inset-0 opacity-20" style={{backgroundImage:'radial-gradient(#f1d69a 1px, transparent 1px)',backgroundSize:'9px 9px'}}/>
        <div className="relative flex items-center justify-between"><div><div className="text-xl font-black text-amber-100">⚒ Mercado e Bancada de Graalia</div><div className="mt-1 text-xs text-slate-300">{mapId==='smith'?'Forja aberta · armas, armaduras e equipamentos.':mapId==='shop'?'Mercado aberto · chapéus, acessórios e suprimentos.':'Aproxime-se do Mercado ou da Forja para concluir suas compras.'}</div></div><div className="flex items-center gap-3"><span className="rounded-lg border border-amber-200/20 bg-black/20 px-3 py-2 text-sm text-amber-100">◆ {player.gralats||0} Axé</span><button onClick={onClose} className="rounded-lg px-3 py-2 hover:bg-white/10">✕</button></div></div>
      </header>
      <nav className="flex gap-1 overflow-x-auto border-b border-white/10 bg-black/15 p-2">{FILTERS.map(c=><button key={c} onClick={()=>setFilter(c)} className={`shrink-0 rounded-lg px-3 py-1.5 text-[10px] font-bold ${filter===c?'bg-amber-300 text-slate-950':'bg-white/5 text-slate-400 hover:text-white'}`}>{c==='Armas'?'⚔ ':c==='Armaduras'?'🛡 ':''}{c}</button>)}</nav>
      <div className="max-h-[68vh] overflow-y-auto p-4"><div className="grid gap-2 sm:grid-cols-2">{items.map(item=>{
        const gear=GEAR[item.gearId],owned=item.kind==='hat'&&(player.ownedHats||[]).includes(item.appearance)||item.kind==='shield'&&(player.ownedShields||[]).includes(item.appearance)||item.kind==='class'&&(player.ownedClasses||[]).includes(item.classId)||item.kind==='gear'&&(player.ownedGear||[]).includes(item.gearId),placeOk=player.role==='staff'||mapId===(item.kind==='gear'?'smith':'shop');
        const equipped=gear&&player.gear?.[gear.slot]===gear.id;
        const detail=item.kind==='item'?ITEMS[item.id]?.description:item.kind==='class'?item.description:gear?`${gear.description}${stats(gear.id)?` · ${stats(gear.id)}`:''}`:'Visual Paper Doll sincronizado';
        return <article key={item.id} className="group flex items-center gap-3 rounded-xl border border-white/10 bg-gradient-to-br from-white/[.055] to-transparent p-3 transition hover:border-amber-200/30 hover:bg-amber-100/[.04]">
          <span className="grid h-12 w-12 shrink-0 place-items-center rounded-xl border border-white/10 bg-[#0a111b] text-2xl shadow-inner">{item.icon}</span><div className="min-w-0 flex-1"><div className="text-[9px] font-bold uppercase tracking-widest text-emerald-300">{item.category}</div><b className="block truncate text-sm">{item.name}</b><small className="line-clamp-2 text-[10px] leading-4 text-slate-400">{detail}</small></div>
          <button disabled={owned||player.gralats<item.price||!placeOk} title={!placeOk?'Compra disponível na loja física correspondente':''} onClick={()=>socket.emit('shop:buy',item.id)} className={`shrink-0 rounded-lg px-3 py-2 text-[10px] font-black ${owned?'bg-emerald-950 text-emerald-300':player.gralats>=item.price&&placeOk?'bg-gradient-to-b from-amber-200 to-amber-400 text-slate-950 shadow-lg shadow-amber-950/30':'bg-slate-800 text-slate-500'}`}>{owned?(equipped?'Equipado':'Adquirido'):!placeOk?(item.kind==='gear'?'Forja':'Mercado'):`◆ ${item.price}`}</button>
          {item.kind==='item'&&['cristal','semente'].includes(item.id)&&(player.inventory?.[item.id]||0)>0&&<button disabled={mapId!=='shop'&&player.role!=='staff'} title="Vender materiais no Mercado" onClick={()=>socket.emit('shop:sell',item.id)} className="rounded-lg bg-emerald-800 px-2 py-2 text-[10px] disabled:opacity-40">Vender</button>}
        </article>;
      })}</div><div className="mt-4 flex flex-wrap items-center justify-between gap-2 rounded-xl border border-amber-100/10 bg-amber-950/15 p-3 text-[10px] text-slate-400"><span>Armas aumentam o dano. Armaduras reduzem golpes. Calçados aceleram seus passos.</span><span>Compre aqui e equipe pela Mochila.</span></div></div>
    </section>
  </div>;
}

