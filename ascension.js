'use strict'
// One Ascension occupies one slot. Both parent emitters remain at rank X
// internally so their arcs, stat bonuses and in-flight ordnance stay intact.
const HAND=0, HOST=1, SERAPH=2, LAKE=3, DELUGE=4, WALL=5
const THUNDERBOLT=6,MERCY=7,SEVEN=8,LONGINUS=9,HARPOON=10,SANCTUARY=11,BASTION=12,GEHENNA=13,MICHAEL=14
const ascensions=[
 {name:'The Hand of God',pair:[0,1],arc:'Bow + flanks',color:'#ffe598',
  text:'Solar broadsides pierce both flanks. Every third sweep splits struck hulls into crosses of light.'},
 {name:'The Heavenly Host',pair:[2,3],arc:'All bearings',color:'#7be9ff',
  text:'Winged guards fire guided volleys. Collect 8 XP to send all ready guards charging.'},
 {name:'The Seraphim',pair:[1,4],arc:'Bow + halo',color:'#fff1b5',
  text:'Six radiant wings stun enemies. Cleared shots feed the sweeping lance for three seconds.'},
 {name:'The Purgation Engine',pair:[4,5],arc:'Stern + pulse',color:'#ff684e',
  text:'Each toll detonates every fire pool. Overlapping rings stun and set survivors ablaze.'},
 {name:'The Deluge',pair:[2,5],arc:'Flanks + stern',color:'#ffb75b',
  text:'Rockets split into incendiary shards. Stern canisters scatter seeking missiles.'},
 {name:'The Praetorian Wall',pair:[0,3],arc:'Flanks + intercept',color:'#86ffdc',
  text:'Two ranks of escorts fire rolling broadsides and break formation for ramming runs.'},
 {name:'The Thunderbolt of Heaven',pair:[6,7],arc:'Bow · 120°',color:'#63eaff',
  text:'A piercing storm arrow forks lightning from every hull it strikes.'},
 {name:'The Mercy Seat',pair:[6,8],arc:'Bow + storm',color:'#89ffe4',
  text:'Block fire ahead. Each shot feeds a storm that strikes in every direction.'},
 {name:'The Seven Thunders',pair:[6,2],arc:'Bow + flanks',color:'#cb93ff',
  text:'Seven guided stars link their impact sites with lingering lightning.'},
 {name:'The Spear of Longinus',pair:[7,1],arc:'Bow · 50°',color:'#fff1ae',
  text:'A colossal spear leaves a burning beam. Triple piercing damage against captains and gatekeepers.'},
 {name:'The Royal Harpoon',pair:[7,9],arc:'Bow + flanks',color:'#58e5cf',
  text:'Skewer a line of ships and reel them into a crushing collision.'},
 {name:'The Sanctuary',pair:[8,4],arc:'Dome · 360°',color:'#c798ff',
  text:'A rose window absorbs enemy rounds, then shatters into piercing glass.'},
 {name:'The Iron Bastion',pair:[8,0],arc:'Armored flanks',color:'#ff8750',
  text:'Twin armored batteries catch enemy fire and return it in heavy broadsides.'},
 {name:'The Chains of Gehenna',pair:[9,5],arc:'Flanks + stern',color:'#ff5834',
  text:'Blazing chains pull ships into a furnace astern. Fire spreads between captives.'},
 {name:'The Order of Saint Michael',pair:[9,3],arc:'Interception · 360°',color:'#ffd877',
  text:'Winged knights drag ships into formation, dive together, then return to rearm.'}
]
const codexKey='pilgrims-path-ascensions-v1'
const forged=new Set()
try{
 for(const id of JSON.parse(localStorage.getItem(codexKey)||'[]'))if(ascensions[id])forged.add(id)
}catch{}
function recordAscension(id){
 forged.add(id)
 try{localStorage.setItem(codexKey,JSON.stringify([...forged]))}catch{}
}
function fused(i){return ascensions[p?.ascension]?.pair.includes(i)??false}
function availableAscensions(){
 if(p.ascension!=null)return []
 return ascensions.map((_,i)=>i).filter(id=>ascensions[id].pair.every(i=>synthesized[i]))
}
function parentNames(id){return ascensions[id].pair.map(i=>recipes[i][0]).join(' + ')}
function heraldry(id){
 const stars=Array.from({length:12},(_,j)=>'<use href="#star" transform="rotate('+j*30+' 50 50) translate(50 6) scale(.52)"/>').join('')
 return '<svg viewBox="0 0 100 100" class="seal" aria-hidden="true" fill="url(#leaf)" stroke="#2d132d" stroke-width="2" stroke-linejoin="round">'+
 '<circle cx="50" cy="50" r="39" fill="#29133f" stroke="#eeb953"/><g class="firmament">'+stars+'</g><use href="#crest'+id+'"/></svg>'
}
function codex(){
 const rows=ascensions.map((a,i)=>{
  const seen=forged.has(i)
  return '<button class="'+(seen?'known':'hiddenSeal')+'" '+(seen?'':'disabled')+'>'+heraldry(i)+
   '<b>'+(seen?a.name:'Undiscovered')+'</b><small>'+parentNames(i)+'</small><span>'+
   (seen?a.text:'Forge this pair to reveal its entry.')+'</span><em>'+(seen?'♪  Hear Weapon':'✦')+'</em></button>'
 }).join('')
 overlay('codex','<small>Royal Arsenal · '+forged.size+' / '+ascensions.length+' discovered</small><h1>Ascension Codex</h1>'+
 '<p>Equip a listed pair of Synthesis weapons for a 15% chance of an Ascension card per draw. Merge them to free a slot.<br>One Ascension per voyage · No warrant required</p><div class="folios">'+rows+'</div><button>Back to Arsenal</button>',
 [...ascensions.map((_,id)=>()=>globalThis.PilgrimMusic?.fire(weapons.length+id)),()=>arsenal(returnMode)])
}
let fusionTime=0
function ascend(id){
 if(!availableAscensions().includes(id))return
 const a=ascensions[id]
 installAscension(id)
 if(fused(3)&&id===MICHAEL)p.guards=[]
 if(fused(pinned))pinned=-1
 for(const i of a.pair)cool[i]=0
 p.synthesisUntil=0
 recordAscension(id)
 fusionTime=0
 overlay('fusion','<small>✦  Ascension  ✦</small><div class="union">'+a.pair.map(i=>miniature(i,true)).join('')+heraldry(id)+'</div><h1>'+a.name+'</h1><p>'+a.arc+' · One weapon slot freed</p>',[])
 globalThis.PilgrimMusic?.fire(weapons.length+ascensions.length)
}
function fusionFrame(dt){
 fusionTime+=dt
 if(fusionTime>=2.65)resume()
}

