'use strict'
// Each new pair owns one firing clock. Timed effects store points and enemy
// IDs, never references to live entities, so mid-attack saves can resume.
const pointOf=q=>({x:q.x,y:q.y})
function miracleEffect(q,kind,r,life,data={}){
 effect(q,r,ascensions[p.ascension].color,life,{miracle:kind,...data})
}
function acrossLine(q,a,b,width){
 const dx=b.x-a.x,dy=b.y-a.y
 const u=clamp(((q.x-a.x)*dx+(q.y-a.y)*dy)/(dx*dx+dy*dy||1),0,1)
 return Math.hypot(q.x-a.x-u*dx,q.y-a.y-u*dy)<width+q.r
}
function fireMiracle(dt){
 const id=p.ascension,d=p.divine,rate=attackRate()
 d.wait=Math.max(0,d.wait-dt*rate)
 if(id===MICHAEL)return
 if(id===SANCTUARY&&d.dome){
  d.dome-=dt
  if(d.dome<=0){
   d.dome=0
   const n=24+Math.min(12,d.stored)*2
   for(let i=0;i<n;i++)shoot(p,i*2*Math.PI/n+t,690,baseDamage(285+d.stored*20),ivory,
    .96*(1+p.reach/100),{pierce:new Set(),divine:id,ascended:true,glass:i})
   miracleEffect(p,'shatter',areaRadius(205),.72)
   d.stored=0;d.wait=1.55
  }
  return
 }
 if(d.wait>0)return
 const reach=weaponRange
 const range=[reach(BOW),reach(MARTYR),reach(2)*1.25,reach(BOW)*1.25,reach(BOW),
  areaRadius(480),reach(0)*1.45,reach(IRONS)*1.28][id-THUNDERBOLT]
 const targets=foes.filter(e=>{
  if(e.hp<=0||dist(p,e)>range)return false
  const a=angle(p,e)
  switch(id){
   case THUNDERBOLT:return covers(ELMO,a)
   case SEVEN:return covers(ELMO,a)||covers(2,a)
   case LONGINUS:return covers(1,a)
   case HARPOON:return covers(BOW,a)||covers(IRONS,a)&&dist(p,e)<reach(IRONS)*1.35
   case BASTION:return covers(0,a)
   case GEHENNA:return covers(IRONS,a)||covers(5,a)
   default:return true
  }
 }).sort((a,b)=>dist(a,p)-dist(b,p))
 const first=targets[0]
 if(!first&&!(id===SANCTUARY&&shots.some(s=>s.bad&&dist(s,p)<range)))return
 const a=first?angle(p,first):0
 d.serial++
 ascendedSound()
 switch(id){
  case THUNDERBOLT:
  case HARPOON:
  case LONGINUS:{
   const spear=id===LONGINUS,hook=id===HARPOON
   const v=spear?2420:hook?range/.46:1850
   d.wait=spear?1.38:hook?1.17:.88
   const origin=pointOf(p)
   shoot(p,a,v,baseDamage(spear?2350:hook?0:1180),ascensions[id].color,range/v,
    {pierce:new Set(),arrow:true,ascended:true,divine:id,origin,volley:d.serial})
   if(spear)miracleEffect(p,'sunshaft',areaRadius(34),.96,{end:polar(p,a,range),speed:v})
   if(hook)miracleEffect(p,'winch',0,1.12,{a,volley:d.serial,v,range})
   break
  }
  case MERCY:{
   const power=d.stored
   d.wait=1.35
   miracleEffect(p,'tempest',range,.73,{power})
   for(const [i,e] of targets.entries()){
    e.hp-=weaponDamage(370+power*155)
    if(i<10)miracleEffect(p,'fork',0,.39,{end:pointOf(e)})
   }
   d.stored=0
   break
  }
  case SEVEN:
   d.wait=p.charge>=8?.68:1.28
   p.charge=0
   for(let i=0;i<7;i++){
    const e=targets[i%targets.length],dir=angle(p,e)
    shoot(p,dir+(i-3)*.45,595,baseDamage(335),'#bd85ff',2.3*(1+p.reach/100),
     {seek:true,ascended:true,bearing:dir,targetId:enemyId(e),divine:id,volley:d.serial,star:i})
   }
   break
  case SANCTUARY:
   d.dome=1.5
   for(const e of targets)if(dist(e,p)<areaRadius(205))bellStrike(e,10)
   break
  case BASTION:
   d.wait=.56
   for(const side of [-1,1]){
    const dir=p.bank+(side<0?Math.PI:0)
    const victim=targets.find(e=>Math.cos(angle(p,e)-dir)>0)
    const count=5+d.stored
    for(let j=0;j<count;j++){
     const port=polar(polar(p,dir,72),p.bank+Math.PI/2,(j-(count-1)/2)*80/count)
     const aim=victim?angle(port,victim):dir
     shoot(port,aim+(j-(count-1)/2)*.046,1010,baseDamage(155+28*d.stored),amber,range/1010,
      {pierce:new Set(),divine:id,ascended:true})
    }
    miracleEffect(polar(p,dir,78),'broadside',86,.38,{a:dir})
   }
   d.stored=0
   break
  case GEHENNA:{
   d.wait=1.65
   const pit=polar(p,p.bank+Math.PI/2,186)
   const ids=targets.slice(0,9).map(enemyId)
   miracleEffect(pit,'furnace',areaRadius(157),2.3,{ids,burn:baseDamage(510)})
   break
  }
 }
}
function catchMiracle(s){
 const id=p.ascension,d=p.divine
 const a=angle(p,s)
 if(id===SANCTUARY){
  if(!d.dome||dist(s,p)>areaRadius(205))return false
 }else if(id===MERCY||id===BASTION){
  if(dist(s,p)>99||Math.cos(s.a-a)>=0)return false
  if(id===MERCY?!covers(ELMO,a):!covers(IRONS,a))return false
 }else return false
 d.stored=Math.min(12,d.stored+1)
 miracleEffect(s,'catch',39,.29)
 return true
}
function miracleImpact(s,e,q){
 const id=s.divine
 if(id===THUNDERBOLT){
  const next=foes.filter(f=>f!==e&&f.hp>0&&dist(e,f)<areaRadius(315))
  next.sort((a,b)=>dist(a,e)-dist(b,e))
  for(const other of next.slice(0,5)){
   other.hp-=weaponDamage(550)
   miracleEffect(e,'fork',0,.36,{end:pointOf(other)})
  }
  miracleEffect(e,'catch',90,.32)
 }else if(id===SEVEN){
  const prior=fx.findLast(f=>f.miracle==='star'&&f.volley===s.volley)
  miracleEffect(q,'star',areaRadius(28),1.16,{volley:s.volley,end:prior?pointOf(prior):null})
 }else if(id===HARPOON){
  const winch=fx.find(f=>f.miracle==='winch'&&f.volley===s.volley)
  if(winch){
   (winch.ids??=[]).push(enemyId(e))
   if(e.type!==3)e.reeledUntil=t+Math.max(0,.85-winch.max+winch.life)
   miracleEffect(q||e,'catch',39,.21)
  }
 }
}
function reel(e,dest,step){
 if(e.type===3||e.frozenUntil>t)return
 Object.assign(e,polar(e,angle(e,dest),Math.min(dist(e,dest),step*(e.captain!=null?.22:1))))
}
function advanceMiracles(dt){
 for(const f of fx){
  if(!f.miracle)continue
  const age=f.max-f.life
  if(f.miracle==='sunshaft'||f.miracle==='star'){
   const beam=f.miracle==='sunshaft'
   const end=beam?polar(f,angle(f,f.end),Math.min(dist(f,f.end),age*f.speed)):f.end
   if(!end)continue
   for(const e of foes)if(acrossLine(e,f,end,f.r))e.hp-=weaponDamage(beam?1030:290)*dt
  }else if(f.miracle==='winch'&&f.ids&&age>.43){
   const dest=polar(p,f.a,134)
   for(const e of foes)if(f.ids.includes(e.guardId)){
    if(!f.crushed)reel(e,dest,dt*(f.range+480)/.34)
    if(age>.85&&!f.crushed)e.hp-=weaponDamage(e.type===3||e.captain!=null?4500:2380)
   }
   if(age>.85&&!f.crushed){
    f.crushed=true
    miracleEffect(dest,'crush',areaRadius(135),.46)
    for(const e of foes)if(dist(e,dest)<areaRadius(135))e.hp-=weaponDamage(770)
   }
  }else if(f.miracle==='furnace'&&age<1.12){
   for(const e of foes){
    if(!f.ids.includes(e.guardId))continue
    reel(e,f,dt*1050)
    e.burningUntil=t+2.2
    for(const near of foes)if(dist(near,e)<areaRadius(96))near.burningUntil=t+2.2
   }
  }
 }
}
// A single sortie has three phases. The knights must dock before the next dive.
function flyOrder(dt){
 const d=p.divine,wing=p.guards??=[]
 for(let i=0;i<ranks[3];i++)wing[i]??={...guard(i)}
 if(!d.sortie&&!d.wait){
  const targets=foes.filter(visibleToGuard).sort((a,b)=>dist(p,a)-dist(p,b))
  if(targets.length){
   d.serial++;ascendedSound()
   d.sortie={age:0,bank:p.bank,center:polar(p,p.bank-Math.PI/2,182)}
   for(const [i,g] of wing.entries()){
    const e=targets[i%targets.length]
    g.targetId=enemyId(e);g.ward=true;g.struck=false
   }
  }
 }
 const run=d.sortie
 if(run)run.age+=dt*Math.sqrt(attackRate())
 let home=true
 for(const [i,g] of wing.entries()){
  let dest=guard(i),speed=630
  if(run){
   const e=foes.find(e=>e.guardId===g.targetId&&e.hp>0)
   const rank=polar(run.center,run.bank,(i-4.5)*38)
   if(run.age<.62){
    dest=polar(rank,run.bank+Math.PI/2,155+Math.abs(i-4.5)*25)
    if(e&&wing.find(w=>w.targetId===g.targetId)===g)reel(e,rank,dt*1240)
   }else if(!g.struck&&run.age<1.48){
    speed=1520
    dest=e||rank
    if(dist(g,dest)<speed*dt+22){
     g.struck=true
     miracleEffect(dest,'smite',areaRadius(92),.44)
     for(const q of foes)if(dist(q,dest)<areaRadius(92))q.hp-=weaponDamage(q===e?385:105)
    }
   }else{dest=p;g.struck=true}
   if(!g.struck||dist(g,p)>30)home=false
  }
  if(dist(g,dest)>1)g.bank=angle(g,dest)+Math.PI/2
  Object.assign(g,polar(g,angle(g,dest),Math.min(dist(g,dest),dt*speed*Math.sqrt(attackRate()))))
 }
 if(run&&home){d.sortie=null;d.wait=.32}
}

