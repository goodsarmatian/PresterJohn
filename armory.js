'use strict'
const ELMO=6,BOW=7,MARTYR=8,IRONS=9
const wardHalfArc=Math.PI/3
const stormInk='#73deff',wardInk='#8affdc',ironInk='#ffab65'
function fireArmament(i,rank,dt){
 const high=synthesized[i],rate=attackRate()
 cool[i]=Math.max(0,cool[i]-dt*rate)
 if(i===BOW){
  // Charge while coasting or strafing. A sustained turn breaks the draw.
  p.bowHeading??=p.bank
  if(Math.cos(p.bank-p.bowHeading)<Math.cos(.095)){
   p.bowHeading=p.bank;p.draw=0
  }
  p.draw=Math.min(1,(p.draw||0)+dt*rate/(1.45-.055*rank))
  if(p.draw<1)return
 }
 if(i===MARTYR){
  p.wardDelay=Math.max(0,(p.wardDelay||0)-dt*rate)
  // A trickle charge makes a shield-only start viable against rammers.
  p.wardPower=Math.min(4,(p.wardPower||0)+dt*rate*(high?1.6:.56))
  if(p.wardPower<1)return
 }
 if(cool[i]>0)return
 const reach=weaponRange(i)
 const targets=foes.filter(e=>e.hp>0&&!(i===IRONS&&e.hook?.damage)&&dist(p,e)<=reach&&covers(i,angle(p,e)))
 if(!targets.length)return
 targets.sort((a,b)=>dist(p,a)-dist(p,b))
 const first=targets[0],a=angle(p,first)
 globalThis.PilgrimMusic?.fire(i,high)
 if(i===ELMO){
  cool[i]=1.03-.045*rank
  const seen=new Set([first]),queue=[[p,first,0]]
  const limit=high?15:2+Math.ceil(rank/2)
  for(const [from,to,depth] of queue){
   effect(from,0,stormInk,.31,{arcEnd:{x:to.x,y:to.y},ascended:high})
   to.hp-=weaponDamage((33+rank*13)*(high?1.65:1)*Math.max(.5,1-depth*.1))
   if(seen.size>=limit)continue
   const next=foes.filter(e=>e.hp>0&&!seen.has(e)&&dist(to,e)<areaRadius(185+rank*6))
   next.sort((a,b)=>dist(to,a)-dist(to,b))
   for(const e of next.slice(0,Math.min(limit-seen.size,high?2:1))){
    seen.add(e);queue.push([to,e,depth+1])
   }
  }
 }else if(i===BOW){
  p.draw=0;p.bowHeading=p.bank
  shoot(p,a,1720,baseDamage(145+rank*68),gold,reach/1720,{arrow:true,pierce:new Set(),ascended:high})
 }else if(i===MARTYR){
  const charge=p.wardPower
  p.wardPower=0;cool[i]=high?.66:.48
  const damage=weaponDamage((40+rank*16)*(1+.55*(charge-1))*(high?1.85:1))
  const end=polar(p,a,high?reach:dist(p,first))
  effect(p,0,wardInk,.36,{retort:end,ascended:high})
  for(const e of foes){
   const b=angle(p,e)-a,d=dist(p,e)
   if(e===first||high&&d<reach&&Math.cos(b)>0&&Math.abs(d*Math.sin(b))<e.r+18)e.hp-=damage
  }
 }else{
  cool[i]=1.48-.071*rank
  for(const side of [-1,1]){
   const victims=targets.filter(e=>Math.cos(angle(p,e)-p.bank)*side>0).slice(0,high?3:1)
   for(const e of victims){
    e.hook={until:t+.72,side,rank,high,impact:t+.32,damage:weaponDamage(34+rank*13)}
    if(high)e.linkHP??=e.hp
    effect(e,31,ironInk,.24,{flash:true,ascended:high})
   }
  }
 }
}
function absorbRound(s){
 if(!ranks[MARTYR]||p.wardDelay>0||dist(s,p)>84)return false
 const bearing=angle(p,s)
 if(!covers(MARTYR,bearing)||Math.cos(s.a-bearing)>=0)return false
 p.wardDelay=.85-.055*ranks[MARTYR]
 p.wardPower=Math.min(4,(p.wardPower||0)+1.35)
 effect(s,48,wardInk,.34,{flash:true,ascended:synthesized[MARTYR]})
 return true
}
function haulLines(dt){
 for(const e of foes){
  const h=e.hook
  if(!h)continue
  if(h.damage&&t>=h.impact){
   e.hp-=h.damage;h.damage=0
   effect(e,34,ironInk,.22,{flash:true,ascended:h.high})
  }
  if(t>=h.until){delete e.hook;delete e.linkHP;continue}
  if(e.type===3||e.hp<=0||e.frozenUntil>t)continue
  const dest=polar(p,p.bank,h.side*108)
  const step=Math.min(dist(dest,e),dt*(e.captain!=null?135:700))
  Object.assign(e,polar(e,angle(e,dest),step))
  if(h.collided)continue
  const other=foes.find(q=>q!==e&&q.hp>0&&dist(e,q)<e.r+q.r+9)
  if(!other)continue
  h.collided=true
  if(other.hook)other.hook.collided=true
  const damage=weaponDamage(48+h.rank*17)
  e.hp-=damage;other.hp-=damage
  effect(e,58,ironInk,.35,{blast:true,ascended:h.high})
 }
}
function shareChainDamage(){
 // Record all direct damage before distributing it. Shared damage never echoes.
 const linked=foes.filter(e=>e.hook?.high)
 if(linked.length===0)return
 const losses=linked.map(e=>Math.max(0,e.linkHP-Math.max(0,e.hp)))
 const total=losses.reduce((a,b)=>a+b,0)
 linked.forEach((e,i)=>{
  e.hp-=(total-losses[i])*.32
  e.linkHP=e.hp
 })
}