function installAscension(id){
 p.ascension=id
 p.divine={wait:0,stored:0,serial:0,sweeps:0,wall:0,ram:0,rally:0,chargeUntil:0}
}
function ascendedSound(x=0){
 globalThis.PilgrimMusic?.fire(weapons.length+p.ascension,false,x)
}
function ascendedAttack(i){
 if(!fused(i))return 1
 if(p.ascension===SANCTUARY)return 4
 // Extra salvos and reactions supply the remaining damage, depending on formation.
 return [2.65,1.75,2.55,1.9,1.65,2.15][p.ascension]
}
function holyRay(origin,a,length,damage,color,except){
 effect(origin,length,color,.31,{ray:a})
 for(const e of foes){
  if(e===except||e.hp<=0)continue
  const d=dist(origin,e),b=angle(origin,e)-a
  if(d<=length&&Math.cos(b)>0&&Math.abs(d*Math.sin(b))<e.r+15)e.hp-=weaponDamage(damage)
 }
}
function sunCross(e){
 for(let j=0;j<4;j++)holyRay(e,p.bank+j*Math.PI/2,areaRadius(207),420,gold,e)
 effect(e,80,ivory,.42,{flash:true,ascended:true})
}
function unfoldWings(caught){
 const a=t*1.7,r=areaRadius(325)
 for(let j=0;j<6;j++)holyRay(p,a+j*Math.PI/3,r,380,j%2?gold:ivory)
 effect(p,r,gold,.68,{wings:a})
 if(caught)p.divine.chargeUntil=t+3
}
function purge(){
 const fires=fx.filter(f=>f.burn&&f.life>0)
 if(!fires.length)return
 const r=areaRadius(176)
 for(const f of fires){
  effect(f,r,'#ff5032',.65,{eruption:true})
  f.life=0
 }
 for(const e of foes){
  const overlap=fires.filter(f=>dist(e,f)<=r+e.r).length
  if(!overlap)continue
  e.hp-=weaponDamage(407*overlap)
  e.burningUntil=t+2.6
  if(overlap>1&&e.type!==3){
   e.stun=1.5;e.pushAngle=angle(p,e);e.impulse=75
  }
 }
}
function guidedFan(origin,a,count,spread,damage,kind){
 for(let n=0;n<count;n++){
  const dir=a+(n-(count-1)/2)*spread
  shoot(origin,dir,565,baseDamage(damage),gold,1.34*(1+p.reach/100),{seek:true,bearing:dir,divine:kind})
 }
}
function rainFire(q){
 effect(q,areaRadius(52),amber,1.65,{burn:baseDamage(68),ascended:true,ember:true})
}
function wallPost(i){
 const side=i%2?1:-1
 const q=polar(p,p.bank,side*101)
 return {...polar(q,p.bank+Math.PI/2,(Math.floor(i/2)-2)*46),bank:p.bank}
}
function wallVolley(dt){
 const d=p.divine
 d.wall-=dt*attackRate()
 if(d.wall>0||!foes.some(e=>dist(p,e)<weaponRange(0)+155))return
 const row=d.row??0
 d.row=(row+1)%5
 d.wall=row===4?.48:.094
 for(let side=0;side<2;side++){
  const g=p.guards[2*row+side]
  if(g.state!=='ready'||dist(g,wallPost(2*row+side))>24)continue
  const dir=p.bank+(side?0:Math.PI)
  const aim=foes.find(e=>e.hp>0&&dist(e,g)<weaponRange(0)&&Math.cos(angle(g,e)-dir)>.82)
  shoot(g,aim?angle(g,aim):dir,875,baseDamage(175),ivory,weaponRange(0)/875,{pierce:new Set(),divine:WALL})
  ascendedSound((row%2?1:-1)*380)
 }
}
function paintSacred(f,u){
 if(f.ray!==undefined){
  const end=polar(f,f.ray,f.r)
  line(f,end,f.color+'55',28*(1-u))
  line(f,end,f.color,10*(1-u))
  line(f,end,ivory,3)
  flare(end,15,ivory)
 }else if(f.wings!==undefined){
  const r=f.r*Math.min(1,u*4)
  ring(f,r*.65,'#ffd06088');ring(f,r*.68,ivory)
  for(let i=0;i<6;i++){
   const a=f.wings+i*Math.PI/3
   for(let j=0;j<9;j++){
    const root=polar(f,a,r*(.16+j*.082))
    line(root,polar(root,a+.54+u*.4,r*(.4-j*.039)),j%2?ivory:gold,8-j*.64)
   }
  }
 }else{
  const r=f.r*(1-(1-u)**3)
  ring(f,r,'#ff441423',true);ring(f,r,'#ff411e');ring(f,r*.9,'#ffae45')
  sparks(f,u,f.r,amber,24)
 }
}
function paintRegalia(){
 const id=p.ascension
 if(id===HAND){
  for(const side of [-1,1])for(let i=-2;i<=2;i++){
   const port=polar(polar(p,p.bank,side*28),p.bank+Math.PI/2,i*12)
   line(port,polar(port,p.bank,side*14),gold,6)
   flare(port,6+Math.sin(t*12+i)*3,ivory)
  }
 }else if(id===SERAPH){
  for(let j=0;j<6;j++){
   const a=t*1.7+j*Math.PI/3
   const q=polar(p,a,75)
   line(q,polar(p,a+Math.PI/3,75),'#ffda8555',2)
   flare(q,p.divine.chargeUntil>t?18:8,gold)
  }
 }else if(id===LAKE){
  for(let j=0;j<12;j++){
   const a=t*.86+j*Math.PI/6
   line(polar(p,a,56),polar(p,a+.28,64),j%2?amber:'#ff5944',4)
  }
 }else if(id===WALL){
  for(const side of [-1,1]){
   const q=polar(p,p.bank,101*side)
   line(polar(q,p.bank+Math.PI/2,104),polar(q,p.bank-Math.PI/2,104),'#81ffdc77',4)
  }
 }else if(id===HOST){
  for(const g of p.guards||[]){
   for(const side of [-1,1]){
    const q=polar(g,g.bank,side*12)
    line(q,polar(q,g.bank+Math.PI/2,24),blue,5)
    line(q,polar(q,g.bank,side*11),gold,4)
   }
  }
 }else if(id===DELUGE){
  for(let j=-2;j<=2;j++){
   const a=p.bank+Math.PI/2+j*.38
   line(polar(p,a,39),polar(p,a,52+6*Math.sin(t*13+j)),amber,4)
  }
 }
}