// Illuminated glass, lightning, metal and fire share a few drawing primitives.
const fullTurn=Math.PI*2,glassInks=['#62dfff','#ff708a','#aa86ff','#ffe57a']
function enamel(points,fill,edge=gold,width=2){
 c.beginPath();c.moveTo(points[0].x,points[0].y)
 for(const q of points.slice(1))c.lineTo(q.x,q.y)
 c.closePath();c.fillStyle=fill;c.fill();c.lineWidth=width;c.strokeStyle=edge;c.stroke()
}
function compassStar(q,a,r,ink){
 const pts=[]
 for(let j=0;j<8;j++)pts.push(polar(q,a+j*Math.PI/4,r*(j%2?.21:j%4?.65:1)))
 enamel(pts,ivory,ink,2)
}
function quills(q,a,span,ink){
 for(const side of [-1,1]){
  for(let j=0;j<6;j++){
   const root=polar(q,a+side*1.44,span*(.2+j*.105))
   const end=polar(root,a+side*(2+j*.13),span*(.7-j*.075))
   line(root,end,'#4e2c51',span*.17)
   line(root,end,j%2?ink:ivory,span*.095)
  }
  line(q,polar(q,a+side*1.44,span*.8),gold,span*.11)
 }
}
function miracleChain(a,b,ink){
 const dir=angle(a,b),d=dist(a,b)
 line(a,b,'#221126',8);line(a,b,ink+'70',4)
 for(let j=0;j<d;j+=22){
  const q=polar(a,dir,j)
  c.beginPath();c.ellipse(q.x,q.y,7,3.7,dir,0,fullTurn)
  c.strokeStyle=ink;c.lineWidth=2.8;c.stroke()
  line(polar(q,dir,4),polar(q,dir,18),ivory,2)
 }
}
function paintMiracleRound(s,time){
 const id=s.divine,ink=ascensions[id].color,a=s.a
 const tail=polar(s,a,-85)
 halo(s,id===LONGINUS?133:51,ink,.66)
 if(id===SEVEN){
  for(let j=1;j<s.trail.length;j++){
   const r=j/s.trail.length
   line(s.trail[j-1],s.trail[j],'#b681ff66',14*r)
   line(s.trail[j-1],s.trail[j],s.star%2?ivory:blue,4*r)
  }
  compassStar(s,time*7+s.star,22,ink);ring(s,13,ink)
 }else if(id===SANCTUARY){
  const tint=glassInks[s.glass%4],b=a+.2*Math.sin(20*time+s.glass)
  line(s,polar(s,a,-68),tint+'69',5)
  enamel([polar(s,b,16),polar(s,b+1.65,7),polar(s,b,-17),polar(s,b-1.65,6)],tint,ivory)
 }else if(id===BASTION){
  line(tail,s,'#ff45194a',17);line(tail,s,amber,6)
  ring(s,9,'#2b1722',true);ring(s,8,gold);flare(s,8,ivory)
 }else if(id===HARPOON){
  line(s,tail,ink,8);line(s,tail,ivory,3)
  for(const side of [-1,1])enamel([polar(s,a,16),polar(s,a+side*2.57,37),
   polar(s,a+side*2.8,17),polar(s,a,-36)],ink,ivory)
 }else if(id===THUNDERBOLT){
  paintArc(tail,s,false,time,.2);quills(tail,a,26,ink)
  enamel([polar(s,a,21),polar(s,a+2.35,24),s,polar(s,a-2.35,24)],ink,ivory)
 }else{
  const hilt=polar(s,a,-158)
  enamel([polar(s,a,34),polar(hilt,a+1.57,15),polar(hilt,a-1.57,15)],ivory,gold,4)
  line(hilt,polar(s,a,34),amber,4)
  quills(hilt,a,81,gold);compassStar(s,a,52,gold)
 }
}
function roseWindow(r){
 c.save()
 c.globalAlpha=.85
 const center=p
 for(let i=0;i<12;i++){
  const a=i*Math.PI/6+t*.13,tint=glassInks[i%4]
  const tip=polar(center,a,r*.92),root=polar(center,a,r*.2)
  const petal=[root,polar(center,a+.22,r*.59),polar(center,a+.13,r*.82),tip,
   polar(center,a-.13,r*.82),polar(center,a-.22,r*.59)]
  enamel(petal,tint+'40','#fed994af',2)
  const jewel=polar(center,a,r*.76)
  ring(jewel,r*.066,tint+'ab',true);ring(jewel,r*.066,gold)
  line(polar(center,a,r*.26),jewel,tint,2)
  compassStar(polar(center,a+Math.PI/12,r*.95),a,9,ivory)
 }
 for(const size of [.21,.59,.92,1])ring(center,r*size,size===1?ivory:gold)
 halo(center,r*1.4,'#9574ff',.27)
 c.restore()
}
function paintMiracleShip(){
 const id=p.ascension,d=p.divine,a=p.bank-Math.PI/2
 if(id===SANCTUARY&&d.dome)roseWindow(areaRadius(205)*Math.min(1,.5+(1.5-d.dome)*5))
 if(id===MERCY){
  for(const side of [-1,1]){
   const wing=polar(p,a+side*.78,80)
   quills(wing,a+side*.63,44,'#72fffc')
  }
  for(let i=-6;i<=6;i++){
   const b=a+i*.16,q=polar(p,b,98)
   line(polar(p,b-.07,98),polar(p,b+.07,98),'#73eadea8',6)
   if(i+6<d.stored)compassStar(q,b,13,ivory)
  }
 }
 if(id===BASTION)for(const side of [-1,1]){
  const dir=p.bank+(side<0?Math.PI:0)
  for(let i=-2;i<=2;i++){
   const q=polar(polar(p,dir,78),a,i*26)
   line(polar(q,a,-14),polar(q,a,14),'#12112a',25)
   line(polar(q,a,-12),polar(q,a,12),'#527795',18)
   line(q,polar(q,dir,22),gold,9);line(q,polar(q,dir,24),'#21182a',4)
   if(i+2<d.stored)halo(q,47,amber,.9)
  }
 }
 if(id===MICHAEL){
  const run=d.sortie
  for(const [i,g] of (p.guards||[]).entries()){
   const b=g.bank-Math.PI/2
   const e=run&&run.age<.62&&foes.find(e=>e.guardId===g.targetId)
   if(e){
    line(g,e,'#ffdf82b0',3)
    for(const side of [-1,1])line(e,polar(e,angle(e,g)+side*.5,18),gold,4)
   }
   if(run&&run.age>.62&&!g.struck)line(g,polar(g,b,-105),'#fff5ab88',8)
   quills(g,b,26+4*Math.sin(t*13+i),'#ffc155')
   ring(polar(g,b,13),6,gold)
  }
 }
 if(id===HARPOON||id===THUNDERBOLT||id===LONGINUS){
  const ink=ascensions[id].color
  const q=polar(p,a,62)
  for(const side of [-1,1]){
   const tip=polar(q,a+side*2,47)
   line(q,tip,ink,5);line(tip,polar(q,a,-28),ink+'ab',2)
  }
  halo(q,66/(1+d.wait*5),ink,.65)
 }
}
function paintMiracleEffect(f,u){
 const ink=f.color,r=f.r,age=f.max-f.life
 switch(f.miracle){
  case 'fork':
   paintArc(f,f.end,false,t,u)
   break
  case 'tempest':{
   const sweep=r*(1-(1-u)**4)
   halo(f,sweep,'#49cbff',.32)
   for(let i=0;i<18;i++){
    const a=i*fullTurn/18+u
    const q=polar(f,a,sweep*(.83+.09*Math.sin(i*4+t*12)))
    const b=polar(f,a+.36,sweep*(.83+.09*Math.sin((i+1)*4+t*12)))
    line(q,b,ink,4)
    if(i%3===0)paintArc(q,b,false,t,u)
    if(i%2===0)compassStar(q,a,12+f.power,ivory)
   }
   ring(f,sweep,ink);ring(f,sweep*.64,ivory)
   break
  }
  case 'star':
   halo(f,105,ink,.87);compassStar(f,t*3,24,ink)
   ring(f,r*(1+u),'#bb80ff')
   if(f.end&&dist(f,f.end)>12)paintArc(f,f.end,true,t,u)
   break
  case 'sunshaft':{
   const a=angle(f,f.end),reach=Math.min(dist(f,f.end),age*f.speed)
   const end=polar(f,a,reach)
   line(f,end,'#fea54338',r*3);line(f,end,'#ffd06c9c',r*1.4)
   line(f,end,ivory,r*.44)
   for(let i=30;i<Math.min(2200,reach);i+=108){
    const q=polar(f,a,i)
    const size=r*(.9+.42*Math.sin(i+t*11))
    line(polar(q,a+1.57,size),polar(q,a-1.57,size),gold,4)
    halo(q,115,gold,.42);compassStar(q,a,17,gold)
   }
   break
  }
  case 'winch':{
   c.globalAlpha=f.crushed?(1-u):.95
   const end=polar(p,f.a,Math.max(134,Math.min(f.range,age*f.v)-Math.max(0,age-.46)*(f.range+480)/.34))
   const hit=foes.filter(e=>f.ids?.includes(e.guardId))
   const far=hit.sort((a,b)=>dist(p,b)-dist(p,a))[0]
   miracleChain(p,age<.46?polar(f,f.a,age*f.v):far||end,ink)
   for(const e of hit)ring(e,e.r+12,ink)
   break
  }
  case 'crush':
   for(let i=0;i<4;i++)ring(f,r*((u+i*.19)%1),ink)
   sparks(f,u,r,ivory,32)
   break
  case 'shatter':
   for(let i=0;i<36;i++){
    const a=i*fullTurn/36,tip=polar(f,a,r*(.9+u*(i%4+1)*.31))
    enamel([tip,polar(tip,a+u*6,22),polar(tip,a+u*6+1.4,14)],glassInks[i%4],ivory)
   }
   ring(f,r*(1+u),gold)
   break
  case 'broadside':
   for(let i=-2;i<=2;i++){
    const q=polar(f,f.a+1.57,i*23)
    const b=polar(q,f.a+i*.09,r*Math.sqrt(u))
    line(q,b,amber,16*(1-u));halo(b,77,ink,.82)
    ring(b,13+u*33,'#d8b6a338',true)
    sparks(b,u,53,ivory,7)
   }
   break
  case 'furnace':
   paintFire(f,t);ring(f,r,amber)
   for(let i=0;i<15;i++){
    const a=i*fullTurn/15-t
    const q=polar(f,a,r)
    line(q,polar(f,a+.18,r*.74),ink,7)
    halo(q,50,ink,.45)
   }
   if(age<1.12)for(const e of foes)if(f.ids.includes(e.guardId)){
    const origin=polar(f,angle(f,e),r*.32)
    miracleChain(origin,e,amber);halo(e,66,ink,.6)
    sparks(e,(age*2)%1,60,amber,8)
   }
   break
  case 'smite':
   line(polar(f,-1.57,r*1.8),polar(f,1.57,55),gold,9)
   line(polar(f,0,42),polar(f,Math.PI,42),ivory,7)
   quills(f,-1.57,57,gold);ring(f,r*u,gold)
   break
  default:
   halo(f,r*2,ink,.8);ring(f,r*u,ink);sparks(f,u,r,ivory,9)
 }
}