// Emissive trails sit under hard pixel highlights. The same painters run in the Arsenal.
function paintArc(a,b,high,time,u){
 const ink=high?'#c69aff':stormInk
 const dir=angle(a,b),d=dist(a,b),steps=Math.min(32,Math.ceil(d/15))
 let prev=a
 for(let j=1;j<=steps;j++){
  const seed=Math.floor(time*28)+j*37+a.x
  const q=polar(polar(a,dir,d*j/steps),dir+Math.PI/2,j===steps?0:Math.sin(seed*7.21+Math.sin(seed*2.1)*4)*11)
  line(prev,q,ink+'42',high?14:9);line(prev,q,ink,high?6:4);line(prev,q,ivory,2)
  if(j%4===2)line(q,polar(q,dir+Math.sin(seed)*1.8,18),ink,1.6)
  prev=q
 }
 halo(b,high?66:50,ink,.43);flare(b,15,ivory);sparks(b,u,42,ink,8)
}
function paintBow(q,a,power,high){
 const n=polar(q,a,50),ink=high?'#ff9446':gold
 const tail=polar(n,a,-24*power)
 for(const side of [-1,1]){
  const tip=polar(polar(n,a,-13),a+side*Math.PI/2,32)
  line(n,tip,ink,4);line(tip,tail,ivory,1.5)
  if(high)line(tip,polar(tip,a,16),amber,3)
 }
 line(tail,polar(n,a,13),ink,3)
 halo(n,12+power*40,ink,power*.65);flare(n,5+power*8,ivory)
}
function paintArrow(s,time){
 const pulse=Math.sin(time*34)
 const ink=s.ascended?'#ff994e':gold
 const tail=polar(s,s.a,-85)
 line(tail,s,ink+'44',13);line(tail,s,ink,5);line(s,polar(s,s.a,-53),ivory,2)
 for(const side of [-1,1]){
  line(s,polar(s,s.a+side*2.6,21),ivory,5)
  for(let j=0;j<3;j++)line(polar(tail,s.a,j*6),polar(tail,s.a+side*.4,14+j*6),ink,3)
  if(s.ascended)line(polar(s,s.a+side*2.83,62),s,amber,4)
 }
 halo(s,49+4*pulse,ink,.65)
}
function paintWard(q,a,high,power,ready,time){
 const ink=high?gold:wardInk
 c.save();c.globalAlpha*=ready?.84:.28
 for(let j=-6;j<=6;j++){
  const dir=a+j*wardHalfArc/6.5,r=81+Math.cos(time*4+j)*2
  const v=polar(q,dir,r)
  line(polar(q,dir-.075,r),polar(q,dir+.075,r),ink,high?6:4)
  if(j%2===0)halo(v,22,ink,.34)
  if(high)line(polar(q,dir-.075,r-9),polar(q,dir+.075,r-9),ivory,1.5)
 }
 for(let i=0;i<4;i++)ring(polar(q,a+(i-1.5)*.19,62),4,i<power?ivory:ink,i<power)
 c.restore()
}
function paintRetort(a,b,high,u){
 const ink=high?gold:wardInk
 line(a,b,ink+'47',high?46:21);line(a,b,ink,(high?21:9)*(1-u));line(a,b,ivory,4)
 const q=polar(a,angle(a,b),dist(a,b)*u)
 ring(q,9+u*22,ink);halo(q,high?90:53,ink,.8)
}
function paintChain(a,b,high,time){
 const d=dist(a,b),dir=angle(a,b),ink=high?'#69ffe4':ironInk
 line(a,b,'#180d29',6)
 for(let j=0;j<d;j+=15){
  const q=polar(a,dir,j+(time*60)%15)
  line(q,polar(q,dir,10),ink,4);line(q,polar(q,dir,7),ivory,1.4)
 }
 for(const side of [-1,1])line(b,polar(b,dir+side*2.54,20),ink,5)
 halo(b,38,ink,.45)
}
function paintArmaments(){
 const a=p.bank-Math.PI/2
 if(ranks[BOW]&&!fused(BOW))paintBow(p,a,p.draw||0,synthesized[BOW])
 if(ranks[MARTYR]&&!fused(MARTYR))paintWard(p,a,synthesized[MARTYR],p.wardPower||0,!p.wardDelay,t)
 if(ranks[IRONS]&&!fused(IRONS)){
  let prev
  for(const e of foes)if(e.hook){
   paintChain(p,e,e.hook.high,t)
   if(prev&&e.hook.high)paintChain(prev,e,true,t)
   prev=e
  }
 }
}
function previewArmament(i,q,u,time,high){
 const a=-Math.PI/2
 if(i===ELMO){
  const b=polar(q,a,78)
  if(u<.68){
   paintArc(q,b,high,time,u)
   for(const side of high?[-1,1]:[1]){
    const end=polar(b,side<0?Math.PI+.32:-.32,95)
    paintArc(b,end,high,time,u)
    paintArc(end,polar(end,side*-.28+1.57,72),high,time,u)
   }
  }
 }else if(i===BOW){
  if(u<.72)paintBow(q,a,u/.72,high)
  else paintArrow({...polar(q,a,44+(u-.72)*660),a,ascended:high},time)
 }else if(i===MARTYR){
  paintWard(q,a,high,u*6,true,time)
  if(u<.55)ring(polar(q,a,153-u*130),6,red,true)
  else paintRetort(q,polar(q,a,high?210:125),high,(u-.55)/.45)
 }else if(i===IRONS){
  for(const side of [-1,1]){
   let prev
   for(let j=0;j<(high?3:1);j++){
    const end={x:q.x+side*(180-u*90),y:q.y+(j-1)*58*(1-u)}
    if(prev)paintChain(prev,end,true,time)
    paintChain(q,end,high,time)
    c.drawImage(patrolArt[j],end.x-16,end.y-16,32,32);prev=end
   }
  }
 }
}
