'use strict'
const canvas=document.querySelector('canvas'), c=canvas.getContext('2d'), panel=document.querySelector('section')
const weapons=[
 ['Royal Culverins','Fire piercing shells from both sides.'],
 ['Solar Lance','Sweep a piercing beam through a 14° arc.'],
 ['Bombay Rockets','Rockets retarget and explode on impact.'],
 ['Royal Guard','Each guard strikes once, then returns to rearm.'],
 ['Cathedral Bells','Clear shots and knock back non-boss ships with a brief stun.'],
 ['Greek Fire','Launch a canister that pauses, then bursts into flame.'],
 ['Saint Elmo’s Fire','Lightning leaps between nearby ships.'],
 ['Royal Longbow','Hold a heading to charge a piercing arrow.'],
 ['Martyr’s Shield','Catch incoming shots to power a counterstrike.'],
 ['Grappling Irons','Pull ships together for collision damage.']
]
const gold='#ffda87', red='#ff5648', blue='#77e5ff', green='#6effb8'
const colors=[red,'#ce87ff','#3ad5ab','#fa5377']
const keys=new Set(), rand=Math.random, clamp=(x,a,b)=>Math.max(a,Math.min(b,x))
const dist=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y)
const angle=(a,b)=>Math.atan2(b.y-a.y,b.x-a.x)
const polar=(p,a,r)=>({x:p.x+Math.cos(a)*r,y:p.y+Math.sin(a)*r})
const systems=[
 ['XP Pickup Radius','radius',114,11.4,' units','Collect XP from farther away.'],
 ['Damage Reduction','armor',0,3,'%','Take less damage from every hit.'],
 ['Shield Capacity','maxShield',40,10,'','Gain the added shield points immediately.','shield'],
 ['Hull Integrity','maxHull',120,10,' HP','Repair the added hull points immediately.','hp'],
 ['Attack Speed','speed',0,10,'%','Shorten weapon cooldowns.'],
 ['Attack Damage','power',0,10,'%','Increase weapon damage.'],
 ['Weapon Range','reach',0,10,'%','Extend ranged attacks and grappling hooks.'],
 ['Effect Radius','area',0,10,'%','Widen blasts, pulses, fire pools and lightning jumps.'],
 ['Hull Regeneration','hullRegen',0,.2,' HP/s','Repair hull even under fire.'],
 ['Shield Regeneration','shieldRegen',0,.5,' shield/s','Restore shields under fire. Normal recharge still applies.']
]
function statValue(value){return Math.round(value*10)/10}
function launchValue([,key,base]){return base+(p.bonuses?.[key]||0)}
function systemRank(s){
 const [,key,,step,,,pool]=s,start=launchValue(s)
 return Math.round((p[key]-start)/(pool?start*step/100:step))
}
// Round the total once so fractional gains never drift across ranks.
function capacityAt(s,rank){
 return Math.round(launchValue(s)*(100+rank*s[3])/100)
}
function nextValue(s){
 return s[6]?capacityAt(s,systemRank(s)+1):statValue(p[s[1]]+s[3])
}
function setCapacity(s,rank){
 const key=s[1],pool=s[6],maximum=capacityAt(s,rank)
 p[pool]+=maximum-p[key]
 p[key]=maximum
}
function migrateCapacities(){
 // Before v5 each rank added 10% of the unmodified hull or shield.
 for(const s of systems)if(s[6]){
  const rank=Math.round((p[s[1]]-launchValue(s))/(s[2]/10))
  setCapacity(s,clamp(rank,0,10))
 }
}
function migrateStats(){
 // Infer earned ranks from the old increments, excluding permanent Shipyard bonuses.
 const previous={radius:6,armor:1,maxShield:2,maxHull:4,speed:3,power:3,reach:3,area:3}
 for(const [,key,base,step] of systems){
  if(!(key in previous))continue
  const start=base+(p.bonuses?.[key]||0)
  const rank=clamp(Math.round((p[key]-start)/previous[key]),0,10)
  const value=statValue(start+rank*({maxHull:12,maxShield:4}[key]??step))
  if(key==='maxHull')p.hp+=value-p.maxHull
  if(key==='maxShield')p.shield+=value-p.maxShield
  p[key]=value
 }
}
function improve(s){
 if(s[6])setCapacity(s,systemRank(s)+1)
 else p[s[1]]=nextValue(s)
}
function countText(n,one,many=one+'s'){return n+' '+(n===1?one:many)}
function systemReport(){
 return systems.map(([name,key,,,unit])=>name+' '+p[key]+unit).join(' · ')
}
const zoom=.8/1.5
const halfViewX=480/zoom,halfViewY=270/zoom
const baseRanges=[340,1100,710,0,0,440,530,1350,680,440],fuseTime=.42
function weaponRange(i){return baseRanges[i]*(1+p.reach/100)}
function areaRadius(base){return base*(1+p.area/100)}
// World coordinates. The chart is generated once per run.
const originalSectors=[
 ['Outer Darkness','The Harrower',0,2400],
 ['Graveyard of Worlds','The Foundry',1,4800],
 ['Gates of Jupiter','The Grand Admiral',2,7600],
 ['Red Dominion','The Red Prince',0,11400],
 ['Broken Moon','The Lunar Fortress',1,16400],
 ['Siege of Earth','The Last Battery',1,22800]
]
const originalFinds=[
 ['The Three Kings','One by one the Three Kings vanished from the sky. Our shield master counted the seconds between eclipses and had the bow covered when the first shot came. The date on the King’s star chart is 1168. At supper I asked His Majesty how he knew those stars. “I used to see them over the stable roof,” he said. “Until the night we were taken.”',2],
 ['The Reef Ark','Once we had made fast to the ark, we heard a mallet tapping through the mooring clamps. In the flooded hold the carpenters were fitting a plate over a breach while small blue fish picked at their sleeves. Our surgeon brought out a slab of limestone cut on Earth. There in the stone was one of those little fish, down to the last fine bone of the tail.',3,true],
 ['The Toll at Jupiter','The Caliph’s customs launch came alongside with a net fine enough to gather filings from our wake. Her master wanted to know how much ballast we could lift from Earth. “By weight?” I asked. He shut the register. “How many have you room to feed?”',0],
 ['The Ironwood Ark','A splinter of iron had gone through six decks of the ark and lodged in a tray of beetles from the Great Interior. The keeper laid a wing case under my lens. A hundred little plates slid one over another as she bent it. She gave the armorer two empty shells. The rest were promised to a forest marked in green on the surveyors’ map of Earth. On the latest photograph the ground there is white.',1,true],
 ['The War for a Stone','Two machine colonies are cutting up the same moon. Their loaders pass stone to the furnaces and shells to the guns without missing a stroke. Our oldest pilot asked for a handful of the dust. He said it was just this color when they began to clear it from the fields of Second India. It took his village thirty years.',4],
 ['The Deep Ark','The Deep Ark had lost her aerials. We gave her our signal lamp. Two short flashes, a pause, one long. Far below, on the dark coast of Earth, a light answered. Then another, and another, all the way up the estuary. The keeper of the great tanks asked me to read him the soundings. He wanted to know how far upriver the young fish could go.',5,true]
]
// Keep saved six-gate charts in their original coordinate system.
const campaign=[...originalSectors.slice(0,5),
 ['The Brass Strait','The Corsair Queen',2,20200],
 ['Cinder Shoals','The Maw of Dis',0,24500],
 ['Silent Meridian','The Orrery',1,29000],
 ['The Pearl Road','The Vizier',2,34300],
 ['Ashen Choir','The Bell Eater',0,40200],
 ['High Orbit','The Star Citadel',2,46800],
 ['Siege of Earth','The Last Battery',1,55000]
]
const chronicles=[...originalFinds.slice(0,5),
 ['The Brass Astrolabe','We took a brass astrolabe from a wrecked customs launch. Along its rim a pilot had cut the ranges to every battery in the strait. Where two fields of fire fell just short of touching, he had scratched a little lamp. Two short cuts beneath it, a space, then a long one.',6],
 ['The Glassmakers','The glassworks hangs among the cinders of a merchant convoy. Its last order was for hollow shot that would burst wide enough to catch a whole flight of drones. Beneath the invoice lay a much older order from the same town on Earth. Six thousand panes, all of one size, for the roofs of the orchards.',7],
 ['The Quiet Yard','The yard took hold of our torn plating and waited. A boy from the Indies put his hand into a little brass glove. As he closed his fingers, the great iron fingers outside closed too. Two Earthmen we had rescued from a drifting tender edged toward the door. The boy opened his hand and let them try.',8],
 ['The Pearl Divers','Between the wrecks the divers had strung a line of little white lamps. When a shot put one out, its neighbors fed it enough current to kindle again. Our shield crew stayed to learn the trick. As we cast off, the whole line gave two short flashes and a long one. A blacked-out lighter slipped through below us.',9],
 ['The Empty Stalls','The chapel roof was gone. Starlight fell on the empty stalls. In the vestry a recorder was still running. We heard the men finish Compline and go out, one by one. Then came the sound of the guns. On the last cylinder something was singing all their parts together. The chaplain sealed it in lead.',1],
 ['The Last Courier','A courier brought the firing tables of the French fleet. For eleven seconds in every minute the orbital guns turn inland to hold the machines at the river. The King gave orders to pass in those eleven seconds and leave the batteries standing. The courier was listed as ballast. Sewn into her coat were the baptismal names of four hundred more.',4],
 originalFinds[5]
]
let sectors,finds,leg,finish
function setCourse(short){
 sectors=short?originalSectors:campaign
 finds=short?originalFinds:chronicles
 leg=short?8400:12600
 finish=leg*sectors.length+1100
}
setCourse(false)
// Match each gate to a faction score and attack family.
const gateStyles=[0,1,2,3,4,2,0,1,2,3,2,5]
function gateStyle(){return gateStyles[gateId()]}
function gateId(){return sectors===originalSectors&&stage===5?11:stage}
function logIndex(){return sectors===originalSectors||stage<5?stage:stage===campaign.length-1?5:stage+1}

let stage,entered,route,discoveries,inside,logbook
// Fleet progress is shared by all slots. Each voyage carries its own starting bonuses.
const projects=[
 ['Keel Works','maxHull',12,'hull'],
 ['Shield Foundry','maxShield',6,'shield capacity'],
 ['Gunnery School','power',8,'% damage'],
 ['Signal Corps','radius',20,'XP pickup radius'],
 ['Engine Works','thrust',10,'flight speed'],
 ['War College','rerolls',2,'redraws per voyage']
]
const orders=[
 ['Vanguard','Destroy 100 enemies across voyages','Start with your chosen weapon at rank 4.',a=>a.kills>=100],
 ['Rescue Fleet','Reach a gold beacon','Recruit ships at teal crosses. Each escort blocks one shot every 4 seconds.',a=>a.found],
 ['Royal Reserve','Clear a gate','Survive one lethal hit per voyage with 30 HP and 3 seconds of immunity.',a=>a.gates>=1]
]
const prices=[1,5,10,16,24,...Array.from({length:20},(_,i)=>26+2*i)]
const laterSteps=[4,2,3,6,3,2]
function projectBonus(i,rank){
 return Math.min(5,rank)*projects[i][2]+Math.max(0,rank-5)*laterSteps[i]
}
function migrateShipyard(){
 // Update only the ranks on this voyage, without importing later purchases.
 p.bonuses={...p.bonuses}
 const early=[6,3,3,10,5,1],late=[2,1,1,3,2,1]
 projects.forEach(([,key],i)=>{
  const before=p.bonuses[key]||0
  if(!before)return
  const rank=before<=5*early[i]?before/early[i]:5+(before-5*early[i])/late[i]
  if(!Number.isInteger(rank)||rank>25)return
  const updated=projectBonus(i,rank),gain=updated-before
  p.bonuses[key]=updated
  p[key]=statValue(p[key]+gain)
  if(key==='maxHull')p.hp+=gain
  if(key==='maxShield')p.shield+=gain
 })
}
// Saves are shared by origin. Never let stored text introduce menu markup.
function readRecord(key){
 return JSON.parse(localStorage.getItem(key),(k,v)=>{
  if(k==='__proto__'||k==='constructor'||k==='prototype'||(typeof v==='string'&&v.includes('<')))throw Error('Invalid record')
  return v
 })
}
const yardKey='pilgrims-path-yard-v1'
let fleet,temporary=false
function fleetRecord(){
 try{
  const saved=readRecord(yardKey)
  if(saved&&Number.isSafeInteger(saved.crowns)&&Array.isArray(saved.levels)&&saved.levels.length===projects.length&&saved.levels.every(n=>Number.isInteger(n)&&n>=0&&n<=prices.length)&&saved.records)return saved
 }catch{}
 return fleet||{crowns:0,levels:projects.map(()=>0),order:-1,kills:0,gates:0,found:false,records:{}}
}
function saveFleet(){
 try{localStorage.setItem(yardKey,JSON.stringify(fleet));temporary=false}
 catch{temporary=true}
}
function reward(win=false){
 const combat=(kills>=10?1:0)+Math.floor(kills/50)
 return combat+stage*3+discoveries.length*2+arks.length+(win?6:0)
}
function voyageKey(){return route.map(r=>r.bend.toString(36)).join('/')}
function potential(){return Math.max(0,reward()-(fleet.records[voyageKey()]?.paid||0))}
function settle(win){
 if(!temporary)fleet=fleetRecord()
 // Old saves have no unique ID. The route is fixed for every copy of the run.
 const id=voyageKey()
 const prior=fleet.records[id]||{paid:0,kills:0}
 const total=reward(win),gain=Math.max(0,total-prior.paid)
 const unlocked=orders.map(o=>o[3](fleet))
 fleet.kills+=Math.max(0,kills-prior.kills)
 fleet.gates=Math.max(fleet.gates,stage)
 fleet.found||=discoveries.length>0
 fleet.crowns+=gain
 fleet.records[id]={paid:Math.max(total,prior.paid),kills:Math.max(kills,prior.kills)}
 saveFleet()
 return {gain,newOrders:orders.filter((o,i)=>!unlocked[i]&&o[3](fleet)).map(o=>o[0])}
}
function outfit(){
 if(!temporary)fleet=fleetRecord()
 p.bonuses={}
 for(let i=0;i<projects.length;i++){
  const [,key]=projects[i]
  const bonus=projectBonus(i,fleet.levels[i])
  p.bonuses[key]=bonus
  p[key]=(p[key]||0)+bonus
 }
 p.hp=p.maxHull;p.shield=p.maxShield
 p.extraSlot=fleet.extraSlot===true
 p.order=fleet.order
 p.reserve=p.order===2
 if(p.order===0)ranks[starter]=4
}
const batteryCost=1000
function unlockBattery(){
 if(!temporary)fleet=fleetRecord()
 if(fleet.extraSlot||fleet.crowns<batteryCost)return false
 fleet.crowns-=batteryCost
 fleet.extraSlot=true
 saveFleet()
 return true
}
function purchase(i){
 if(!temporary)fleet=fleetRecord()
 const cost=prices[fleet.levels[i]]
 if(cost===undefined||fleet.crowns<cost)return false
 fleet.crowns-=cost;fleet.levels[i]++;saveFleet()
 return true
}
// Workshop miniatures use the same square grid as the ship sprites.
const workshops=[
 ['.......g........','.......grrrr....','.......grr......','......wg.w......','.....wwg.ww.....','....wdwg.www....','...wdddg.wwww...','..wwwdwg.wwwww..','.....wwg........','rg.....g.....ggg','.gggggggggggggr.','..rddddddddddr..','...rggrggrggr...','....rrrrrrrr....','.bbbb..bbbb..bb.','bb..bbbb..bbbb..'],
 ['.......gg.......','.....ggwwgg.....','..gggwbwwbwggg..','..gwbbyggybbwg..','..gbbbbyybbbbg..','..gbbbbyybbbbg..','..gyyyyyyyyyyg..','..gyyyyyyyyyyg..','..gbbbbyybbbbg..','...gbbbyybbbg...','...gwbbyybbwg...','....gbbyybbg....','.....gbyybg.....','......gyyg......','.......gg.......','................'],
 ['................','............yy..','..........yygr..','........gggggr..','......ggyggr....','....ggyggd......','..ggyggd........','.ggggrrrrrrr....','.grrrgggdd.r....','....ggdgg..rr...','...ggdddggrrrr..','...gddgddg......','...ggdddgg..dd..','....ggdgg..dwwd.','.....ggg...dddd.','................'],
 ['.......g........','.......grrrr....','.......grrrrrrr.','.......grryyr...','.......grrr.....','.......g........','..gg.gggggg.gg..','..gwggwwwwggwg..','..gggggggggggg..','...dbbbwwbbbd...','...dwwbbbbwwd...','...dwwbbbbwwd...','...dbbbbbbbbd...','..ddbbddddbbdd..','..bbbbddddbbbb..','.gggggddddggggg.'],
 ['......gggg......','..gg..gyyg..gg..','.gyygggyygggyyg.','.ggyyyyyyyyyygg.','..gyygddddgyyg..','..gggdgbbgdggg..','gggydgbwwbgdyggg','gyyydgbwwbgdyyyg','gyyydgbbbbgdyyyg','gggydggbbggdyggg','..ggggddddgggg..','..gyyyyyyyyyyg..','.ggyyggyyggyygg.','.gyygggyygggyyg.','..gg..gyyg..gg..','......gggg......'],
 ['................','.......y........','......yyy.......','..ggg..y..ggg...','.gwwwgg.ggwwwg..','dgwrrwwgwwrrwgd.','dgwwwwwgwwwwwgd.','dgwgggwgwgggwgd.','dgwwwwwgwwwwwgd.','dgwgggwgwgggwgd.','dgwwwwwgwwwwwgd.','dggggwwgwwggggd.','drrrrgggggrrrrd.','.ddddddrrddddd..','.......rr.......','.......r........']
]
function workshopArt(i){
 const ink={g:'#c68125',y:'#ffe471',r:'#a92a20',b:'#37659d',w:'#fff0bb',d:'#28172e'}
 const pixels=workshops[i].map((row,y)=>Array.from(row,(k,x)=>ink[k]?'<rect x="'+x+'" y="'+y+'" width="1" height="1" fill="'+ink[k]+'"/>':'').join('')).join('')
 return '<svg aria-hidden="true" class="workshop" shape-rendering="crispEdges" viewBox="-2 -2 20 20">'+pixels+'</svg>'
}
function shipyard(message='',anchor=-1){
 const top=()=>panel.querySelectorAll('button')[anchor]?.getBoundingClientRect?.().top
 const before=top()
 if(!temporary)fleet=fleetRecord()
 const cards=projects.map(([name,,,unit],i)=>{
  const rank=fleet.levels[i],cost=prices[rank]
  const next=cost===undefined?'':' → +'+projectBonus(i,rank+1)
  return '<button '+(cost===undefined||cost>fleet.crowns?'disabled':'')+'>'+workshopArt(i)+'<b>'+name+'</b><em>'+(cost===undefined?'Complete':cost+' ♛')+'</em><span>Rank '+rank+'/'+prices.length+' · +'+projectBonus(i,rank)+next+(unit.startsWith('%')?'':' ')+unit+'</span><meter aria-label="Project rank" max="'+prices.length+'" value="'+rank+'"></meter></button>'
 }).join('')
 const battery='<button class="battery" '+(fleet.extraSlot||fleet.crowns<batteryCost?'disabled':'')+'>'+workshopArt(2)+'<b>Fourth Weapon Slot</b><span>'+(fleet.extraSlot?'Four weapons per voyage':'Permanent · Equip one more weapon')+'</span><strong>'+(fleet.extraSlot?'✓ Installed':'1,000 ♛')+'</strong></button>'
 const choices=orders.map(([name,goal,perk,unlocked],i)=>{
  const active=fleet.order===i,open=unlocked(fleet)
  return '<button class="'+(active?'selected':'')+'" '+(open?'':'disabled')+'><b>'+name+'</b><em>'+(active?'Active':open?'Select':'Locked')+'</em><span>'+(open?perk:goal+(i===0?' · '+fleet.kills+'/100':''))+'</span></button>'
 }).join('')
 overlay('yard','<div class="ledger">'+'<i></i>'.repeat(4)+'<small>Permanent improvements · New voyages only</small><h1>Royal Shipyard</h1><div class="funds">✦ &nbsp; ♛ '+countText(fleet.crowns,'crown')+' &nbsp; ✦</div><p>'+(temporary?'Storage unavailable. Progress lasts until you close this page.':message||'Earn crowns even in defeat. Destroy 10 enemies for your first crown. Each rank lasts across voyages.')+'</p><div class="yardgrid projects">'+cards+'</div><small>Standing orders · Choose one before departure</small><div class="yardgrid">'+choices+'</div>'+battery+'<nav><button>Title Screen</button><button>Launch Voyage ›</button></nav></div>',[
  ...projects.map(([name],i)=>()=>{if(purchase(i))shipyard(name+' improved to rank '+fleet.levels[i]+'.',i)}),
  ...orders.map(([name,,,open],i)=>()=>{if(open(fleet)){fleet.order=fleet.order===i?-1:i;saveFleet();shipyard(fleet.order===i?name+' selected.':'Standing order cleared.',projects.length+i)}}),
  ()=>{if(unlockBattery())shipyard('Fourth weapon slot unlocked for all new voyages.',projects.length+orders.length)},home,start])
 // Header messages can wrap differently after a purchase. Keep the row in place.
 if(before!=null)panel.scrollTop+=top()-before
}
function archive(){
 try{return readRecord('pilgrims-path-log-v1')||{runs:0,best:0,found:[]}}
 catch{return {runs:0,best:0,found:[]}}
}
function remember(){
 try{localStorage.setItem('pilgrims-path-log-v1',JSON.stringify(logbook))}catch{}
}
function chart(){
 stage=entered=0;inside=true;discoveries=[]
 logbook=archive();logbook.runs++;remember()
 let bearing=0
 route=sectors.map((_,i)=>{
  if(i)bearing=(bearing+(rand()<.5?-1:1)*(rand()<.5?1:2)+8)%8
  return {bearing,side:rand()<.5?-1:1,bend:rand()*310-155,offset:.42+rand()*.16,
   sweep:(rand()<.5?-1:1)*(450+rand()*520),drift:rand()*1900-950,
   bends:2+Math.floor(rand()*3),tide:rand()*Math.PI*2}
 })
}
// Each sector has a forward axis and a starboard axis. Movement and combat
// stay in world space. Legacy charts have no bearing and remain northbound.
let cachedFrame
function frameFor(i=stage){
 const r=route[Math.min(i,route.length-1)]
 if(cachedFrame?.sector===r&&cachedFrame.i===i)return cachedFrame
 const a=(r.bearing||0)*Math.PI/4
 const origin=i===route.length?r.exit:r.origin
 return cachedFrame={sector:r,i,x:origin?.x??480,y:origin?.y??(r.bearing==null?270-i*leg:270),
  sin:Math.sin(a),cos:Math.cos(a)}
}
function world(v,offset=0,i=stage){
 const f=frameFor(i),s=v-i*leg
 return {x:f.x+s*f.sin+offset*f.cos,y:f.y-s*f.cos+offset*f.sin}
}
function along(q=p,i=stage){
 const f=frameFor(i)
 return i*leg+(q.x-f.x)*f.sin-(q.y-f.y)*f.cos
}
function across(q,i=stage){
 const f=frameFor(i)
 return (q.x-f.x)*f.cos+(q.y-f.y)*f.sin
}
function lanes(d,i=clamp(Math.floor(d/leg),0,sectors.length-1)){
 if(i===sectors.length)return {x:480,width:1090}
 const r=route[i],u=clamp(d/leg-i,0,1)
 if(r.bearing==null)return {x:480+Math.sin(u*Math.PI*2)*420+Math.sin(u*Math.PI)*r.bend,
  width:1090+160*Math.cos(2*Math.PI*u)}
 const curve=Math.sin(u*Math.PI)
 return {x:480+curve*(r.drift+r.sweep*Math.sin(u*Math.PI*r.bends+r.tide)),
  width:1130+175*Math.cos(u*Math.PI*4+r.tide)}
}
function nearBranch(threshold,radius){
 if(stage>=sectors.length)return false
 const u=branchFraction(stage,p)
 return u>threshold&&dist(p,branch(stage,u))<radius
}
function coursePoint(d,i=stage){return world(d,lanes(d,i).x-480,i)}
function destination(){return stage===sectors.length?finish:gate()}
function arrow(a){return ['→','↘','↓','↙','←','↖','↑','↗'][(Math.round(a*4/Math.PI)+8)%8]}
function bearingArrow(){return arrow(angle(p,coursePoint(Math.min(destination(),along()+900))))}
// The signal sits at the end of a winding cul-de-sac, not on a parallel route.
function branch(i,u){
 const r=route[i],d=(i+r.offset)*leg
 const reach=5850+Math.abs(r.bend)*4
 return world(d-Math.sin(u*Math.PI*2)*(810+r.bend)-430*Math.sin(3*Math.PI*u),
  lanes(d,i).x-480+r.side*reach*u,i)
}
function site(i){return branch(i,1)}
function branchFraction(i,q){
 const r=route[i],mouth=lanes((i+r.offset)*leg,i).x-480
 return clamp((across(q,i)-mouth)*r.side/(5850+Math.abs(r.bend)*4),0,1)
}
function clearance(q){
 const L=lanes(along(q),stage)
 const main=L.width-Math.abs(across(q)-(L.x-480))
 if(stage>=sectors.length||main>240)return main
 const tip=branch(stage,branchFraction(stage,q))
 return Math.max(main,550-dist(q,tip))
}
// Jittered world grid keeps individual rocks fixed as the view moves.
function debrisAt(i,j){
 let seed=Math.imul(i,374761393)^Math.imul(j,668265263)^173
 function noise(){
  seed=Math.imul(seed^(seed>>>13),1274126177)
  return ((seed^(seed>>>16))>>>0)/4294967296
 }
 const q={x:(i+.17+.66*noise())*70,y:(j+.17+.66*noise())*70}
 const depth=-clearance(q)
 if(depth< -205)return null
 const density=clamp((depth+205)/660,0,1)
 if(noise()>.05+.92*density)return null
 q.r=Math.round(3+density*(11+noise()*24))
 q.angle=noise()*Math.PI*2
 q.scrap=noise()<.30
 return q
}
function nearbyDebris(w,h,visit){
 for(let i=Math.floor((p.x-w)/70);i<=Math.floor((p.x+w)/70);i++)
  for(let j=Math.floor((p.y-h)/70);j<=Math.floor((p.y+h)/70);j++){
   const q=debrisAt(i,j)
   if(q)visit(q)
  }
}
function collision(q){
 if(q.r>=9&&dist(q,p)<q.r+15)hit(6+Math.floor(q.r*.4))
}
function pressure(){return (1+t/135+stage*.12)*(1+1.6*(p?.cycle||0))}
function gate(){return (stage+1)*leg}
function discover(){
 const [name,story,index]=finds[stage],s=systems[index]
 discoveries.push(stage)
 if(!logbook.found.includes(logIndex())){logbook.found.push(logIndex());remember()}
 const ark=!!finds[stage][3]
 if(ark)arks.push(name)
 let gains=0
 while(gains<3&&systemRank(s)<10){improve(s);gains++}
 p.hp=Math.min(p.maxHull,p.hp+(ark?42:18))
 overlay('story','<small>'+sectors[stage][0]+' · '+(ark?'Living ark':'Ship’s log')+'</small><h1>'+name+'</h1><p style="width:58cqw">'+story+'</p><small>'+s[0]+(gains?' +'+statValue(gains*s[3])+(s[6]?'% of starting maximum':s[4]):' at maximum rank')+' · Hull repaired</small><br><button>Return to the passage</button>',[resume])
}
const rescueColor='#65ffe4', rescueRadius=130
function distress(){
 if(p.order!==1||stage>=sectors.length||p.escorts.some(e=>e.sector===stage))return null
 const d=(stage+.28)*leg
 return world(d,lanes(d).x-480-route[stage].side*380)
}
function flyFleet(dt){
 const q=distress()
 if(q&&p.hp>0&&dist(q,p)<=rescueRadius){
  p.escorts.push({...q,sector:stage,ready:t})
  effect(q,rescueRadius,rescueColor,.55)
  announce('Ship rescued   ·   Point defense online   ·   '+p.escorts.length+' / '+sectors.length)
 }
 p.escorts.forEach((e,i)=>{
  const row=1+Math.floor(i/2),a=p.bank+Math.PI/2
  const dest=polar(polar(p,a,row*47),p.bank,(i%2?1:-1)*(42+row*30))
  const follow=1-Math.exp(-dt*7)
  e.x+=(dest.x-e.x)*follow;e.y+=(dest.y-e.y)*follow
  e.bank=p.bank
 })
}
function interceptShot(s){
 if(!p.escorts.length||dist(s,p)>155)return false
 // Save charges for rounds on course to hit the flagship.
 const dx=p.x-s.x,dy=p.y-s.y,cx=Math.cos(s.a),cy=Math.sin(s.a)
 if(dx*cx+dy*cy<0||Math.abs(dx*cy-dy*cx)>20)return false
 const e=p.escorts.find(q=>q.ready<=t)
 if(!e)return false
 e.ready=t+4
 effect(s,25,rescueColor,.22,{interceptor:{x:e.x,y:e.y}})
 return true
}
function navigation(dt){
 const d=along()
 inside=clearance(p)>=0
 nearbyDebris(60,60,collision)
 logbook.best=Math.max(logbook.best,d)
 if(stage===sectors.length)return
 if(!discoveries.includes(stage)&&dist(p,site(stage))<58&&p.hp>0){discover();return}
 if(!boss&&!p.clearing&&gate()-d<570){
  boss=enemy(3)
  const hp=sectors[stage][3]*(1+5*p.cycle)
  Object.assign(boss,{...world(gate()-140),faction:sectors[stage][2],hp,maxHp:hp,timer:1.1,salvo:0,specialTimer:3.2,marks:[]})
  until=0
 }
}
function defeatBoss(){
 const id=gateId()
 const {x,y,a,r}=boss
 p.gatefall={id,x,y,a,r,at:t,late:sectors===campaign&&stage>=5,hp:0,maxHp:1,timer:0}
 globalThis.PilgrimMusic?.fire('fall'+id,false,x-p.x)
 boss=null
 p.clearing=true
 p.hp=p.maxHull
 p.shield=p.maxShield
 // Surviving patrols must return to combat, including ships already exiting.
 for(const e of foes){
  delete e.exitAngle
  e.passTime=0;e.formation=0;e.committed=false
 }
 announce('Gatekeeper defeated · Hull and shields restored')
}
function breach(){
 p.clearing=false
 advanceRecall(true)
 // A captain may be the last survivor. Secure its rewards before the map clears.
 const recall=p.loot.find(g=>g.captainDrop&&g.kind==='vacuum')
 if(recall){beginRecall(recall);advanceRecall(true)}
 else{
  for(const g of p.loot)if(g.captainDrop)takeRelic(g.kind)
  for(const g of gems)if(g.captainDrop)collectXP(1)
 }
 // Place the new passage at the flagship after the last defender falls.
 if(route[stage].bearing!=null){
  const origin={x:p.x,y:p.y}
  if(stage+1<route.length)route[stage+1].origin=origin
  else route[stage].exit=origin
  cachedFrame=null
 }
 delete p.pursuit
 stage++;warrants++;entered=t;phase=Math.min(3,stage);specialistSeen=false
 boss=null;foes=[];shots=[];fx=[];gems=[];p.loot=[];spawn=1.4
 xp+=12+stage*3;remember()
 announce(stage===sectors.length?'PASSAGE OPEN   ·   Reach the Earth beacon':sectors[stage][0].toUpperCase()+'   '+bearingArrow()+'   ·   Warrant earned')
}
function healthFraction(e){return clamp(e.hp/e.maxHp,0,1)}
function bossPhase(e){return healthFraction(e)>2/3?1:healthFraction(e)>1/3?2:3}
function hostileSound(key,q){
 globalThis.PilgrimMusic?.fire(key,false,q.x-p.x,dist(q,p))
}
function barrage(e,a,launch){
 const n=e.salvo++,tier=bossPhase(e)-1
 const fan=(count,gap,v,dir=a)=>{
  for(let j=0;j<count;j++)launch(dir+(j-(count-1)/2)*gap,v+tier*12,17+stage+tier)
 }
 e.timer=[1.28,1.42,1.36,1.18,1.35,1.08][gateStyle()]*(1-tier*.13)*(stage>=5&&sectors===campaign?.88:1)
 if(sectors===campaign&&stage>=5){
  switch(stage){
   case 5:fan(4+tier,.135,241,a-.32);fan(4+tier,.135,241,a+.32);return
   case 6:for(let j=0;j<3;j++)fan(5+tier,.18,182,n*.42+j*2.094);return
   case 7:fan(12,Math.PI/6,166,n*.19);fan(12,Math.PI/6,207,-n*.19);return
   case 8:for(let j=0;j<3;j++)fan(3+tier,.16,155+j*51,a+(j-1)*.24);return
   case 9:fan(13,.21,169,a);fan(5+tier,.17,252,a+Math.sin(n)*.45);return
   case 10:for(let j=0;j<4;j++)fan(4+tier,.13,212,n*.31+j*Math.PI/2);fan(1,0,318);return
   case 11:fan(18,Math.PI/9,172,n*.28);fan(9+tier,.19,243,a);fan(3,.24,306,a+(n%2?.22:-.22));return
  }
 }
 switch(stage){
  case 0:fan(5+2*tier,.24,187);break
  case 1:fan(14,Math.PI/7,148,n*.24);fan(1+tier,.18,212);break
  case 2:fan(5+tier,.15,248,a+(n%2?.19:-.19));break
  case 3:fan(7+2*tier,.2,219);fan(5,.31,137,a+(n%2?.14:-.14));break
  case 4:fan(20,Math.PI/10,160,n*.25);fan(3+2*tier,.16,232);break
  case 5:fan(16,Math.PI/8,168,-n*.32);fan(5+2*tier,.2,255);break
 }
}
// Reticles lock onto world positions. The ship can dodge after the warning.
function bombard(e,dt,velocity){
 const tier=bossPhase(e)-1
 e.specialTimer-=dt
 if(e.specialTimer<=0&&dist(e,p)<840){
  e.specialTimer=5.4-.45*Math.min(5,stage)-.52*tier
  const mark=(q,r,delay=0)=>{
   const duration=1.14-.09*tier+delay
   e.marks.push({x:q.x,y:q.y,r,left:duration,duration})
  }
  const axis=angle(e,p)+(stage>=5&&sectors===campaign?e.salvo*.49:0)
  mark(p,76+tier*7)
  if(gateStyle()===0&&tier)mark(polar(p,axis,143),65,.26)
  if(gateStyle()===1)for(const side of [-1,1])mark(polar(p,0,side*164),70,.16)
  if(gateStyle()===2)for(const step of [1,2,3]){
   const dir=Math.hypot(velocity.x,velocity.y)>0?Math.atan2(velocity.y,velocity.x):axis
   mark(polar(p,dir,step*117),67,.21*step)
  }
  if(gateStyle()===3)for(let j=0;j<4;j++)mark(polar(p,axis+j*Math.PI/2,185),69,.38)
  if(gateStyle()===4)for(let j=0;j<6;j++)mark(polar(p,axis+j*Math.PI/3,222),64,j*.11)
  if(gateStyle()===5)for(let j=1;j<=7;j++)mark(polar(p,axis+j*1.1,105+j*24),77,j*.14)
 }
 resolveMarks(e,dt,29+stage*2)
}
function resolveMarks(e,dt,damage){
 e.marks=e.marks.filter(m=>{
  m.left-=dt
  if(m.left>0)return true
  hostileSound('blast',m)
  effect(m,m.r,red,.32)
  effect(m,m.r*.76,amber,.23)
  if(dist(p,m)<m.r)hit(m.damage??damage)
  return false
 })
}

const briefings=[
 'INFERNAL HOST   ·   Dodge white tusks · Other wings circle and fire',
 'MACHINE COLONIES   ·   Change course as the grid fires',
 'CALIPHATE FLEET   ·   Steer between the volleys',
 'CROSSFIRE   ·   Lead rival fleets into one another’s guns'
]
let phase, specialistSeen, mixedWave, wave, state,p,t,spawn,foes,shots,gems,fx,level,xp,kills,ranks,cool,arks,boss,target,notice,until
function overlay(mode,html,actions){
 const scroll=state===mode&&['yard','arsenal','draft'].includes(mode)?panel.scrollTop:0
 state=mode
 target=null
 touchReset(mode)
 keys.clear()
 panel.className=mode
 const mixer=['settings','pause','end'].includes(mode)
 panel.innerHTML=html+(mixer?'<div class="music"><button id="music-switch" title="Toggle all audio (M)">Play audio</button><label>Chant<input type="range" id="music-level" min="0" max="100"></label><label>Space<input type="range" id="space-level" min="0" max="100"></label><label>Weapons<input type="range" id="arms-level" min="0" max="100"></label><i id="music-track"></i><a href="soundtrack/index.html" target="_blank" rel="noopener">Playlist ↗</a></div>':'')
 panel.querySelectorAll('button').forEach((b,i)=>b.onclick=actions[i])
 panel.scrollTop=scroll
 if(mixer)globalThis.PilgrimMusic?.mount()
}
const recipes=[
 ['The King’s Thunder',4,'Flanks · 2 × 70°','Every third volley fires three extra shells per side.'],
 ['Spear of Dawn',5,'Bow · 50°','The first hit splits off two additional beams.'],
 ['The Monsoon',0,'Flanks · 2 × 90°','Larger blasts. Collect 8 XP to fire a bonus salvo.'],
 ['The Iron Procession',3,'Intercept · 360°','Each returning guard blocks one shot. Three sentries guard the bow.'],
 ['The Great Peal',2,'Pulse · 360°','Reflect up to 16 shots per pulse.'],
 ['The Sea of Fire',1,'Stern · 130°','Launch three timed canisters in a fan across the stern.'],
 ['Divine Judgment',7,'Bow · 120°','Lightning forks into two chains at each strike.'],
 ['Goliath’s Bane',6,'Bow · 20°','Piercing arrows deal triple damage to captains and gatekeepers.'],
 ['The Aegis',9,'Bow · 120°','Release stored energy in a piercing beam that charges between hits.'],
 ['The Leviathan',1,'Flanks · 2 × 90°','Hook three ships per side. Linked ships share damage.']
]
let synthesized,warrants,starter=0,pinned=-1,returnMode
const maxWeaponRank=10,synthesisSystemRank=3
function eligible(i){return ranks[i]===maxWeaponRank&&!synthesized[i]&&systemRank(systems[recipes[i][1]])>=synthesisSystemRank}
function back(){if(returnMode==='cover')home();else paused()}
function pairingHint(i,live){
 const partners=ascensions.filter(a=>a.pair.includes(i)).map(a=>a.pair.find(j=>j!==i))
 const owned=live?partners.filter(j=>ranks[j]):[]
 if(owned.length)return 'Ascension match · '+owned.map(j=>weapons[j][0]).join(' or ')
 return 'Ascension partners · '+partners.map(j=>weapons[j][0]).join(' or ')
}
function arsenal(from){
 returnMode=from
 const live=from==='pause'
 const rows=recipes.map(([name,j,arc,desc],i)=>{
  const progress=live?' '+Math.min(synthesisSystemRank,systemRank(systems[j]))+'/'+synthesisSystemRank:''
  const action=live?(fused(i)?'Ascended':synthesized[i]?'Synthesized':eligible(i)&&!warrants?'Need warrant':pinned===i?'Unpin':weaponPool().includes(i)||ranks[i]?'Pin':'No slot'):(starter===i?'Selected':'Choose')
  return '<button '+(['Ascended','Synthesized','Need warrant','No slot'].includes(action)?'disabled':'')+'>'+miniature(i)+'<b>'+weapons[i][0]+(live?' '+ranks[i]+'/'+maxWeaponRank:'')+'<span>'+arc+'</span></b>'+miniature(i,true)+'<div>'+name+' · '+systems[j][0]+progress+'<span>'+desc+'</span></div><em>'+action+'</em></button>'
 }).join('')
 overlay('arsenal','<small>Royal Arsenal · Weapon Synthesis</small><p>Synthesis · Weapon rank 10 + stat rank 3 + boss warrant (25% per draw).<br>Ascension · Synthesize both partners for a 15% chance per draw. See the Codex for pairs.<br>'+(live?'Pinned recipes take priority. Warrants held · '+warrants:weapons[starter][0]+' · '+pairingHint(starter,false))+'</p><div class="recipes">'+rows+'</div><div><button>Compare Animations</button> <button>Ascension Codex</button> <button>Back</button></div>',[...recipes.map((_,i)=>()=>{
  const scroll=panel.querySelector?.('.recipes')?.scrollTop||0
  if(!live)starter=i
  else pinned=pinned===i?-1:i
  arsenal(from)
  if(scroll)panel.querySelector('.recipes').scrollTop=scroll
 }),()=>gallery(),codex,back])
}
function snapshot(){
 return JSON.stringify({version:6,stage,entered,route,discoveries,inside,phase,specialistSeen,mixedWave,wave,p,t,spawn,foes,
  shots:shots.map(s=>({...s,pierce:s.pierce&&[...s.pierce].map(e=>foes.indexOf(e)).filter(i=>i>=0)})),
  gems,fx,level,xp,kills,ranks,cool,arks,boss:foes.indexOf(boss),notice,until,evolved:synthesized,warrants,starter,pinned})
}
function restore(s){
 if(![1,2,3,4,5,6].includes(s.version)||!s.route||!s.p)throw Error('Invalid save')
 ;({stage,entered,route,discoveries,inside,phase,specialistSeen,mixedWave,wave,p,t,spawn,foes,shots,gems,fx,level,xp,kills,ranks,cool,arks,notice,until,evolved:synthesized,warrants,starter,pinned}=s)
 setCourse(route.length===6)
 if(s.version<6)route=route.map(({side,bend,offset})=>({side,bend,offset}))
 if(s.version<4){
  if(s.version>=3)p.armor=3*Math.round(p.armor/5)
  p.hullRegen=statValue(.2*Math.round((p.hullRegen||0)/.5))
  p.shieldRegen=.5*Math.round(p.shieldRegen||0)
 }
 p.escorts??=[];p.vx??=0;p.vy??=0;p.cycle??=0
 if(p.ascension!=null)recordAscension(p.ascension)
 p.reach??=0;p.area??=0;p.hullRegen??=0;p.shieldRegen??=0
 if(s.version<3){
  p={...p}
  if(s.version===1)migrateStats()
  migrateShipyard()
 }
 if(s.version<5)migrateCapacities()
 p.loot??=[];p.buffs??={};p.dropAt??=nextRelic()
 // New weapon IDs append to the original six. Preserve existing loadouts.
 ranks=weapons.map((_,i)=>ranks[i]??0)
 cool=weapons.map((_,i)=>cool[i]??0)
 synthesized=weapons.map((_,i)=>synthesized[i]??false)
 synthesized.forEach((yes,i)=>{if(yes)ranks[i]=maxWeaponRank})
 for(const shot of shots)if(shot.pierce)shot.pierce=new Set(shot.pierce.map(i=>foes[i]))
 boss=foes[s.boss]||null;logbook=archive()
 if(boss&&!boss.maxHp){
  // Preserve health percentage in saves made before the three-phase encounters.
  const prior=[760,1550,2400,3650,5100,7000][gateStyle()]
  boss.maxHp=sectors[stage][3]
  boss.hp=boss.hp/prior*boss.maxHp
  boss.specialTimer=3.2;boss.marks=[]
 }
 arks=discoveries.filter(i=>finds[i][3]).map(i=>finds[i][0])
 draw();paused()
}
function slots(from,mode='Load',message=''){
 returnMode=from
 let saved=[]
 try{for(let i=0;i<3;i++){
  try{
   const s=readRecord('pilgrims-path-slot-'+i)
   if(s&&(![1,2,3,4,5,6].includes(s.version)||!s.p||!Number.isInteger(s.level)||!Number.isInteger(s.stage)||s.stage<0||!Array.isArray(s.route)||![6,12].includes(s.route.length)||s.stage>s.route.length||
    ![s.route,s.discoveries,s.foes,s.shots,s.gems,s.fx,s.ranks,s.cool,s.evolved].every(Array.isArray)))throw Error('Invalid save')
   saved.push(s)
  }catch(err){if(err.name==='SecurityError')throw err
   saved.push(null);message='Slot '+(i+1)+' could not be read.'
  }
 }}
 catch{overlay('slots','<p>Browser storage is unavailable in this window.</p><button>Back</button>',[back]);return}
 const actions=saved.map((s,i)=>()=>{
  if(mode==='Load'){if(s){if(from==='pause')overlay('slots','<p>Load this voyage? Unsaved progress will be lost.</p><button>Load</button><button>Cancel</button>',[()=>restore(s),()=>slots(from)]);else restore(s)}return}
  const save=()=>{
   try{localStorage.setItem('pilgrims-path-slot-'+i,snapshot());slots(from,'Save','Saved in slot '+(i+1))}
   catch{slots(from,'Save','Could not save. Check browser storage.')}
  }
  if(s)overlay('slots','<p>Replace the voyage in slot '+(i+1)+'?</p><button>Replace</button><button>Cancel</button>',[save,()=>slots(from,mode)])
  else save()
 })
 const rows=saved.map((s,i)=>'<button '+(!s&&mode==='Load'?'disabled':'')+'>Slot '+(i+1)+' · '+(s?((s.route.length===6?originalSectors:campaign)[s.stage]?.[0]||'Earth')+(s.p?.cycle?' · NG+'+s.p.cycle:'')+' · Lv '+s.level+' · '+Math.floor(s.t/60)+'m '+Math.floor(s.t%60)+'s':'Empty')+'</button>').join('')
 overlay('slots','<small>'+mode+' voyage</small><p>'+(message||'Stored in this browser on this device.')+'</p>'+rows+'<button>Back</button>',[...actions,back])
}
function home(){
 if(!temporary)fleet=fleetRecord()
 if(!fleet.found&&archive().found.length){fleet.found=true;saveFleet()}
 titleScene.show()
}
function paused(){
 overlay('pause','<small>Sancta Maria · '+(p.cycle?cycleName(p.cycle)+' · ':'')+countText(warrants,'warrant')+' · '+(p.order>=0?orders[p.order][0]+(p.order===1?' · '+countText(p.escorts.length,'escort'):''):'No standing order')+'</small><h1>Voyage Paused</h1><p>Blue chevrons lead to the gate. Gold marks a detour. Advance to escape pursuit.<br>'+(touchMode?'Left stick to steer · Hold arrows to turn · Brake to stop':'WASD to steer · Q / E to turn · Space to brake')+'<br>Pending · '+countText(potential(),'crown')+' &nbsp; · &nbsp; Voyage '+logbook.runs+' · Log entries '+logbook.found.length+'/'+campaign.length+' · Best approach '+Math.min(100,Math.floor(logbook.best*100/finish))+'%</p><div class="stats">'+systemReport()+'</div><button>Resume</button><nav><button>Save</button><button>Load</button><button>Royal Arsenal</button><button>Title Screen</button></nav>',[resume,()=>slots('pause','Save'),()=>slots('pause'),()=>arsenal('pause'),()=>overlay('slots','<p>Leave this voyage? Unsaved progress will be lost.</p><button>Title Screen</button><button>Cancel</button>',[home,paused])])
}
function pause(){
 if(['yard','settings','chronicles'].includes(state))home()
 else if(state==='play')paused()
 else if(state==='pause')resume()
 else if(state==='gallery'||state==='codex')arsenal(returnMode)
 else if(state==='arsenal'||state==='slots')back()
}
function announce(s){notice=s;until=t+4}
function start(){
 setCourse(false)
 p={x:480,y:270,vx:0,vy:0,ifr:0,bank:0,orbit:0,cycle:0,escorts:[]}
 for(const [,key,base] of systems)p[key]=base
 p.hp=p.maxHull;p.shield=p.maxShield
 specialistSeen=false;phase=mixedWave=wave=t=spawn=xp=kills=0;level=1;boss=null;chart()
 foes=[];shots=[];gems=[];fx=[];arks=[]
 ranks=weapons.map((_,i)=>+(i===starter));cool=ranks.map(()=>0)
 synthesized=ranks.map(()=>false);pinned=-1;warrants=0
 outfit()
 Object.assign(p,{salvos:0,charge:0,screen:[0,0,0],loot:[],buffs:{},dropAt:nextRelic()})
 resume();announce('BLUE CHEVRONS   ·   Next gate     ✦     GOLD   ·   Discovery')
}
function resume(){overlay('play','',[])}
function cycleName(n){return 'New Game +'+(n>1?n:'')}
function newGamePlus(){
 if(state!=='end'||endingCue!==7)return
 const previous=p,build={ranks,synthesized,warrants,pinned,level,xp}
 start()
 ;({ranks,synthesized,warrants,pinned,level,xp}=build)
 // Carry the winning build, never its transient combat objects or clocks.
 for(const [,key] of systems)p[key]=previous[key]
 p.cycle=(previous.cycle||0)+1
 p.extraSlot=previous.extraSlot===true
 p.order=previous.order;p.reserve=p.order===2
 p.bonuses=previous.bonuses
 p.thrust=previous.thrust
 p.rerolls=Math.max(previous.rerolls||0,previous.bonuses?.rerolls||0)
 p.hp=p.maxHull;p.shield=p.maxShield
 if(previous.ascension!=null)installAscension(previous.ascension)
 announce(cycleName(p.cycle).toUpperCase()+'   ·   The blockade returns')
}
// Capture the battlefield once, without the flagship or HUD. The wreck
// runs on its own clock so combat, rewards and voyage time stay frozen.
let loss
function loseFlagship(){
 p.hp=0
 overlay('sinking','',[])
 const result=settle(false)
 remember()
 draw()
 const field=document.createElement('canvas')
 field.width=960;field.height=540
 field.getContext('2d').drawImage(canvas,0,0)
 loss={field,result,age:0}
 globalThis.PilgrimMusic?.fire('foundering')
 wreckFrame(0)
}
function wreckFrame(dt){
 if(state!=='sinking')return
 const age=loss.age+=dt
 const rupture=age-.88,drift=Math.max(0,rupture)
 const zoomIn=calmSky?1:1+.72*(1-Math.exp(-3*age))
 c.save()
 c.translate(480,270)
 c.imageSmoothingEnabled=false
 c.drawImage(loss.field,-480*zoomIn,-270*zoomIn,960*zoomIn,540*zoomIn)
 c.globalAlpha=Math.min(.76,age*.79)
 box(-480,-270,960,540,'#040311')
 c.globalAlpha=1
 c.scale(zoom*zoomIn,zoom*zoomIn)
 const turn=p.bank+(calmSky?0:Math.min(.88,age)**2*.31)
 const center={x:0,y:0}
 c.rotate(turn)
 if(rupture<0){
  // The engines gutter out, then ammunition cooks off along the decks.
  const tail={x:0,y:42}
  halo(tail,80,blue,Math.max(0,.6-age*1.6))
  c.save();c.translate(-Math.round(p.x),-Math.round(p.y))
  ship(p,4.5,t+age,0)
  c.restore()
  for(const [x,y,start] of [[-18,20,0],[14,11,.22],[-9,-17,.47],[3,1,.65]]){
   const u=(age-start)/.45
   if(u<0||u>1)continue
   const q={x,y},size=1-u
   c.globalAlpha=size
   halo(q,76,amber,1);ring(q,6+19*u,'#ff6734')
   ring(q,11*size,ivory,true)
   if(!calmSky)sparks(q,u,57,gold,9)
  }
  c.globalAlpha=1
  halo(center,85,ivory,Math.max(0,age-.58)*3)
 }else{
  const force=calmSky?.24:1
  const spread=force*(1-Math.exp(-drift*2.6))
  const heat=Math.exp(-drift*3)
  // Throw each plate along its own radial trajectory with residual tumble.
  for(let y=0;y<hull.length;y++)for(let x=0;x<hull[y].length;x++){
   const ink=palette[hull[y][x]]
   if(!ink)continue
   const j=y*13+x,dx=x-6,dy=y-8.5
   const a=Math.atan2(dy,dx)+.42*Math.sin(j*41)
   const speed=62+205*Math.sin(j*17.3)**2
   const r=speed*(spread+force*drift*.21)
   c.save()
   c.translate(dx*4.5+Math.cos(a)*r,dy*4.5+Math.sin(a)*r)
   c.rotate(drift*force*(j%11-5))
   c.globalAlpha=clamp(1-drift*(.39+.13*(j%4)),0,1)
   box(-2,-2,5,5,ink)
   box(-2,-2,5,1.5,j%3?amber:ivory)
   if(j%7===0)halo(center,30,amber,.7)
   c.restore()
  }
  if(!calmSky){
   c.globalAlpha=Math.max(0,1-drift*1.24)
   ring(center,23+spread*330,'#ffb65d')
   ring(center,17+spread*317,'#ffe9b8')
   sparks(center,spread,290,amber,37)
   c.globalAlpha=heat
   line({x:-430,y:0},{x:430,y:0},gold,4)
   line({x:0,y:-225},{x:0,y:225},ivory,2)
  }
  c.globalAlpha=1
  halo(center,230+spread*155,'#ff5421',heat)
  halo(center,169,ivory,heat)
  ring(center,(calmSky?19:54)*heat,'#fff8d5',true)
 }
 c.restore()
 c.save();c.globalAlpha=clamp((age-1.78)*.65,0,.55)
 box(0,0,960,540,'#01030b');c.restore()
 if(age>=2.65){
  const {result}=loss
  loss=null
  end(false,result)
 }
}
function end(win,result){
 endingCue=win?7:6
 const {gain,newOrders}=result||settle(win)
 if(!result)remember()
 overlay('end','<small>'+clock()+' &nbsp; ✦ &nbsp; '+countText(kills,'enemy','enemies')+' destroyed</small><h1>'+(win?'The King Has Returned':'The Flagship Has Fallen')+'</h1><p>'+countText(stage,'gate')+' cleared · '+arks.length+' of 3 arks saved'+(win?'<br>'+(arks.length?'Arks in Earth orbit · '+arks.join(' · '):'The landing fleet arrives without the living arks.'):'')+'</p><small>+'+countText(gain,'crown')+' · Treasury '+fleet.crowns+'</small><span>'+(newOrders.length?'Unlocked · '+newOrders.join(' · '):'1 crown at 10 kills · +1 per 50 kills · +3 per gate · +2 per discovery · +1 per ark · +6 for victory')+'</span><nav><button>Royal Shipyard</button><button>New Voyage</button>'+(win?'<button class="plus">'+cycleName(p.cycle+1)+' ›</button>':'')+'</nav><footer>'+(win?'Keep your build and level · Enemy hull ×'+(8+7*p.cycle)+' · Boss hull ×'+(6+5*p.cycle)+' · Faster waves<br>':'')+(temporary?'Session only · Storage unavailable':'Esc · Title Screen')+'</footer>',[()=>shipyard(),start,...(win?[newGamePlus]:[])])
}
function needed(){return 5+Math.ceil(level*2.6)}
function weaponLimit(){return p.extraSlot===true?4:3}
function equipped(){
 const loadout=ranks.map((r,i)=>i).filter(i=>ranks[i]>0&&!fused(i))
 if(p.ascension!=null)loadout.unshift(weapons.length+p.ascension)
 return loadout
}
function weaponPool(){
 const full=equipped().length>=weaponLimit()
 return ranks.map((r,i)=>i).filter(i=>ranks[i]<maxWeaponRank&&(!full||ranks[i]>0))
}
const emblems=['culverin','lance','rockets','guard','bells','fire','elmo','royalBow','martyr','irons','collection','armor','shield','hull','speed','damage','longbow','sunburst','hullRegen','shieldRegen']
function miniature(i,ascended=false){
 const mark='<use href="#'+emblems[i]+'"/>'
 return '<svg class="miniature'+(ascended?' ascended':'')+'" aria-hidden="true" viewBox="0 0 100 100" fill="url(#leaf)" stroke="#381b18" stroke-width="2" stroke-linejoin="round">'+
  (ascended?'<g transform="translate(12 22) scale(.76)">'+mark+'</g><use href="#crown"/>':mark)+'</svg>'
}
// A miniature gold-leaf alphabet for the draft heading.
const fleetHeading=(()=>{
 const glyphs={
  E:[255,99,97,100,124,100,97,99,255],
  Q:[60,102,195,195,195,203,199,102,62,7,3],
  U:[231,195,195,195,195,195,195,102,60],
  I:[15,6,6,6,6,6,6,6,15],
  P:[254,99,99,99,126,96,96,96,240],
  T:[255,219,153,24,24,24,24,24,60],
  H:[231,195,195,195,255,195,195,195,231],
  F:[255,99,97,100,124,100,96,96,240],
  L:[240,96,96,96,96,96,97,99,255]
 }
 let path='',x=19
 for(const letter of 'EQUIP THE FLEET'){
  if(letter===' '){x+=4;continue}
  const w=letter==='I'?4:8
  glyphs[letter].forEach((row,y)=>{
   for(let j=0;j<w;j++)if(row&(1<<(w-1-j)))path+='M'+(x+j)+' '+(y+2)+'h1v1h-1Z'
  })
  x+=w+2
 }
 const flourish='<path d="M1 6h4V5h2V3h1V1h1v2h1v2h2v1h5v1h-5v1h-2v2H9v2H8v-2H7V8H5V7H1Z" fill="url(#gilt)"/><rect x="7" y="5" width="3" height="3" fill="#be3319"/>'
 return '<h1 class="fleetHeading" aria-label="Equip the Fleet"><svg aria-hidden="true" shape-rendering="crispEdges" viewBox="0 0 '+(x+17)+' 15">'+
 '<defs><linearGradient id="gilt" x1="0" x2="0" y2="1"><stop stop-color="#fffbe5"/><stop offset=".39" stop-color="#ffe890"/><stop offset=".4" stop-color="#ffc456"/><stop offset=".8" stop-color="#ffde75"/><stop offset="1" stop-color="#e68e38"/></linearGradient><path id="fleetType" d="'+path+'"/></defs>'+
 '<use href="#fleetType" stroke="#100c1c" stroke-width="2" transform="translate(0 1)"/><use href="#fleetType" fill="#8d3617" transform="translate(0 1)"/><use href="#fleetType" fill="url(#gilt)"/>'+flourish+'<g transform="translate('+(x+17)+' 0) scale(-1 1)">'+flourish+'</g></svg></h1>'
})()
function upgrade(redraw=false,synthesisRoll=rand(),ascensionRoll=rand(),rollType=rand){
 const bonus=redraw==='bonus'
 if(!redraw){xp-=needed();level++;p.hp=Math.min(p.maxHull,p.hp+2)}
 const cards=[],actions=[]
 function add(icon,title,rank,description,apply,kind='weapon'){
  const special=kind==='synthesis'
  const badge=kind==='ascension'?'Ascended':special?'Synthesis':kind==='system'?'Stat · Rank '+rank+'/10':rank>1?'Weapon · Rank '+rank+'/10':'New Weapon'
  cards.push('<button class="'+kind+'">'+'<i></i>'.repeat(4)+'<small>'+badge+'</small>'+(kind==='ascension'?heraldry(icon):miniature(icon,special))+'<b>'+title+'</b><span>'+description+'</span><span class="shortcut">Press <kbd>'+(cards.length+1)+'</kbd></span></button>')
  actions.push(()=>{apply();if(state!=='fusion')resume()})
 }
 const pool=weaponPool()
 if(pinned>=0&&!pool.includes(pinned)&&!ranks[pinned])pinned=-1
 const pairs=availableAscensions()
 if(pairs.length&&ascensionRoll<.15){
  const id=pairs[Math.floor(rand()*pairs.length)],a=ascensions[id]
  add(id,a.name,null,parentNames(id)+'<em>Merge both weapons to free a slot.</em>'+a.text,()=>ascend(id),'ascension')
 }
 // Roll once per draft, regardless of how many recipes qualify.
 const ready=warrants>0?equipped().filter(i=>i<weapons.length&&eligible(i)):[]
 if(!bonus&&ready.length&&synthesisRoll<.25){
  const i=ready.includes(pinned)?pinned:ready[Math.floor(rand()*ready.length)]
  add(i,recipes[i][0],null,weapons[i][0]+' · 1 warrant<br>'+recipes[i][3],()=>{
   warrants--
   synthesized[i]=true
   if(pinned===i)pinned=-1
   p.synthesisNotice=recipes[i][0]
   p.synthesisUntil=t+4
  },'synthesis')
 }
 const options=systems.filter(s=>systemRank(s)<10)
 // Each ordinary slot rolls independently until one pool runs out.
 while(cards.length<4&&(pool.length||options.length)){
  if(pool.length&&(!options.length||rollType()>=.7)){
   const i=pool.splice(pool.includes(pinned)?pool.indexOf(pinned):Math.floor(rand()*pool.length),1)[0]
   const range=baseRanges[i]?' · Range '+Math.round(weaponRange(i)):''
   add(i,weapons[i][0],ranks[i]+1,recipes[i][2]+range+'<br>'+weapons[i][1]+(!ranks[i]&&p.ascension==null?'<em>'+pairingHint(i,true)+'</em>':''),()=>{ranks[i]++})
   continue
  }
  const desired=pinned>=0&&level%2===0?systems[recipes[pinned][1]]:null
  const s=options.splice(options.includes(desired)&&systemRank(desired)<synthesisSystemRank?options.indexOf(desired):Math.floor(rand()*options.length),1)[0]
  const [title,key,,step,unit,detail,capacity]=s
  const gain=capacity?step+'% of starting maximum':step+unit
  add(weapons.length+systems.indexOf(s),title,systemRank(s)+1,'+'+gain+'<br>'+p[key]+unit+' → '+nextValue(s)+unit+(detail?'<br>'+detail:''),()=>improve(s),'system')
 }
 if(!cards.length){
  if(bonus){p.shield=p.maxShield;announce('All upgrades complete · Shields restored')}
  if(state==='draft')resume()
  return
 }
 const extra=p.rerolls?'<nav><button>'+(touchMode?'':'R · ')+'Redraw · '+p.rerolls+' left</button></nav>':''
 if(p.rerolls)actions.push(()=>{p.rerolls--;upgrade(bonus?'bonus':true)})
 overlay('draft','<small>'+(bonus?'Captain’s Reward · Free Upgrade':'Royal Admiralty · Level '+level)+' · Equipped '+equipped().length+'/'+weaponLimit()+'</small>'+fleetHeading+'<div class="cards">'+cards.join('')+'</div>'+extra,actions)
}
onkeydown=e=>{
 const k=e.key.toLowerCase()
 if(state==='cover'&&titleScene.key(e,k))return
 if(k===' '&&state==='play')e.preventDefault()
 if(e.repeat)return
 if(k==='escape'&&state==='end')home()
 else if(k==='p'||k==='escape')pause()
 else if(state==='draft'&&'1234'.includes(k))panel.querySelectorAll('.cards button')[+k-1]?.click()
 else if(state==='draft'&&k==='r')panel.querySelector('nav button')?.click()
 else if(k==='enter'&&state==='cover'&&document.activeElement?.tagName!=='BUTTON')start()
 else keys.add(k)
}
onkeyup=e=>keys.delete(e.key.toLowerCase())
onblur=()=>{if(state==='play')pause()}
// Independent pointer ownership keeps steering live while a second thumb turns.
const touchMode=!!globalThis.matchMedia?.('(pointer: coarse), (any-pointer: coarse) and (max-width: 1100px)').matches
let touchReset=()=>{},stickVector=null
const flightKeys=new Set()
if(touchMode){
 const body=document.body,stick=document.querySelector('#stick'),knob=stick.firstElementChild
 const portrait=matchMedia('(orientation: portrait)')
 body.classList.add('touch')
 let pilot=null,bounds
 function steer(e){
  if(e.pointerId!==pilot)return
  const dx=e.clientX-bounds.left-bounds.width/2,dy=e.clientY-bounds.top-bounds.height/2
  const r=bounds.width*.32,scale=r/Math.max(r,Math.hypot(dx,dy))
  knob.style.transform='translate('+dx*scale+'px,'+dy*scale+'px)'
  stickVector={x:dx*scale*66/r,y:dy*scale*66/r}
 }
 function center(){pilot=null;stickVector=null;knob.style.transform=''}
 stick.onpointerdown=e=>{
  if(pilot!==null||state!=='play')return
  pilot=e.pointerId;bounds=stick.getBoundingClientRect();stick.setPointerCapture(pilot);steer(e)
 }
 stick.onpointermove=steer
 stick.onpointerup=stick.onpointercancel=stick.onlostpointercapture=e=>{if(pilot===e.pointerId)center()}
 const buttons=[...document.querySelectorAll('[data-flight]')]
 for(const b of buttons){
  const key=b.dataset.flight
  b.onpointerdown=e=>{
   if(b.owner!=null||state!=='play')return
   b.owner=e.pointerId;b.setPointerCapture(b.owner);flightKeys.add(key);b.classList.add('held')
  }
  b.onpointercancel=b.onpointerup=b.onlostpointercapture=e=>{
   if(b.owner!==e.pointerId)return
   b.owner=null;flightKeys.delete(key);b.classList.remove('held')
  }
 }
 document.querySelector('#pause').onclick=()=>{if(state==='play')pause()}
 touchReset=mode=>{
  center();flightKeys.clear()
  for(const b of buttons){b.owner=null;b.classList.remove('held')}
  body.dataset.mode=mode
 }
 const full=document.querySelector('#fullscreen')
 if(document.fullscreenEnabled){
  full.hidden=false
  full.onclick=async()=>{
   try{
    if(document.fullscreenElement)await document.exitFullscreen()
    else await document.documentElement.requestFullscreen()
   }catch{full.textContent='Fullscreen unavailable';full.disabled=true}
  }
  document.addEventListener('fullscreenchange',()=>{full.textContent=document.fullscreenElement?'Exit Fullscreen':'Fullscreen'})
 }
 function suspendFlight(){if(state==='play')pause()}
 portrait.addEventListener('change',()=>{if(portrait.matches)suspendFlight()})
 document.addEventListener('visibilitychange',()=>{if(document.hidden)suspendFlight()})
}
function pointer(e){
 const b=canvas.getBoundingClientRect()
 target={x:((e.clientX-b.left)*960/b.width-480)/zoom,y:((e.clientY-b.top)*540/b.height-270)/zoom}
}
canvas.onpointerdown=e=>{if(touchMode&&e.pointerType==='touch')return;canvas.setPointerCapture(e.pointerId);pointer(e)}
canvas.onpointermove=e=>{if(target)pointer(e)}
canvas.onpointerup=canvas.onpointercancel=()=>target=null
function enemy(type){
 const a=rand()*Math.PI*2, big=type===3
 const e=big?{x:480,y:-50}:polar({x:480,y:270},a,Math.min(500/Math.abs(Math.cos(a)),290/Math.abs(Math.sin(a))))
 e.faction=big?1:type
 e.type=type;e.r=[9,10,14,46][type];e.hp=big?12000:[11,22,42][type]*(1+t/185)*(1+7*p.cycle)
 e.timer=.9+rand()*.65;e.a=a;foes.push(e);return e
}
// Odd and even wings peel in opposite directions. Keep the assigned course
// across save/load, even when a rival temporarily becomes the target.
function flightPlan(e,index,wing){
 const k=e.type
 e.ram=k===0&&!e.special&&index%5===0
 e.spin=wing
 e.range=(e.special?[237,254,311]:[184,228,275])[k]+(index%3-1)*24
 e.passTime=0
}
function flyBy(e,victim,velocity,dt){
 const k=e.type,dx=e.x-victim.x,dy=e.y-victim.y
 const d=Math.hypot(dx,dy)||1
 const nx=dx/d,ny=dy/d
 const vx=victim===p?velocity.x:0,vy=victim===p?velocity.y:0
 e.passTime+=dt
 if((p.clearing||e.captain!=null||e.hunter&&!e.committed&&e.exitAngle===undefined)&&dist(e,p)>550){
  e.a=angle(e,p)
  Object.assign(e,polar(e,e.a,dt*440))
  e.committed=false;e.passTime=0
  return
 }
 if(e.ram){
  if(p.clearing&&e.committed&&Math.cos(e.dive-angle(e,victim))<0){
   e.committed=false;e.passTime=0
  }
  // Aim across the course, then commit. A missed pass continues out of battle.
  if(!e.committed){
   const lead=Math.min(.78,d/390)
   e.a=Math.atan2(vy*lead-dy,vx*lead-dx)
   if(d<145||e.passTime>2.4){e.committed=true;e.dive=e.a}
  }else e.a=e.dive
  Object.assign(e,polar(e,e.a,dt*305))
  return
 }
 // Patrols leave on a fixed outward course so new waves have space to engage.
 if(e.captain==null&&!p.clearing&&e.passTime>8+(e.range%7)*.48){
  e.exitAngle??=Math.atan2(dy,dx)+e.spin*.52
  e.a=e.exitAngle
  Object.assign(e,polar(e,e.a,dt*365))
  return
 }
 // Blend the target's motion with inward/outward thrust and lateral thrust.
 // A speed cap lets the player shake a formation by turning hard.
 const radial=clamp((e.range-d)*2.35,-209,235)
 const orbit=e.spin*(e.captain!=null?[220,89,128,78,252,155][e.captain]:[174,150,128][k])*clamp(1.25-d/1200,.63,1)
 let x=vx+nx*radial-ny*orbit,y=vy+ny*radial+nx*orbit
 for(const ally of foes){
  if(ally===e||ally.faction!==e.faction||ally.hp<=0)continue
  const ax=e.x-ally.x,ay=e.y-ally.y
  if(Math.abs(ax)>60||Math.abs(ay)>60)continue
  const gap=Math.hypot(ax,ay)
  if(gap>0&&gap<56){
   const repel=(56-gap)*3.8/gap
   x+=ax*repel;y+=ay*repel
  }
 }
 // Steer around visible fire ahead. Rammers have already committed to a line.
 for(const f of fx){
  if(!f.burn&&!f.wake)continue
  const ax=e.x-f.x,ay=e.y-f.y,margin=f.r+e.r+55
  if(Math.abs(ax)>margin||Math.abs(ay)>margin)continue
  const gap=Math.hypot(ax,ay)||1
  if(gap>=margin)continue
  const closing=(ax*x+ay*y)/gap
  if(closing>=0&&gap>f.r+e.r)continue
  const push=Math.min(350,(margin-gap)*6)
  x+=push*ax/gap;y+=push*ay/gap
 }
 const v=Math.min(1,[408,391,371][k]/(Math.hypot(x,y)||1))
 const response=1-Math.exp(-7*dt)
 e.vx=(e.vx||0)*(1-response)+x*v*response
 e.vy=(e.vy||0)*(1-response)+y*v*response
 e.x+=e.vx*dt;e.y+=e.vy*dt
 e.a=angle(e,victim)
}
// Slots are expressed across and behind the leading ship.
// Each faction alternates its two captains. One may pursue the flagship at a time.
const captains=[
 ['Ash Reaver',205,1.95,'Dodge the closing jaws'],
 ['Cinder Abbot',385,2.4,'Slip between the spirals'],
 ['Axis Warden',310,2.1,'Watch the rotating cross'],
 ['Prism Engine',420,2.55,'Change course after the first volley'],
 ['Saffron Falcon',255,1.85,'Evade the lance run'],
 ['Pearl Corsair',356,2.25,'Cut across the crescent fans']
]
function musterCaptain(){
 p.captainAt??=t+24+rand()*6
 if(t<p.captainAt||boss||p.clearing||stage>=sectors.length||t-entered<8||gate()-along()<1100||foes.some(e=>e.captain!=null))return
 const k=sectors[stage][2]
 p.musters??=[0,0,0]
 const id=k*2+(p.musters[k]++%2),[name,range,,hint]=captains[id]
 const e=enemy(k),hp=Math.round((530+stage*345+Math.min(t,1200)*1.6)*(1+5*p.cycle))
 Object.assign(e,polar(p,-Math.PI/2+(rand()-.5)*1.65,650),{
  captain:id,hp,maxHp:hp,r:32,spin:id%2?1:-1,range,passTime:0,
  formation:0,timer:1.75,salvo:0,special:true
 })
 p.captainAt=t+44+rand()*14
 announce(name.toUpperCase()+'   ·   '+hint)
}
function commandVolley(e,a,aim,launch){
 const id=e.captain,n=e.salvo++,damage=12+stage
 e.timer=captains[id][2]
 const spread=(dir,count,gap,speed)=>{
  for(let j=0;j<count;j++)launch(dir+(j-(count-1)/2)*gap,speed,damage)
 }
 switch(id){
  case 0:
   for(const side of [-1,1])spread(a+side*.34,3,.16,235)
   e.spin*=-1;e.range=n%2?205:105
   break
  case 1:
   spread(n*.42,11,Math.PI*2/11,128)
   spread(n*.42+.28,11,Math.PI*2/11,178)
   break
  case 2:
   for(let i=0;i<4;i++)spread(a+i*Math.PI/2+n*.34,3,.15,212)
   break
  case 3:
   spread(a,5,.24,150);spread(aim,3,.14,287)
   e.spin*=-1
   break
  case 4:
   for(const v of [200,275,350])spread(a+(n%2?1:-1)*(v-275)*.002,2,.11,v)
   e.spin*=-1
   break
  case 5:
   for(let j=-4;j<=4;j++)launch(a+j*.18,242-Math.abs(j)*24,damage)
   spread(a,3,.28,135)
 }
}
// Count new ground, not throttle input. Retracing the same short loop cannot
// reset pursuit. Outbound and return legs each earn their own progress.
const pursuitNames=['Infernal Hunt','Machine Grid','Caliphate Pincer']
function pursuitTier(seconds){
 return seconds<45?0:Math.min(4,1+Math.floor((seconds-45)/25))
}
function pursuit(dt){
 if(stage>=sectors.length||boss||p.clearing){delete p.pursuit;return}
 const h=p.pursuit??={idle:0,elapsed:0,forward:stage*leg,out:0,back:0,
  tier:0,wings:0,volleys:0,marks:[],nextWing:0,nextStrike:0}
 const u=branchFraction(stage,p),onSpur=u>.06&&dist(p,branch(stage,u))<680
 const k=sectors[stage][2]
 h.elapsed+=dt;h.idle+=dt
 let moved=false
 if(onSpur||h.out>.1&&u<.06&&dist(p,branch(stage,0))<700){
  if(u>h.out+.05){h.out=u;moved=true}
  if(h.out-u>h.back+.05){h.back=h.out-u;moved=true}
 }else if(along()>h.forward+420&&inside){
  h.forward=along();moved=true
 }
 if(moved)h.idle=0
 // A full excursion buys up to two extra minutes before sector overtime.
 const seconds=Math.max(h.idle,h.elapsed-135-60*(h.out+h.back))
 h.warning=Math.ceil(45-seconds)
 const tier=pursuitTier(seconds)
 if(!tier){
  if(h.tier)announce('Pursuit broken   ·   Keep moving')
  h.tier=0;h.marks=[];return
 }
 if(tier!==h.tier){
  h.tier=tier;h.nextWing=0;h.nextStrike=0
  announce(pursuitNames[k].toUpperCase()+'   ·   Tier '+tier+'   ·   Evade marked strikes')
 }
 if(active('emp')){h.marks=[];return}
 if((h.nextWing-=dt)<=0){
  sendHunters(k,tier,h.wings++)
  h.nextWing=23-tier*3
 }
 if((h.nextStrike-=dt)<=0){
  siegeVolley(h,k,tier)
  h.nextStrike=15-tier*2.5
 }
 resolveMarks(h,dt,0)
}
function sendHunters(k,tier,n){
 const count=4+2*tier,axis=n*2.4
 for(let j=0;j<count&&foes.length<120;j++){
  const side=j%2?1:-1,row=Math.floor(j/2)
  // Demons converge in a wedge, drones form a ring, ships split into two wings.
  const a=axis+(k===0?side*(.07+row*.16):k===1?j*2*Math.PI/count:
   side*Math.PI/2+(row-(count/2-1)/2)*.17)
  const edge=Math.min(halfViewX/Math.abs(Math.cos(a)),halfViewY/Math.abs(Math.sin(a)))
  const e=enemy(k)
  Object.assign(e,polar(p,a,edge+38+(k===0?row*32:0)),{
   hunter:tier,special:k===0?j%3===0:j%2===0,formation:0,timer:.95+row*.14,
   hp:Math.round((110+stage*38+t*.38)*tier*(1+5*p.cycle)),r:e.r+4
  })
  flightPlan(e,j,side)
  if(k===0)e.ram=!e.special&&j%3===1
  if(k===1)e.spin=n%2?1:-1
 }
 wave++
}
function siegeVolley(h,k,tier){
 const a=h.volleys++*Math.PI/4
 const mark=(q,r,delay)=>{
  const duration=2.1-.16*tier+delay
  h.marks.push({x:q.x,y:q.y,r,left:duration,duration,damage:[0,34,62,94,138][tier]})
 }
 mark(p,80+tier*7,0)
 if(k===0){
  for(let j=0;j<tier+1;j++)mark(polar(p,a+2*Math.PI*j/(tier+1),195),64,.34)
 }else if(k===1){
  for(let j=0;j<4;j++)mark(polar(p,a+j*Math.PI/2,162),60,.24)
 }else{
  for(const side of [-1,1])for(let j=1;j<=tier;j++)mark(polar(p,a,side*j*135),56,j*.16)
 }
}
function sendWave(){
 const k=phase<3?phase:[0,1,2,0,2,1,0,1,2,0][mixedWave++%10]
 const special=p.cycle>0||t-entered>=10 && (!specialistSeen||wave%2===0)
 if(special && !specialistSeen){
  specialistSeen=true
  if(phase<3)announce(['SPITTER   ·   Forked wings fire twin bolts','REPEATER   ·   The ring drone fires in all directions','LANCER   ·   Watch the fast shot from the lead ship'][k])
 }
 const side=wave%3===0?0:(wave*3+2*Math.floor(wave/4))%4
 const vertical=side%2===0, sign=side<2?1:-1
 const count=[5+2*Math.floor(Math.min(t,480)/120),t<200?6:8,t<160?3:5][k]
 const width=k===1?count/2:count
 const lane=vertical?p.x+rand()*480-240:p.y+rand()*320-230
 for(let i=0;i<count;i++){
  const e=enemy(k),slot=i%width-(width-1)/2
  if(special && i===Math.floor(count/2)){
   e.special=true;e.r+=4;e.hp*=1.6
  }
  flightPlan(e,i,(i+wave)%2?1:-1)
  const across=slot*[32,46,58][k]
  const back=[(1-Math.cos(slot*.5))*-32,Math.floor(i/width)*44,Math.abs(slot)*46][k]
  e.x=vertical?lane+across:p.x-sign*(halfViewX+55+back)
  e.y=vertical?p.y-sign*(halfViewY+65+back):lane+across
  e.dx=vertical?0:sign;e.dy=vertical?sign:0
  e.formation=(vertical?1.65:2.7)+(k===0?0:.85)
  e.timer=e.formation-.87+(k===1?i%width*.11:0)
  if(!k&&!e.special)e.timer+=1.2+i*.24
 }
 wave++
 spawn=count*(.285/pressure()+.038)*(boss?2.5:1)
 if(phase===2)spawn*=1.35
}
// Guards and guided ordnance share the stable enemy IDs used in voyage saves.
function enemyId(e){
 if(!e.guardId)e.guardId=p.guardSerial=(p.guardSerial||0)+1
 return e.guardId
}
function steerRocket(s,dt){
 let lock=s.targetId&&foes.find(e=>e.guardId===s.targetId&&e.hp>0)
 if(!lock){
  // Launch fans prefer their initial heading. A lost lock can turn through 360°.
  let best=Infinity
  for(const e of foes){
   if(e.hp<=0)continue
   const penalty=!s.targetId&&Math.cos(angle(s,e)-s.bearing)<=.35?3000:0
   const score=dist(s,e)+penalty
   if(score<best){best=score;lock=e}
  }
  if(!lock)return
  s.targetId=enemyId(lock)
 }
 const da=angle(s,lock)-s.a
 // Tighten the turn at short range so fast rockets cannot orbit their new prey.
 const turn=Math.max(10,2.2*s.v/Math.max(12,dist(s,lock)))*dt
 s.a+=clamp(Math.atan2(Math.sin(da),Math.cos(da)),-turn,turn)
}
function shoot(from,a,v,dmg,color,life,extra={}){
 const shot={x:from.x,y:from.y,a,v,dmg,color,life,...extra}
 if(!shot.bad){
  shot.ascended??=synthesized[shot.seek?2:shot.shard?4:0]
  if(shot.seek)shot.trail=[]
  if(shot.pierce&&shot.glass==null)effect(from,shot.ascended?31:19,gold,.14,{flash:true,ascended:shot.ascended})
 }
 shots.push(shot)
}
function effect(q,r,color,life=.3,extra={}){fx.push({x:q.x,y:q.y,r,color,life,max:life,...extra})}
function hit(d){
 if(p.ifr>0)return
 d*=(1-p.armor/100)*(1+.75*p.cycle)
 p.hp-=Math.max(0,d-p.shield);p.shield=Math.max(0,p.shield-d);p.ifr=.48
 effect(p,35,red)
}
function shieldPost(i){
 return {...polar(p,p.bank-Math.PI/2+(i-1)*.48,74),bank:p.bank}
}
function guard(i){
 if(p.ascension===WALL)return wallPost(i)
 const a=p.orbit+Math.PI*2*i/ranks[3]
 return {...polar(p,a,76),bank:a+Math.PI}
}
function visibleToGuard(e){
 const y=(e.y-p.y)*zoom+270
 return e.hp>0&&Math.abs(e.x-p.x)<halfViewX&&y>44&&y<505
}
function flyGuards(dt){
 if(!ranks[3])return
 if(p.ascension===MICHAEL)return flyOrder(dt)
 const wing=p.guards??=[],speed=590*attackRate()
 const host=p.ascension===HOST,wall=p.ascension===WALL
 if(host&&p.charge>=8){
  p.charge=0
  p.divine.rally=t+1.4
  for(const g of wing)if(g)g.rallied=false
 }
 const rally=host&&p.divine.rally>t
 for(let i=0;i<ranks[3];i++){
  const g=wing[i]??={...guard(i),state:'ready',readyAt:0}
  const surge=rally&&!g.rallied
  if(g.state==='ready'&&t>=g.readyAt&&(surge||t>=(p.nextLaunch||0))&&(!wall||t>=p.divine.ram)){
   let best=null,distance=Infinity
   for(const e of foes){
    if(!visibleToGuard(e))continue
    const assigned=e.guardId&&wing.some(other=>other.targetId===e.guardId)
    if(assigned&&e!==boss&&!surge)continue
    const score=dist(g,e)+(assigned?3000:0)-(wall&&e===boss?2000:0)
    if(score<distance){best=e;distance=score}
   }
   if(best){
    g.targetId=enemyId(best);g.state='out'
    if(host){
     g.rallied=surge
     guidedFan(g,angle(g,best),surge?5:3,.22,26,HOST)
     ascendedSound(g.x-p.x)
    }
    if(wall)p.divine.ram=t+1.25/attackRate()
    p.nextLaunch=t+.06/attackRate()
   }
  }
  const victim=g.state==='out'&&foes.find(e=>e.guardId===g.targetId)
  if(g.state==='out'&&(!victim||!visibleToGuard(victim))){
   g.state='return';delete g.targetId
  }
  const dest=g.state==='ready'?guard(i):g.state==='return'?p:victim
  const d=dist(g,dest),a=angle(g,dest),step=speed*dt
  Object.assign(g,polar(g,a,Math.min(d,step)))
  g.bank=g.state==='ready'&&d<=step?dest.bank:a+Math.PI/2
  if(g.state==='out'&&d<=step+victim.r+6){
   victim.hp-=weaponDamage(wall?360:host?68:44)
   effect(g,24,gold,.22,{flash:true,ascended:synthesized[3]})
   if(!fused(3))globalThis.PilgrimMusic?.fire(3,synthesized[3],g.x-p.x)
   g.state='return';g.ward=synthesized[3];delete g.targetId
  }else if(g.state==='return'&&d<=step+12){
   g.ward=false;g.state='ready';g.readyAt=t+.22/attackRate()
  }
 }
 if(wall)wallVolley(dt)
}
// Relics and their combat-clock deadlines travel with the voyage save.
const relics={
 hull:  ['Hull Repair',     '#ff9184',20,'00100/00100/11111/00100/00100'],
 shield:['Shield Recharge',  '#75cbff',20,'11111/10101/10101/01110/00100'],
 haste: ['Flight Speed +75%',      '#71f5cd',15,'10010/01001/01001/01001/10010'],
 might: ['Damage ×2',       '#ffa747',15,'00011/00111/10110/01000/10100'],
 volley:['Fire Rate ×2',    '#ffe272',15,'01010/11111/01010/01010/01010'],
 emp:   ['EMP',             '#a4faff',11,'00101/01010/11111/01010/10100'],
 vacuum:['Grand Recall',    '#ea94ff', 4,'11011/11011/11011/10001/01110']
}
const upgradeCard=['Free Upgrade',gold]
function pickupInfo(kind){return kind==='upgrade'?upgradeCard:relics[kind]}
const empRange=1300
function nextRelic(){return t+70+40*rand()}
function chooseRelic(roll=100*rand()){
 for(const [key,data] of Object.entries(relics))if((roll-=data[2])<0)return key
 return 'vacuum'
}
// Independent of the regular drop clock. Keep the two labels on opposite sides.
function dropCaptainLoot(e,roll=rand()){
 const kind=chooseRelic()
 p.loot.push({x:e.x,y:e.y,kind,captainDrop:true})
 if(roll<.10)p.loot.push({x:e.x,y:e.y+72,kind:'upgrade',captainDrop:true})
 effect(e,110,gold,.55,{blast:true})
}
function dropRelic(e){
 if(t<p.dropAt||e===boss||e.rivalKill)return
 const kind=chooseRelic()
 p.loot.push({x:e.x,y:e.y,kind})
 p.dropAt=nextRelic()
 effect(e,60,relics[kind][1],.6)
}
function active(kind){return p.buffs[kind]>t}
function attackRate(){return (1+p.speed/100)*(active('volley')?2:1)}
function collectXP(n){
 xp+=n
 if(synthesized[2])p.charge=Math.min(8,p.charge+n)
}
function takeRelic(kind){
 if(kind==='upgrade')p.freeUpgrades=(p.freeUpgrades||0)+1
 else if(kind==='hull')p.hp=Math.min(p.maxHull,p.hp+Math.ceil(p.maxHull*.5))
 else if(kind==='shield')p.shield=p.maxShield
 else if(kind!=='vacuum'){
  p.buffs[kind]=t+10
  if(kind==='emp'){
   for(const e of foes)if(dist(e,p)<=empRange)e.frozenUntil=t+10
   effect(p,empRange,blue,.85,{pulse:true})
  }
 }
 effect(p,95,pickupInfo(kind)[1],.48)
}
function beginRecall(source){
 const items=[...gems,...p.loot.filter(g=>g!==source)]
 p.recall=(p.recall||[]).concat(items.map((g,i)=>({
  x:g.x,y:g.y,kind:g.kind,start:t,
  duration:.54+.82*Math.min(1,dist(p,g)/1100)+.34*((i*.618)%1),
  bend:.74+.56*Math.sin(i*2.4)
 })))
 p.pickup='Grand Recall  ·  '+gems.length+' XP  ·  '+countText(items.length-gems.length,'other relic')
 p.pickupUntil=t+2.6
 gems=[];p.loot=[]
 takeRelic('vacuum')
}
// Keep the start fixed in space and the end on the moving flagship.
// Distant loot crosses the offscreen part quickly, then curls into the hull.
function recallPoint(g,time){
 const u=clamp((time-g.start)/g.duration,0,1)
 const d=dist(g,p),remaining=(1-u*u)/(1+Math.max(0,d/720-1)*Math.min(1,3*u))
 return polar(p,angle(p,g)+g.bend*u*u,d*remaining)
}
function advanceRecall(finish=false){
 if(!p.recall)return
 p.recall=p.recall.filter(g=>{
  if(!finish&&t-g.start<g.duration)return true
  if(g.kind)takeRelic(g.kind)
  else collectXP(1)
  return false
 })
 if(!p.recall.length){
  delete p.recall
  effect(p,85,relics.vacuum[1],.35,{flash:true,ascended:true})
 }
}
function paintRecall(){
 if(!p.recall)return
 const violet=relics.vacuum[1]
 for(let i=0;i<3;i++){
  const a=i*Math.PI*2/3+t*5
  for(let j=1;j<=10;j++){
   line(polar(p,a-j*.13,52+j*3),polar(p,a-(j-1)*.13,49+j*3),violet+'ab',4-j*.32)
  }
  flare(polar(p,a,52),9,ivory)
 }
 for(const g of p.recall){
  const q=recallPoint(g,t)
  if(Math.abs(q.x-p.x)>halfViewX+90||Math.abs(q.y-p.y)>halfViewY+90)continue
  const color=g.kind?pickupInfo(g.kind)[1]:green
  let head=q
  for(let j=1;j<=4;j++){
   const tail=recallPoint(g,t-.024*j)
   line(head,tail,color+['be','85','50','28'][j-1],(g.kind?3:1)+(5-j))
   head=tail
  }
  if(g.kind)paintRelic({...q,kind:g.kind},true)
  else paintGem(q)
 }
}
function collectRelics(){
 if(!p.loot.length)return
 const source=p.loot.find(g=>g.kind==='vacuum'&&dist(p,g)<40)
 if(source){beginRecall(source);return}
 p.loot=p.loot.filter(g=>{
  if(dist(p,g)>=40)return true
  takeRelic(g.kind)
  p.pickup=g.kind==='upgrade'?'Captain’s Reward  ·  Free Upgrade':relics[g.kind][0]+'  ·  '+(g.kind==='hull'?'Restore up to 50% of maximum hull':g.kind==='shield'?'Shields fully restored':g.kind==='emp'?'Nearby enemies frozen for 10 s':'10 s')
  p.pickupUntil=t+2.4
  return false
 })
}
// Bake the entire crystal, including its outline, once at canvas resolution.
// Snap only the rendered center. Attraction and Recall keep subpixel positions.
const xpCrystal=(()=>{
 const tile=document.createElement('canvas')
 tile.width=9;tile.height=13
 const ink=tile.getContext('2d')
 const palette={'#':'#001e23',w:'#d7ffed',l:'#83ffbe',g:green,m:'#00bf78',d:'#007757'}
 const rows=[
  '....#....',
  '...#g#...',
  '...#l#...',
  '..#wlm#..',
  '..#lmm#..',
  '.#wlmmm#.',
  '#ggggggg#',
  '.#lmmmd#.',
  '..#lmd#..',
  '..#mmd#..',
  '...#d#...',
  '...#m#...',
  '....#....'
 ]
 rows.forEach((row,y)=>[...row].forEach((pixel,x)=>{
  if(pixel==='.')return
  ink.fillStyle=palette[pixel];ink.fillRect(x,y,1,1)
 }))
 return tile
})()
function paintGem(g){
 if(!sparseEffects&&dist(g,p)<Math.min(160,p.radius))halo(g,23,green,.22)
 const x=Math.round((g.x-p.x)*zoom),y=Math.round((g.y-p.y)*zoom)
 c.drawImage(xpCrystal,p.x+(x-4)/zoom,p.y+(y-6)/zoom,9/zoom,13/zoom)
}
function paintRelic(g,inFlight=false){
 const [name,color,,icon]=pickupInfo(g.kind)
 halo(g,82+Math.sin(t*4)*8,color,.36)
 if(g.kind==='upgrade'){
  ring(g,30+3*Math.sin(5*t),'#ffda8738',true)
  box(g.x-17,g.y-23,34,46,'#4a201f')
  box(g.x-15,g.y-21,30,42,gold)
  box(g.x-12,g.y-18,24,36,'#912636')
  label('✦',g.x,g.y+8,24,ivory)
  if(!inFlight){
   box(g.x-80,g.y+32,160,26,'#05091de6')
   label(name,g.x,g.y+52,20,color)
  }
  return
 }
 const r=27+2*Math.sin(4*t)
 ring(g,r+5,color+'38',true)
 ring(g,r,'#100f21',true);ring(g,r,color);ring(g,r-5,gold)
 for(const [y,row] of icon.split('/').entries())for(let x=0;x<5;x++){
  if(row[x]==='1')box(g.x+5*x-12,g.y+5*y-12,5,5,color)
 }
 if(inFlight)return
 const width=12*name.length+20
 box(g.x-width/2,g.y-63,width,25,'#05091de6')
 label(name,g.x,g.y-44,20,color)
}
function relicHUD(){
 let y=boss&&270+(boss.y-p.y)*zoom<147?174:103
 for(const key of ['haste','might','volley','emp']){
  if(!active(key))continue
  const [name,color]=relics[key],left=p.buffs[key]-t
  box(768,y,180,24,'#030a19e8')
  label(name,778,y+16,13,color,'left')
  label(Math.ceil(left)+' s',939,y+16,13,ivory,'right')
  box(768,y+22,18*left,2,color)
  y+=27
 }
 if(p.pickupUntil>t){
  box(270,466,420,27,'#05091de6')
  label(p.pickup,480,484,14,ivory)
 }
}
// A ten-second blessing applies on impact, including fire already on the field.
function baseDamage(base){return base*(1+p.power/100)}
function empowered(damage){return active('might')?2*damage:damage}
function weaponDamage(base){return empowered(baseDamage(base))}
function covers(i,dir){
 const cosine=Math.cos(dir-(p.bank-Math.PI/2))
 return [Math.abs(cosine)<=Math.sin(35*Math.PI/180),cosine>=Math.cos(25*Math.PI/180),
  Math.abs(cosine)<=Math.SQRT1_2,true,true,cosine<=-Math.cos(65*Math.PI/180),
  cosine>=.5,cosine>=Math.cos(Math.PI/18),cosine>=Math.cos(wardHalfArc)-1e-10,Math.abs(cosine)<=Math.SQRT1_2][i]
}
const lanceArc=14*Math.PI/180
function startLance(a,rank){
 const offset=Math.atan2(Math.sin(a-p.bank+Math.PI/2),Math.cos(a-p.bank+Math.PI/2))
 let sign=p.lanceSide===1?-1:1
 if(Math.abs(offset+sign*lanceArc)>25*Math.PI/180)sign=-sign
 p.lanceSide=sign
 if(fused(1))p.divine.sweeps++
 p.beamId=(p.beamId||0)+1
 const f={x:p.x,y:p.y,beam:a,from:a,turn:sign*lanceArc,id:p.beamId,rank,
  life:.34,max:.34,r:weaponRange(1)-37,ascended:synthesized[1],
  divine:fused(1)?p.ascension:null,cross:p.ascension===HAND&&p.divine.sweeps%3===0}
 fx.push(f)
 sweepLance(f,0)
}
function sweepLance(f,u){
 const lanceRange=f.r+37
 const end=f.from+f.turn*u,prev=f.beam
 // Sample the swept arc finely enough to catch small ships at maximum range.
 const steps=Math.max(1,Math.ceil(Math.abs(end-prev)/.012))
 for(let j=1;j<=steps;j++){
  f.beam=prev+(end-prev)*j/steps
  let closest=lanceRange
  function trace(origin,a,reach,damage,primary){
   for(const e of foes){
    if(e.hp<=0||e.lanceHit===f.id||e.previousLanceHit===f.id)continue
    const b=angle(origin,e)-a,d=dist(origin,e)
    if(d>reach||Math.cos(b)<=0||Math.abs(Math.sin(b)*d)>=e.r+9)continue
    if(primary)closest=Math.min(closest,d)
    // At double fire rate with a relic active, two sweeps can overlap.
    e.previousLanceHit=e.lanceHit;e.lanceHit=f.id
    const power=p.ascension===SERAPH&&p.divine.chargeUntil>t?1.65:1
    e.hp-=weaponDamage(damage*ascendedAttack(1)*power)
    if(f.cross)sunCross(e)
   }
  }
  trace(p,f.beam,lanceRange,85+50*f.rank,true)
  if(f.ascended&&!f.fork&&closest<lanceRange)f.fork=closest
  if(f.fork)for(const side of [-1,1])trace(polar(p,f.beam,f.fork),f.beam+side*.43,lanceRange-f.fork,40*f.rank,false)
 }
 Object.assign(f,polar(p,f.beam,37))
}
function bellStrike(e,rank){
 e.hp-=weaponDamage(ascendedAttack(4)*Math.round(16+30*(rank-1)/(maxWeaponRank-1)))
 if(e.type===3||e.hp<=0)return
 e.stun=.57+.04*rank
 e.pushAngle=angle(p,e)
 e.impulse=160+14*rank
 e.vx=e.vy=0
}
function recoil(e,dt){
 const duration=Math.min(e.stun,dt)
 const decay=Math.exp(-8*duration)
 Object.assign(e,polar(e,e.pushAngle,e.impulse*(1-decay)/8))
 e.impulse*=decay
 e.stun-=duration
}
function fire(dt){
 if(p.ascension>=THUNDERBOLT)fireMiracle(dt)
 for(let j=0;j<3;j++)p.screen[j]-=dt
 for(const f of fx)if(f.turn!==undefined)sweepLance(f,Math.min(1,1-(f.life-dt)/f.max))
 ranks.forEach((r,i)=>{
  if(!r||i===3||p.ascension>=THUNDERBOLT&&fused(i))return
  if(i>=ELMO){fireArmament(i,r,dt);return}
  const divine=fused(i)?p.ascension:null,mult=ascendedAttack(i)
  const bonus=i===2&&divine!==HOST&&synthesized[2]&&p.charge>=8
  cool[i]=cool[i]>0?cool[i]-dt*attackRate():0
  if(!bonus&&cool[i]>0)return
  const progress=(r-1)/(maxWeaponRank-1)
  const radius=areaRadius((125+100*progress)*(divine===SERAPH?1.44:1))
  const reach=i===4?radius:weaponRange(i)
  const candidates=foes.filter(e=>e.hp>0&&dist(e,p)<=reach&&covers(i,angle(p,e)))
  const toll=i===4&&((divine===LAKE&&fx.some(f=>f.burn))||(divine===SERAPH&&foes.some(e=>dist(e,p)<weaponRange(1))))
  if(!toll&&!candidates.length&&!(i===4&&shots.some(s=>s.bad&&dist(s,p)<radius*.7)))return
  candidates.sort((a,b)=>dist(a,p)-dist(b,p))
  const near=candidates[0],a=near?angle(p,near):0
  if(divine!=null)ascendedSound()
  else if(i!==5)globalThis.PilgrimMusic?.fire(i,synthesized[i])
  if(bonus)p.charge=0
  else cool[i]+=[.185-.095*progress,1.345-.60*progress,1.55,0,3.84-1.3*progress,1.2][i]
  if(i===0){
   const shell=(dir,damage)=>{
    const muzzle=polar(p,dir,22)
    shoot(muzzle,dir,820,baseDamage(damage*mult),gold,(reach-22)/820,{pierce:new Set(),divine})
   }
   for(const side of [0,Math.PI]){
    const dir=p.bank+side
    const targetShip=candidates.find(e=>Math.cos(angle(p,e)-dir)>0)
    if(targetShip)shell(angle(p,targetShip),17+5*r)
   }
   if(synthesized[i]&&++p.salvos%3===0)for(const side of [0,Math.PI]){
    const dir=p.bank+side,targetShip=candidates.find(e=>Math.cos(angle(p,e)-dir)>0)
    const aim=targetShip?angle(p,targetShip)-dir:0
    const center=dir+clamp(Math.atan2(Math.sin(aim),Math.cos(aim)),-.43,.43)
    for(const spread of [-.18,0,.18])shell(center+spread,50)
   }
  }
  if(i===1)startLance(a,r)
  if(i===2)for(let n=0;n<=r;n++){
   const q=candidates[n%candidates.length],dir=angle(p,q)
   shoot(p,dir+(n-r/2)*.12,bonus?620:430,baseDamage((30+r*2)*mult),'#ff9544',2.2*(1+p.reach/100),{seek:true,bearing:dir,targetId:enemyId(q),divine,split:divine===DELUGE?.24:null})
  }
  if(i===4){
   effect(p,radius,gold,.65,{bell:true,ascended:synthesized[4]})
   const caught=shots.filter(s=>s.bad&&dist(p,s)<=radius)
   shots=shots.filter(s=>!s.bad||dist(p,s)>radius)
   if(synthesized[i])for(const s of caught.slice(0,16))shoot(s,s.a+Math.PI,460,baseDamage(24),gold,1.6*(1+p.reach/100),{shard:true})
   for(const e of candidates)bellStrike(e,r)
   if(divine===SERAPH)unfoldWings(caught.length)
   if(divine===LAKE)purge()
  }
  if(i===5){
   const flight=dist(p,near)/540
   const stern=p.bank+Math.PI/2,offset=a-stern
   const center=clamp(Math.atan2(Math.sin(offset),Math.cos(offset)),-.65,.65)
   const fan=synthesized[5]?[stern+center,stern+center-.48,stern+center+.48]:[a]
   fan.forEach((dir,n)=>shots.push({x:p.x,y:p.y,a:dir,v:540,canister:true,life:flight+fuseTime,
    divine,burn:baseDamage((66+25*r)*mult)*(n?.55:1),ascended:synthesized[5]}))
  }
 })
}
function chooseTarget(e){
 // The fortress guards the corridor. Mobile units attack the closest threat.
 if(phase<3||e.type===3||(e.captain!=null&&dist(e,p)>480))return p
 let best=p,range=dist(e,p)
 for(const other of foes){
  if(other.faction===e.faction||other.hp<=0)continue
  const d=dist(e,other)
  if(d<range){best=other;range=d}
 }
 return best
}
function rivalHit(e,damage){
 if(e.hp<=0)return
 e.hp-=damage
 if(e.hp<=0)e.rivalKill=true
}
// Apply a bounded acceleration toward the requested velocity. Account for
// reaching that velocity partway through a frame, including a full stop.
function helm(dt){
 const held=(a,b)=>+(keys.has(a)||keys.has(b))
 let x=held('d','arrowright')-held('a','arrowleft'),y=held('s','arrowdown')-held('w','arrowup')
 const aim=stickVector||target
 if(aim){x=aim.x;y=aim.y}
 const length=Math.hypot(x,y)
 const brake=keys.has(' ')||flightKeys.has('brake')
 const steering=!brake&&length>(aim?6:0)
 const top=(215+(p.thrust||0))*(active('haste')?1.75:1)
 const turn=Number(keys.has('e')||flightKeys.has('right'))-Number(keys.has('q')||flightKeys.has('left'))
 if(turn){
  p.bank+=turn*dt*3.25
  if(steering){x=Math.sin(p.bank)*length;y=-Math.cos(p.bank)*length}
 }else if(steering){
  const diff=Math.atan2(x,-y)-p.bank
  p.bank+=Math.atan2(Math.sin(diff),Math.cos(diff))*(1-Math.exp(-5.5*dt))
 }
 const speed=steering?top*(aim?Math.min(1,(length-6)/60):1):0
 const dx=x*speed/(length||1)-p.vx,dy=y*speed/(length||1)-p.vy
 const accel=top/(brake?.14:steering?.42:.78)
 const duration=Math.hypot(dx,dy)/accel
 const fraction=duration?Math.min(1,dt/duration):1
 const span=dt-Math.min(dt,duration)*.5
 const nextX=p.x+p.vx*dt+dx*fraction*span
 const nextY=p.y+p.vy*dt+dy*fraction*span
 p.x=nextX;p.y=nextY
 p.vx+=dx*fraction;p.vy+=dy*fraction
 const f=frameFor(),d=along(),side=across(p)
 const lower=f.sector.bearing==null?-300:stage*leg-550
 const edge=f.sector.bearing==null?7780:9300
 const forward=clamp(d,lower,stage<sectors.length?gate()-46:finish+120)
 const lateral=clamp(side,-edge,edge)
 if(d!==forward||side!==lateral){
  Object.assign(p,world(forward,lateral))
  const v=d===forward?p.vx*f.sin-p.vy*f.cos:0
  const w=side===lateral?p.vx*f.cos+p.vy*f.sin:0
  p.vx=v*f.sin+w*f.cos;p.vy=-v*f.cos+w*f.sin
 }
 return {x:p.vx,y:p.vy}
}
const rocketRadius=ascended=>ascended?62:46
function rocketBlast(q,primary,ascended,damage){
 const r=areaRadius(rocketRadius(ascended))
 for(const e of foes){
  if(e!==primary&&e.hp>0&&dist(q,e)<r+e.r)e.hp-=damage*.4
 }
 effect(q,r,ascended?violet:amber,.28,{blast:true,ascended})
}
function tick(dt){
 t+=dt;p.ifr-=dt
 if(p.gatefall&&t-p.gatefall.at>=fallTime)delete p.gatefall
 p.orbit+=dt*2.15*(1+p.speed/100)
 if(p.hp>0)p.hp=Math.min(p.maxHull,p.hp+dt*p.hullRegen)
 p.shield=Math.min(p.maxShield,p.shield+dt*(p.shieldRegen+(p.ifr<-4?1.6:0)))
 const velocity=helm(dt)
 navigation(dt)
 if(state!=='play')return
 if(p.order===1)flyFleet(dt)
 if(!boss)musterCaptain()
 advanceRecall()
 collectRelics()
 const keepRange=Math.max(1250,ranks[1]?weaponRange(1)+50:0,ranks[BOW]?weaponRange(BOW)+50:0)
 if(!p.clearing&&(!boss||boss.hp>0))foes=foes.filter(e=>e===boss||e.captain!=null||e.frozenUntil>t||dist(e,p)<keepRange)
 if(t>=6&&t-dt<6)announce(briefings[0])
 pursuit(dt)
 if(p.ascension>=THUNDERBOLT)advanceMiracles(dt)
 if(ranks[IRONS]&&!fused(IRONS))haulLines(dt)
 fire(dt)
 flyGuards(dt)
 for(const e of foes){
  if(e.hp<=0)continue
  const victim=chooseTarget(e),a=angle(e,victim),d=dist(victim,e),k=e.type
  const frozen=e.frozenUntil>t
  if(!frozen)e.a=a
  if(k!==3&&!e.spin)flightPlan(e,foes.indexOf(e),foes.indexOf(e)%2?1:-1)
  const stunned=frozen||e.stun>0
  if(frozen){
   if(k===3)e.frozenTime=(e.frozenTime||0)+dt
  }else if(stunned)recoil(e,dt)
  else if(k===3){
   const movementTime=t-(e.frozenTime||0)
   Object.assign(e,world(gate()-155-60*Math.sin(movementTime*1.5),295*Math.sin(movementTime*.85)))
   bombard(e,dt,velocity)
  }
  else if((e.hook?.damage||e.reeledUntil>t)&&e.captain==null){
   e.formation=0;e.vx=e.vy=0
  }
  else if((e.formation-=dt)>0&&d>e.range+40&&d<1180){
   const travel=dt*([185,152,142][k]+t*.04)
   e.x+=travel*e.dx;e.y+=travel*e.dy
   e.a=Math.atan2(e.dy,e.dx)
  }else{
   e.formation=0
   flyBy(e,victim,velocity,dt)
  }
  if(!stunned&&!e.ram&&e.exitAngle===undefined&&(e.timer-=dt*(1+Math.min(1.5,.45*p.cycle)+.18*(e.hunter||0)))<=0&&(k===3||d<600)){
   e.timer=e.special?[2.4,3.6,2.6][k]:[3.3,2.7,3.4,.95][k]
   const aim=k===1&&victim===p?angle(e,{x:p.x+velocity.x*.85,y:p.y+velocity.y*.85}):a
   const launch=(dir,v,damage)=>shoot(e,dir,v*(1+Math.min(.75,.22*p.cycle)),damage*(1+.3*(e.hunter||0)),red,5,{bad:true,faction:e.faction,curl:k===0&&e.special?(dir<a?-.16:.16):0,ordnance:k===3?2:e.special?1:0})
   hostileSound(k===3?globalThis.PilgrimFX?.bosses[gateStyle()]:e.special?['spit','repeater','lancer'][k]:['bolt','drone','cruiser'][k],e)
   if(k===3)barrage(e,a,launch)
   else if(e.captain!=null)commandVolley(e,a,aim,launch)
   else if(e.special){
    if(k===0){launch(a-.12,165,10);launch(a+.12,165,10)}
    if(k===1)for(let n=0;n<10;n++)launch(a+n*Math.PI/5,130,9)
    if(k===2)launch(a,325,19)
   }else if(k===0)launch(a,218,10)
   else{
    for(let n=-(k-1);n<=k-1;n++)launch(aim+n*.19,185,11)
   }
  }
  if(!stunned&&e.ram&&victim!==p&&dist(e,victim)<e.r+victim.r){
   hostileSound('ram',e)
   rivalHit(victim,28+t*.08);rivalHit(e,e.hp);continue
  }
  if(!stunned&&dist(p,e)<e.r+16){hit(k===3?34:19);if(e.ram){hostileSound('ram',e);e.hp=0}}
  if(e.burningUntil>t)e.hp-=weaponDamage(150)*dt
  if(synthesized[5]&&fx.some(f=>f.wake&&dist(e,f)<e.r+f.r))e.hp-=weaponDamage(145)*dt
  for(const f of fx)if(f.burn&&dist(e,f)<e.r+f.r)e.hp-=empowered(f.burn)*dt
 }
 for(const s of shots){
  const step=Math.min(s.life,dt)
  s.life-=dt
  if(s.canister){
   const flight=Math.min(dt,Math.max(0,s.life+dt-fuseTime))
   Object.assign(s,polar(s,s.a,s.v*flight))
   if(s.life<=0){
    if(s.divine===DELUGE)guidedFan(s,s.a,6,Math.PI/3,102,DELUGE)
    if(s.divine==null)globalThis.PilgrimMusic?.fire(5,s.ascended,s.x-p.x)
    effect(s,areaRadius(98),'#ff6126',2.8,{burn:s.burn,ascended:s.ascended})
    effect(s,areaRadius(85),amber,.32,{flash:true,ascended:s.ascended})
   }
   continue
  }
  if(s.split!=null&&(s.split-=dt)<=0){
   guidedFan(s,s.a,3,.33,48,DELUGE)
   s.life=0;continue
  }
  if(s.trail&&(!s.trail.length||dist(s,s.trail.at(-1))>=5)){
   s.trail.push({x:s.x,y:s.y})
   if(s.trail.length>(s.ascended?16:9))s.trail.shift()
  }
  if(s.seek)steerRocket(s,step)
  // Cinders curl apart, machine bursts ramp up, and lances fly straight.
  if(s.bad&&s.ordnance===1&&s.life>4){
   if(s.faction===0)s.a+=(s.curl||0)*step
   if(s.faction===1)s.v+=55*step
  }
  const startX=s.x,startY=s.y
  Object.assign(s,polar(s,s.a,s.v*step))
  if(s.bad){
   if(fused(MARTYR)?catchMiracle(s):absorbRound(s)){s.life=0;continue}
   if(synthesized[3]&&p.ascension!==MICHAEL){
    const escort=p.guards?.find(g=>g.ward&&dist(s,g)<17)
    if(escort){escort.ward=false;effect(s,22,blue);s.life=0;continue}
    const shield=p.screen.findIndex((v,i)=>v<=0&&dist(s,shieldPost(i))<17)
    if(shield>=0){globalThis.PilgrimMusic?.fire(3,true,s.x-p.x);p.screen[shield]=2;effect(s,22,blue);s.life=0;continue}
   }
   if(interceptShot(s)){s.life=0;continue}
   if(dist(s,p)<18){hit(s.dmg);s.life=0}
   else if(phase===3)for(const e of foes){
    if(e.faction===s.faction||e.hp<=0||Math.abs(e.x-s.x)>e.r+5)continue
    if(dist(s,e)<e.r+5){
     rivalHit(e,s.dmg);effect(s,10,red,.14);s.life=0;break
    }
   }
  }
  else for(const e of foes){
   if(s.pierce?.has(e)||(s.seek&&e.hp<=0))continue
   // Test the whole path so fast rounds cannot skip small targets.
   const dx=s.x-startX,dy=s.y-startY
   const u=clamp(((e.x-startX)*dx+(e.y-startY)*dy)/(dx*dx+dy*dy||1),0,1)
   if(Math.hypot(e.x-startX-u*dx,e.y-startY-u*dy)>=e.r+5)continue
   const damage=empowered(s.dmg)*(s.arrow&&s.ascended&&(e.type===3||e.captain!=null)?3:1)
   // Harpoons carry the impact damage to the end of the reel.
   if(s.divine!==HARPOON)e.hp-=damage
   if(s.divine===THUNDERBOLT||s.divine===HARPOON)miracleImpact(s,e)
   if(s.seek){
    const impact={x:startX+u*dx,y:startY+u*dy}
    if(s.divine===SEVEN)miracleImpact(s,e,impact)
    rocketBlast(impact,e,s.ascended,damage)
    if(s.divine===DELUGE){
     rainFire(impact)
     if(s.split!=null)guidedFan(impact,s.a,3,.52,48,DELUGE)
    }
   }
   else if(s.divine!==HARPOON)effect(s,s.ascended?36:20,s.color,.23,{flash:true,ascended:s.ascended})
   if(s.pierce)s.pierce.add(e)
   else{s.life=0;break}
  }
 }
 if(synthesized[IRONS]&&!fused(IRONS))shareChainDamage()
 shots=shots.filter(s=>s.life>0)
 fx=fx.filter(f=>(f.life-=dt)>0)
 foes=foes.filter(e=>{
  if(e.hp>0)return true
  if(!e.rivalKill)kills++
  if(e!==boss)effect(e,e.r*2,colors[e.type],.36,{debris:e.captain!=null?26:8})
  if(e.captain!=null){
   for(let j=0;j<9;j++)gems.push({...polar(e,j*Math.PI/4,j===8?0:34),captainDrop:true})
   dropCaptainLoot(e)
  }else{
   gems.push({x:e.x,y:e.y})
   if(!boss||boss.hp>0)dropRelic(e)
  }
  return false
 })
 gems=gems.filter(g=>{
  const dx=p.x-g.x,dy=p.y-g.y,d2=dx*dx+dy*dy
  if(d2<22*22){collectXP(1);return false}
  if(d2<p.radius*p.radius)Object.assign(g,polar(g,angle(g,p),(active('haste')?580:340)*dt))
  return true
 })
 if(p.hp<=0&&p.reserve){
  p.reserve=false;p.hp=30;p.ifr=3;announce('ROYAL RESERVE   ·   Emergency repairs complete')
 }
 if(p.hp<=0)return loseFlagship()
 // Resolve kills before a scheduled wave so none can spawn on the killing frame.
 if(boss&&boss.hp<=0)defeatBoss()
 if(p.clearing){
  if(!foes.length)breach()
 }else if(stage<sectors.length&&(spawn-=dt)<=0&&foes.length<120)sendWave()
 if(stage===sectors.length&&dist(p,world(finish))<95)return end(true)
 if(p.gatefall)return // Keep the battlefield visible before opening a card draft.
 if(!p.recall&&p.freeUpgrades>0){
  p.freeUpgrades--
  upgrade('bonus')
 }else if(!p.recall&&xp>=needed())upgrade()
}
// Low-resolution hulls and heraldry
function box(x,y,w,h,color){c.fillStyle=color;c.fillRect(Math.round(x),Math.round(y),w,h)}
function line(a,b,color,w=1){
 c.strokeStyle=color;c.lineWidth=w;c.beginPath();c.moveTo(a.x,a.y);c.lineTo(b.x,b.y);c.stroke()
}
function ring(q,r,color,fill=false){
 c.beginPath();c.arc(q.x,q.y,r,0,Math.PI*2)
 if(fill){c.fillStyle=color;c.fill()}else{c.strokeStyle=color;c.lineWidth=2;c.stroke()}
}
function label(str,x,y,size=14,color=gold,align='center'){
 c.fillStyle=color;c.font='bold '+size+'px Georgia';c.textAlign=align;c.fillText(str,x,y)
}
const palette={a:'#273858',b:'#77849f',c:'#e4dfbb',d:gold,r:'#ad2032',e:blue}
const hull=[
 '      d','     cdc','     cac','    dcbcd','  d caaac d','  cdbdddbdc','  cacaaacac',' dcbcrrrcbcd',' bdbcrrrcbdb',
 ' caccrrrccac','dcabdddddbacd','bcacbaaabcacb','acdbccbccbdca',' bdbbaaabbbdb',' caacd dcaac',' eee bbb eee','  e  eee  e','      e'
]
function paintExhaust(){
 // Same local axes and origin as ship(). Pair sparks across the keel so
 // neither angular spread nor pixel rounding can bias the wake to one side.
 c.save()
 c.translate(Math.round(p.x),Math.round(p.y));c.rotate(p.bank)
 halo({x:0,y:41},72,blue,.36)
 if(!calmSky){
  const reach=32+Math.hypot(p.vx,p.vy)*.22
  for(let j=0;j<9;j++){
   const central=j<5,life=(t*2.5+j*.618)%1
   const x=central?life*(2+j*1.45):18+life*3*Math.sin(j*2.4+t*3)
   const y=central?41+reach*life:36+reach*life*.53
   const w=(central?3.4:2.6)-life*1.6,h=w+1.5
   c.fillStyle=j%3?blue:ivory
   for(const side of [-1,1])c.fillRect(side*x-w/2,y,w,h)
  }
 }
 c.restore()
}
function ship(q,scale,time=t,bank=q.bank||0){
 c.save();c.translate(Math.round(q.x),Math.round(q.y));c.rotate(bank);c.scale(scale,scale);c.translate(-.5,0)
 for(let y=0;y<hull.length;y++)for(let x=0;x<hull[y].length;x++){
  const color=palette[hull[y][x]]
  if(color)box(x-6,y-9,1,1,color)
 }
 box(-1,-2,3,3,'#b51d28');box(0,-2,1,3,gold);box(-1,-1,3,1,gold)
 if(state!=='sinking')box(0,9,1,Math.floor(2+Math.sin(time*35)*2),blue)
 if(q===p){
  // Armor rails, lit decks and a raised heraldic panel.
  c.scale(.25,.25)
  for(const side of [-1,1]){
   c.save();c.translate(2,0);c.scale(side,1)
   box(6,-18,3,37,'#162137');box(9,-15,1,32,gold)
   box(14,-13,3,31,'#526176');box(14,-13,1,31,'#fff4ce')
   for(let y=-16;y<=17;y+=4)box(6,y,2,2,'#ffb43a')
   for(let y=-8;y<=13;y+=7){box(17,y,6,3,'#263044');box(18,y,5,1,gold)}
   box(12,25,8,3,'#162137');box(13,29,6,4,'#eaffff')
   c.restore()
  }
  box(1,-31,2,20,gold);box(-6,-10,16,16,gold);box(-5,-9,14,14,'#ae1224')
  box(-3,-4,10,4,gold);box(0,-7,4,10,gold)
  for(let i=-1;i<=1;i++)box(1+i*4,10,2,8,gold)
 }
 c.restore()
}
// Bilateral pixel plates, drawn from the centre seam to starboard.
// 1 shadow, 2 armor, 3 bevel, 4 trim, 5 reactor, 6 ivory, 7 phase vents.
const bossPlates=[
 ['36132a 85203a d33935 ff9046 ff3816 fff0bd',[
 '...............6','..............64','.............641','....6.......6441','....64.....6431','..4.641...64321','.3414321.44321','34214332144271','43212343232171','32112234321221','21111122133213','12356651123214','21235531112234','32111114233314','43422344321114','14334432111324','12444221133113','21222113431213','32262124312113','112411231.2173','61241631..213','4124131...23','31211....13','111.....13','51......3','5']],
 ['19172f 403263 8065a3 e0c6ed 61faff fff5db',[
 '.....44....44','....4334..4334','....3113..3773','....3113..3773','14414334..4334','43341331444331','32241331322324','31111321355124','25521221322124','11111221333124','333331112111114','4222343217777134','2111233211111124','1555122134343434','1565122133333334','1555122111111114','2111233217777134','422234321111114','33333111233124','11111221322124','25521221355124','31111321322124','32241331322324','43341331444331','14414334..4334','....1551..1551','....5555..1551','.....55....55']],
 ['0b2434 10565b 26af94 e9a94a 7effd8 fff0ae',[
 '6','4','4..........6','64.........4','434.......64','4234......44','32234....434','352214...424','2221114.4324','444411114224','323441143124','232341143124','145241432174','155214322174','156214321124','155214321124','145241432124','232344432124','323443321124','444432211234','122411113344','41443333444','1744444411','11411111','324.44..4','124.55..4','154.55..5','155.....5','.5']],
 ['310f2b 711538 b92837 faab37 ff4832 fff6c7',[
 '6......6','64....64......6','44..4.44.....64','43.44641....641','43434431...6431','44444321..64321','17771111.443121','44444441432121','32223224321221','21111113211331','11466411123441','32155312344124','43211123431224','34332344312134','13444333172134','41111111172134','64122213332134','42155134431224','12565144312124','42155133112124','641222111.2124','44111143..2124','334434421..124','21333321...124','2112221.....14','12.171......14','15.151.......4','5...5']],
 ['131d36 334469 627ca3 a4cbe3 60e6ff f4faff',[
 '4444','3323444','121122344','7..7112234','.....712234','....4..71234','...434..71234','..43234..7123','.4321234..7134','432151234..123','3211511234.7234','2113331123.7124','1155555114.7124','356666533444444','1155555114.7124','2113331123.7124','3211511234.7234','432151234..123','.4321234..7134','..43234..7123','...434..71234','....4..71234','.....712234','7..7112234','121122344','3323444','4444']],
 ['221830 49324d 93616b fbc272 ff4238 fff7c3',[
 '44','11..44','55..11...44','11..33...11','55..33...33','11..11...33','44..44...11','34.4334.4334','23.3223.3223','13.3113.3773','23.3223.3223.44','3444334443344334','4111111111111224','1321432143211554','2351122122111224','3565123113111114','2351122122111224','1321432143211554','4111111111111224','3444334443344334','23.3223.3223.44','13.3773.3773','23.3223.3223','34.4334.4334','44..11...11','11..55...55','55..55...55','55...5....5','.5']]
]
// Gatekeepers can die on the last frame of a sector. Keep the old hull and
// pose in the save, and rebuild its bitmap only on first draw or reload.
const fallTime=1.65
let wreckTile,paintedWreck
function paintGatefall(w){
 const {id}=w,u=clamp((t-w.at)/fallTime,0,1),o={x:0,y:0}
 if(w!==paintedWreck){
  wreckTile=document.createElement('canvas')
  wreckTile.width=wreckTile.height=192
  const g=wreckTile.getContext('2d')
  g.translate(96,96)
  flagship(w,g,id,w.late)
  paintedWreck=w
 }
 const ink=['#ff622d','#70eaff','#ffc553','#ff2548','#b1aaff','#52ffcf',
  '#ff431b','#c388ff','#68ffee','#ff9972','#ffe570','#87daff'][id]
 const tau=2*Math.PI,travel=calmSky?.33:1
 const age=(delay,len)=>clamp((u-delay)/len,0,1)
 const split=1-(1-age(.13,.62))**2,fade=1-age(.38,.47)
 const at=(a,d)=>polar(o,a,d)
 function stroke(a,b,width=3,color=ink){line(a,b,color,width)}
 function arc(q,radius,a,b,width,color=ink){
  c.beginPath();c.arc(q.x,q.y,radius,a,b);c.strokeStyle=color;c.lineWidth=width;c.stroke()
 }
 function flare(q,size){
  halo(q,size*3,ink,.88)
  ring(q,size,ink,true);ring(q,size*.55,ivory,true)
 }
 c.save();c.translate(w.x,w.y);c.rotate(w.a+Math.PI/2)
 c.globalAlpha=1-age(.62,.38)
 halo(o,145,ink,.65)
 // Separate the actual armor along the fracture lines.
 const [cols,rows]=[[2,1],[5,1],[2,1],[1,3],[3,3],[2,1],[1,2],[4,1],[3,1],[1,5],[2,2],[2,4]][id]
 for(let i=0;i<cols;i++)for(let j=0;j<rows;j++){
  const width=150/cols,height=150/rows,x=(i+.5)*width-75,y=(j+.5)*height-75
  const turn=(i+j)%2?1:-1
  c.save();c.globalAlpha*=fade
  c.translate(x,y)
  if(id===6||id===7){
   c.translate(-x*split,-y*split);c.rotate(turn*split*travel*2)
   c.scale(1-.95*split,1-.95*split)
  }else{
   const drift=split*travel
   c.translate(drift*(x*.83+turn*8),drift*(y*.7+(id===5?78:turn*9)))
   c.rotate(turn*drift*(id===0?1.25:.48))
  }
  c.drawImage(wreckTile,21+i*width,21+j*height,width,height,-width/2,-height/2,width,height)
  c.restore()
 }
 c.scale(travel,travel)
 switch(id){
  case 0: // The Harrower sheds two burning wings, feather by feather.
   for(const side of [-1,1])for(let i=0;i<8;i++){
    const v=age(i*.045,.63),a=-1.17+i*.2
    if(v>=1)continue
    const q={x:side*(32+v*(170-i*12)),y:Math.sin(a)*125*v+55*v*v}
    stroke({x:q.x-side*32*(1-v),y:q.y+35},q,8*(1-v)+1)
    flare(q,8*(1-v))
   }
   break
  case 1: // Foundry vents molten slag between shearing press plates.
   for(let i=-2;i<=2;i++){
    const v=age((i+2)*.09,.62),h=175*Math.sin(Math.PI*v),x=i*27
    stroke({x,y:-h},{x,y:h},11*(1-v)+1)
    stroke({x,y:-h},{x,y:h},4,'#fff1bf')
    for(const side of [-1,1])flare({x,y:side*h},10*(1-v))
   }
   break
  case 2: // The Admiral's gilded crescent breaks along its equator.
   for(const side of [-1,1]){
    const q={x:side*split*85,y:0},a=side>0?0:Math.PI
    for(let i=-3;i<=3;i++){
     const b=a+i*.37
     arc(q,60+u*45,b-.18+u*.16,b+.18-u*.16,9,ink)
     flare(polar(q,b,60+u*45),5)
    }
   }
   break
  case 3: // Red Prince — the five points of a crown go up in flame.
   for(let i=-2;i<=2;i++){
    const v=age(Math.abs(i)*.09,.72),q={x:i*(34+25*v),y:-45-v*(145-i*i*24)}
    if(v<=0||v>=1)continue
    stroke({x:i*24,y:30-v*72},q,14*(1-v)+1)
    if(v<=0||v>=1)continue
    stroke({x:i*24,y:30-v*72},q,3,ivory);flare(q,13*(1-v))
   }
   break
  case 4: // Lunar Fortress — concentric ramparts fracture into drifting blocks.
   for(let j=0;j<3;j++)for(let i=0;i<12;i++){
    const v=age(j*.12,.75),a=i*tau/12+(j%2?1:-1)*v*.66
    arc(o,34+j*17+v*(95+25*Math.cos(i*7)),a,a+.48-v*.27,12-9*v,j===1?ivory:ink)
   }
   break
  case 5: // Corsair Queen's twin broadsides cross like scimitars.
   for(const side of [-1,1]){
    const q={x:side*70,y:0},a=(side>0?Math.PI:0)+side*(split*3-1.5)
    for(let i=0;i<14;i++){
     const b=a-side*i*.1
     arc(q,98,b-.06,b+.06,15-i,i<4?ivory:ink)
    }
    flare(polar(q,a,98),11)
   }
   break
  case 6: // Maw of Dis turns inward, dragging a spiral of embers with it.
   for(let j=0;j<3;j++)for(let i=0;i<18;i++){
    const v=(i/18+u*1.6)%1
    const q=at(j*tau/3+v*2+u*3,184*(1-v)*(1-u))
    box(q.x-4,q.y-4,8,8,i%3?ink:ivory)
   }
   ring(o,65*(1-u),'#100519',true);arc(o,65*(1-u),0,tau,5)
   break
  case 7: // The Orrery loses its planets as its orbital planes unwind.
   for(let i=0;i<3;i++){
    c.save();c.rotate(i*Math.PI/3+u*.7);c.scale(1,.39)
    const d=62+45*u+i*20,a=i*2+u*(i%2?-7:7)
    arc(o,d,a+split*2,a+tau-split*2,4)
    c.restore()
    const q=at(a,d+age(.43,.57)*100);q.y*=.39
    c.save();c.rotate(i*Math.PI/3+u*.7);flare(q,11);c.restore()
   }
   break
  case 8: // The Vizier's string of pearls snaps and scatters.
   for(let i=0;i<15;i++){
    const a=i*tau/15,v=age(i*.031,.55),d=72+v*v*123
    if(v>=1)continue
    if(!v)arc(o,72,a,a+tau/15,3,gold)
    flare(at(a+v*.51,d),9+7*Math.sin(v*Math.PI)-7*v)
   }
   break
  case 9: // Bell Eater — three tolls buckle the hull in successive waves.
   for(let i=0;i<3;i++){
    const v=age(i*.21,.58)
    if(v>0&&v<1){
     arc(o,187*v,0,tau,16*(1-v),i===1?ivory:ink)
     sparks(o,v,175,ink,24)
    }
   }
   break
  case 10: // Star Citadel collapses into an eight-pointed star.
   c.rotate(split*.39)
   for(let i=0;i<8;i++){
    const a=i*tau/8,d=(i%2?117:195)*Math.sin(Math.PI*u)
    const tip=at(a,d)
    for(const side of [-1,1])stroke(at(a+side*.39,d*.29),tip,5)
    stroke(o,tip,3,ivory)
   }
   break
  case 11: // Last Battery — gun banks blow in pairs before the core goes.
   for(let i=0;i<4;i++)for(const side of [-1,1]){
    const v=age(i*.105,.44),q={x:side*(42+v*185),y:(i-1.5)*(24+v*54)}
    if(v<=0||v>=1)continue
    stroke({x:side*24,y:(i-1.5)*24},q,9*(1-v)+1)
    flare(q,17*(1-v))
   }
   if(u>.47){
    const v=age(.47,.53)
    arc(o,230*Math.sqrt(v),0,tau,10*(1-v)+1,ivory)
    sparks(o,v,260,gold,44)
   }
   break
 }
 const burst=age(id===11?.47:id===6?.56:.15,.43)
 if(burst>0&&burst<1){
  sparks(o,burst,135,ink,18)
  flare(o,Math.sin(Math.PI*burst)*(id===11?57:28))
 }
 c.restore()
}
function flagship(e,cx=c,id=gateId(),late=sectors===campaign&&stage>=5){
 const box=(x,y,w,h,color)=>{cx.fillStyle=color;cx.fillRect(Math.round(x),Math.round(y),w,h)}
 const [inks,rows]=bossPlates[gateStyles[id]],palette=['',...inks.split(' ').map(hex=>'#'+hex)]
 const phase=bossPhase(e),pulse=Math.sin(t*(4+phase*2))
 palette[7]=phase===1?palette[2]:pulse>0?'#ff5834':palette[4]
 if(pulse>.8)palette[5]=palette[6]
 // Gatekeepers carry expanding flank batteries and a revolving phase indicator.
 const k=campaign[id][2],ink=livery[k]
 const mounts=late?2+id%3:2
 for(const side of [-1,1]){
  for(let j=0;j<mounts;j++){
   const x=side*(e.r-7+j*3),y=(j-(mounts-1)/2)*16
   box(x-7,y-8,14,17,ink[2]);box(x-5,y-8,10,14,ink[4])
   box(x-3,y-11,6,12,ink[1]);box(x-2,y-12,4,5,e.timer<.35?ivory:ink[7])
  }
 }
 for(let j=0;j<phase+2;j++){
  const q=polar({x:0,y:0},t*.74+j*2*Math.PI/(phase+2),e.r+15)
  box(q.x-3,q.y-3,6,6,ink[4]);box(q.x-1,q.y-1,2,2,ivory)
 }
 if(late){
  palette[3]=ink[3];palette[4]=ink[4]
  const span=id===10?46:id===8?32:id===5?23:38
  for(const side of [-1,1]){
   cx.save();cx.translate(side*span,id%2?24:-24);cx.rotate(side*.44)
   cx.drawImage(patrolArt[7+2*k+id%2],-24,-24,48,48);cx.restore()
  }
 }
 const pixel=2*e.r/25
 cx.scale(pixel,pixel)
 cx.translate(-.5,-rows.length/2)
 for(let y=0;y<rows.length;y++){
  const row=rows[y]
  for(let x=0;x<row.length;x++){
   const ink=palette[row[x]]
   if(!ink)continue
   cx.fillStyle=ink
   cx.fillRect(x,y,1.04,1.04)
   if(x)cx.fillRect(-x,y,1.04,1.04)
  }
 }
}
// Pixel plates run from the spine outwards. Mirror once, then blit in combat.
const livery=[
 ['','#300f29','#8c1839','#e43539','#ff8751','#ffd995','#fff6d8','#ff394b'],
 ['','#191433','#453472','#8465ca','#d0aaff','#77efff','#fffbff','#f56bff'],
 ['','#071e35','#0e464b','#13a793','#f0ad42','#ffeb91','#fffcea','#69ffce']
]
const patrolArt=[
 // Infernal Host: pinions, forked spitter and ivory-tusked ram.
 ['......5','.....43','5...432','42.4321','6343321','754212','4321.2','321..1','2'],
 ['.....6','....54','4...43','32.532','421432','6343321','7532421','4321343','321..23','12....1','1'],
 ['..6','..6','..5','4.5','345','6332','75432','432132','321..2','21'],
 // Machine Colonies: faceted dart and hollow relay.
 ['6','54','433','3253','41324','634324','5732','321.3','2..5','5'],
 ['445','32144','1..235','....32','....143','63..175','57..143','....32','1..235','32144','445'],
 // Caliphate: crescent wings with enamel shields and a long gilded prow.
 ['4.....5','54....4','43...43','72...43','63..532','7344321','4233324','342244','21.32','...7'],
 ['6','5','4','54','43','732..4','634.43','734442','432334','342123','21..32','7....7'],
 // Captains: split horns, mitre, cruciform, crystal spindle, swept sails, pearl diadem.
 ['.....6','....64','..6.53','..5.43.4','4.414323','32443232','63423221','7543321','54321232','4321..43','321....5','21','1'],
 ['6','54...5','43..43','542.43','432532.4','32124332','6521342','764421','5432321','321.432','21...42','4.....5','5'],
 ['565','434','232','171..54','434..32','32344323','64113536','57432324','64113536','32344323','434..32','171..54','232','434','565'],
 ['6','54','434','3234..5','24134.4','31.1343','62..154','572..33','62..154','31.1343','24134.4','3234..5','434','54','6'],
 ['6','5','4..5','54.4','4343','7342..4','6343.43','7344432','4233321','34224433','232..343','21....42','7......5'],
 ['4......6','54....54','43....43','73.5.432','63444332','74231424','43163443','3247723','4326342','342113','23444','21.32','7..7']
].map((rows,id)=>{
 const faction=id<3?0:id<5?1:id<7?2:Math.floor((id-7)/2)
 const tile=document.createElement('canvas')
 tile.width=tile.height=17
 const ctx=tile.getContext('2d')
 rows.forEach((row,y)=>[...row].forEach((ink,x)=>{
  if(ink==='.')return
  ctx.fillStyle=livery[faction][ink]
  for(const sign of [-1,1])ctx.fillRect(8+sign*x,y+Math.floor((17-rows.length)/2),1,1)
 }))
 return tile
})
function paintPatrol(e){
 const k=e.type,elite=e.captain!=null
 const id=elite?7+e.captain:e.ram?2:[0,3,5][k]+Number(!!e.special)
 const r=e.r,ink=livery[k],w=r*(elite?2.54:3.32)
 const jet=r*(.42+.12*Math.sin(29*t+e.x))
 box(-r*.16,r*.44,r*.32,jet+r*.23,ink[3])
 box(-r*.08,r*.44,r*.16,jet,ink[5])
 c.drawImage(patrolArt[id],-w/2,-w/2,w,w)
 if(elite||e.special&&k===1){
  for(const side of [-1,1]){
   const tip=polar({x:0,y:0},t*2.5+(side<0?Math.PI:0),r*1.13)
   box(tip.x-3,tip.y-3,6,6,ink[4]);box(tip.x-1,tip.y-1,2,2,ivory)
  }
 }
 if(!e.ram&&e.timer<.45)ring({x:0,y:-r*.63},r*.18,ivory,true)
}
function paintEnemyShot(s){
 if(!sparseEffects||s.ordnance===2)halo(s,s.ordnance===2?31:19,[red,'#ff48b4',amber][s.faction||0],.33)
 const kind=s.ordnance||0,k=s.faction||0
 c.save();c.translate(s.x,s.y);c.rotate(s.a)
 const size=kind===2?1.23:kind===1?1.1:1
 c.scale(size,size)
 const pulse=Math.sin(t*24+s.life*4)
 if(k===0){
  if(kind===1){
   for(const side of [-1,1])line({x:-18,y:side*11},{x:5,y:0},'#f83226',5)
  }
  // Cinders with a forked tail and a white-hot center.
  for(const side of [-1,1])box(-15-side*3*pulse,side*4-2,14,4,'#ff4222')
  box(-21+3*pulse,-2,18,4,'#ff8038')
  ring({x:0,y:0},9,'#650d27',true);ring({x:0,y:0},7,'#ff4226',true)
  box(-5,-4,8,8,'#ffb326');box(-2,-2,6,4,ivory)
 }else if(k===1){
  // Open square packets stay distinct from the green XP diamonds.
  box(-17,-2,4,4,'#ff59bd');box(-11,-2,4,4,ivory)
  box(-7,-7,14,14,'#320b46')
  c.strokeStyle='#ff50c1';c.lineWidth=3;c.strokeRect(-7,-7,14,14)
  box(-3,-3,6,6,'#fff2fe')
  if(kind)box(10,-5,3,10,'#ff76db')
 }else{
  // Twin orange contrails and a bright spearhead.
  const length=kind===1?29:16
  for(const sign of [-1,1])line({x:-length,y:sign*5},{x:8,y:0},'#ff652f',4)
  line({x:-10,y:0},{x:8,y:0},'#ffed92',4)
  for(const sign of [-1,1])line({x:-3,y:sign*7},{x:8,y:0},'#ffab29',3)
 }
 if(kind===2){
  for(const sign of [-1,1])box(-4,sign*11-1,8,2,'#ff6269')
 }
 c.restore()
}
function hostile(e){
 if(e.hunter){
  const v={x:e.x,y:e.y-e.r-6}
  for(const side of [-1,1])line(v,{x:v.x+side*7,y:v.y-6},amber,3)
 }
 if(e.stun>0){
  const center={x:e.x,y:e.y-e.r-6}
  for(let j=0;j<3;j++){
   const a=t*8+j*Math.PI*2/3
   box(center.x+9*Math.cos(a)-1,center.y+3*Math.sin(a)-1,3,3,gold)
  }
 }
 c.save();c.translate(e.x,e.y);c.rotate(e.a+Math.PI/2)
 if(e.type===3){flagship(e);c.restore();return}
 paintPatrol(e);c.restore()
 if(e.captain!=null){
  const y=e.y-e.r-17
  label(captains[e.captain][0].toUpperCase(),e.x,y-8,17,ivory)
  box(e.x-54,y-2,108,11,'#120d24')
  box(e.x-52,y,104*healthFraction(e),7,colors[e.type])
 }
}
const stars=Array.from({length:430},()=>[rand()*960,rand()*540,rand()])
const earth=document.createElement('canvas')
earth.width=earth.height=512
const ec=earth.getContext('2d')
for(let y=-256;y<256;y++)for(let x=-256;x<256;x++){
 const z=Math.sqrt(256**2-x*x-y*y)/256
 if(!z)continue
 const v=Math.sin(x*.037+Math.sin(y*.08))+Math.sin(y*.061+Math.sin(x*.04))+Math.sin((x+y)*.11)*.45+rand()*.26
 const light=Math.max(.08,-x/300-y/520)
 ec.fillStyle=z<.14?'#92ecff':z<.24?'#318ddd':v>1.45?'#477366':'#155997'
 ec.fillRect(x+256,y+256,1,1)
 if(Math.sin(v*3+y*.09)+rand()>1.47)ec.fillStyle='#dff5ff88'
 else ec.fillStyle='transparent'
 ec.fillRect(x+256,y+256,1,1)
 ec.fillStyle='rgba(1,7,27,'+(1-light*.8)+')';ec.fillRect(x+256,y+256,1,1)
}
function clock(){return [Math.floor(t/60),Math.floor(t%60)].map(v=>String(v).padStart(2,'0')).join(':')}
function drawDebris(q){
 const {x,y,r}=q
 if(r<9){box(x,y,r,Math.ceil(r*.54),'#636378');box(x,y,r,1,'#9f99a3');return}
 c.save();c.translate(x,y);c.rotate(q.angle);c.scale(r/16,r/16)
 if(q.scrap){
  box(-14,-7,27,13,'#3b3034');box(-13,-8,19,3,'#ab704d')
  box(-15,-5,30,2,'#857572');box(-7,-13,4,26,'#685657')
  box(-5,-12,2,24,'#be9165');box(4,-7,6,14,'#525969')
  for(let n=-1;n<=1;n++)box(5,4*n,4,2,'#262637')
  box(-12,2,3,2,'#f3a05a')
 }else{
  c.beginPath()
  for(let n=0;n<9;n++){
   const a=n*Math.PI*2/9,radius=14+2.3*Math.sin(4*a+r)
   c.lineTo(Math.cos(a)*radius,Math.sin(a)*radius)
  }
  c.closePath();c.fillStyle='#484659';c.fill();c.strokeStyle='#95877e';c.lineWidth=1.6;c.stroke()
  c.beginPath();c.moveTo(-12,-6);c.lineTo(-4,-12);c.lineTo(9,-8);c.lineTo(2,-6);c.lineTo(-6,1)
  c.fillStyle='#746e74';c.fill()
  ring({x:4,y:3},5,'#2a293b',true);ring({x:-6,y:6},2,'#303043',true)
 }
 c.restore()
}
function courseMarkers(){
 const d=along(),stop=destination()
 // Show a local course cue even when the next bend is off screen.
 if(!boss&&!p.clearing&&!nearBranch(.12,900)&&dist(p,world(stop))>190){
  const a=angle(p,coursePoint(Math.min(stop,d+780)))
  const tip=polar(p,a,143)
  for(const side of [-1,1]){
   const tail=polar(tip,a+Math.PI+side*.64,21)
   line(tip,tail,'#08162d',8);line(tip,tail,blue,4)
  }
 }
 for(let v=Math.max(stage*leg,Math.ceil((d-1050)/350)*350);v<Math.min(stop-100,d+1050);v+=350){
  const q=coursePoint(v),a=angle(coursePoint(v-60),coursePoint(v+60))
  if(dist(q,p)<95)continue
  for(const back of [0,14]){
   const tip=polar(q,a,-back)
   for(const side of [-1,1])line(tip,polar(tip,a+Math.PI+side*.72,17),back?'#74cbff69':'#a3eaffbc',4)
  }
 }
}
function corridor(){
 courseMarkers()
 nearbyDebris(halfViewX+50,halfViewY+50,drawDebris)
 if(stage<sectors.length){
  const returning=discoveries.includes(stage)
  for(let n=2;n<33;n++){
   const q=branch(stage,n/33)
   if(Math.abs(p.x-q.x)>halfViewX+20||Math.abs(p.y-q.y)>halfViewY+20)continue
   const a=angle(q,branch(stage,(n+(returning?-1:1))/33))
   const tip=polar(q,a,9)
   for(const delta of [-.65,.65])line(tip,polar(q,a+Math.PI+delta,8),gold,2)
   ring(q,15,'#e1bf573d')
  }
  const mouth=branch(stage,0)
  if(!returning&&Math.abs(mouth.y-p.y)<295&&Math.abs(mouth.x-p.x)<400)
   label('DISTANT SIGNAL  '+arrow(angle(mouth,branch(stage,.035))),mouth.x,mouth.y-26,17)
 }
 if(stage===sectors.length){
  const q=world(finish)
  ring(q,95,gold);ring(q,80,blue);label('EARTH',q.x,q.y,22)
  return
 }
 const q=site(stage)
 if(!discoveries.includes(stage)&&Math.abs(q.y-p.y)<halfViewY+90){
  ring(q,53+4*Math.sin(t*3),gold);ring(q,38,gold);ship(q,2)
  label('✦  SIGNAL',q.x,q.y+78,18)
 }
 line(world(gate(),-9400),world(gate(),9400),red,5)
 for(let i=-5;i<=5;i++)line(world(gate()-7,i*100),world(gate()+7,i*100),gold,10)
}
function paintEscort(q,stranded=false){
 c.save();c.translate(q.x,q.y);c.rotate(stranded?-.48:q.bank);c.scale(3,3)
 for(const side of [-1,1]){
  c.save();c.scale(side,1)
  box(1,-2,4,6,'#24445c');box(3,-3,1,6,gold);box(4,0,1,3,ivory)
  box(2,3,2,2,'#39758a')
  if(!stranded)box(2,5,2,2+Math.round(Math.sin(t*25)),rescueColor)
  c.restore()
 }
 box(-1,-7,2,12,gold);box(-2,-5,4,9,ivory);box(-2,-3,4,6,'#075562')
 const light=stranded?gold:q.ready<=t?rescueColor:'#71909b'
 box(-.5,-2,1,4,light);box(-1.5,-1,3,1,light)
 c.restore()
}
function paintFleet(){
 const q=distress()
 if(q){
  ring(q,rescueRadius,'#65ffe457');ring(q,35+80*(t%1),'#65ffe488')
  paintEscort(q,true)
  box(q.x-91,q.y-85,182,36,'#061628eb')
  label('✚  RESCUE',q.x,q.y-59,24,rescueColor)
 }
 for(const e of p.escorts)paintEscort(e)
}
// Cache the gilded chart. Moving contacts and the heading needle are live.
let chartCache
function paintChart(){
 const tile=document.createElement('canvas')
 tile.width=188;tile.height=172
 const g=tile.getContext('2d')
 g.translate(-8,-52)
 g.fillStyle='#050b1b';g.fillRect(9,53,186,170)
 function path(points,color,width=1){
  g.beginPath()
  for(const q of points)g.lineTo(q.x,q.y)
  g.strokeStyle=color;g.lineWidth=width;g.stroke()
 }
 g.strokeStyle='#8a6332';g.strokeRect(10.5,54.5,183,167)
 g.strokeStyle='#433522';g.strokeRect(13.5,57.5,177,161)
 g.fillStyle='#10213a'
 for(let x=22;x<190;x+=16)g.fillRect(x,81,1,118)
 for(let y=87;y<200;y+=16)g.fillRect(16,y,172,1)
 for(const x of [12,192])for(const y of [56,220]){
  g.fillStyle='#ffc975';g.fillRect(x-3,y-1,7,3);g.fillRect(x-1,y-3,3,7)
 }
 for(const y of [79,200]){
  g.fillStyle='#866031';g.fillRect(16,y,172,1)
 }
 const end=stage===sectors.length,base=stage*leg
 const road=Array.from({length:97},(_,j)=>coursePoint(base+(destination()-base)*j/96))
 const branchPoints=end?[]:Array.from({length:73},(_,j)=>branch(stage,j/72))
 const points=[...road,...branchPoints]
 const xs=points.map(q=>q.x),ys=points.map(q=>q.y)
 const left=Math.min(...xs),right=Math.max(...xs),top=Math.min(...ys),bottom=Math.max(...ys)
 const scale=Math.min(148/(right-left||1),84/(bottom-top||1),.036)
 const plot=q=>({x:clamp(102+(q.x-(left+right)/2)*scale,20,184),
  y:clamp(140+(q.y-(top+bottom)/2)*scale,86,194)})
 g.lineJoin='round';g.lineCap='round'
 const roadMap=road.map(plot)
 path(roadMap,'#233a51',Math.min(18,2100*scale))
 path(roadMap,'#628599',1.6)
 for(const j of [18,48,78]){
  const q=roadMap[j],a=angle(roadMap[j-2],roadMap[j+2])
  path([polar(q,a-2.45,4),q,polar(q,a+2.45,4)],blue,1.3)
 }
 if(!end){
  const spur=branchPoints.map(plot)
  g.lineJoin='round'
  path(spur,'#34293b',9);path(spur,'#a57941',5);path(spur,'#4d392a',3)
 }
 return {tile,route,stage,plot}
}
function radar(){
 const d=along(),end=stage===sectors.length,goal=end?finish:gate()
 const title=end?'Earth Orbit':sectors[stage][0]
 if(chartCache?.route!==route||chartCache.stage!==stage)chartCache=paintChart()
 const {plot}=chartCache
 c.drawImage(chartCache.tile,8,52)
 label(title.toUpperCase(),102,73,12,gold)
 const point=plot(world(goal))
 if(end){ring(point,6,blue,true);ring(point,9,gold)}
 else{
  const q=site(stage),mark=plot(q),found=discoveries.includes(stage)
  label(found?'✓':'✦',mark.x,mark.y+5,17,found?'#c7b290':gold)
  const ink=p.clearing?amber:red
  const a=angle(world(goal),world(goal,1))
  line(polar(point,a,-10),polar(point,a,10),ink,2)
  for(const side of [-1,1])ring(polar(point,a,side*10),2.6,ink,true)
 }
 for(const e of foes){
  const mark=plot(e)
  if(e===boss||e.captain!=null){
   const ship=plot(p)
   // A sector covers several screens. Offset close contacts along their bearing.
   const q=dist(ship,mark)<16?polar(ship,angle(p,e),16):mark
   label('♛',clamp(q.x,24,180),clamp(q.y,91,190)+5,16,'#ff715b')
  }
  else if(dist(p,e)>420)box(mark.x-1,mark.y-1,2,2,'#fa7656')
 }
 for(const g of p.loot){
  const q=plot(g)
  ring(q,4,'#17122a',true);ring(q,3,pickupInfo(g.kind)[1],true)
 }
 if(p.order===1){
  const q=distress()
  box(10,224,184,23,'#030a19e8')
  if(q){
   const mark=plot(q)
   box(mark.x-5,mark.y-1.5,10,3,rescueColor);box(mark.x-1.5,mark.y-5,3,10,rescueColor)
   label('✚  RESCUE  '+arrow(angle(p,q))+'  '+Math.ceil(dist(p,q)),102,240,13,rescueColor)
  }else label('ESCORTS READY  '+p.escorts.filter(e=>e.ready<=t).length+' / '+p.escorts.length,102,240,12,rescueColor)
 }
 const dot=plot(p)
 ring(dot,7,'#071525',true)
 c.save();c.translate(dot.x,dot.y);c.rotate(p.bank)
 c.beginPath();c.moveTo(0,-7);c.lineTo(5,6);c.lineTo(0,3);c.lineTo(-5,6);c.fillStyle=ivory;c.fill()
 c.restore()
 const onBranch=nearBranch(.18,950)
 const goalText=onBranch?(discoveries.includes(stage)?'Return to Passage':'Signal  '+Math.ceil(dist(p,site(stage)))):(end?'Earth':'Gate '+(stage+1)+' / '+sectors.length)+'   ·   '+bearingArrow()+' '+Math.max(0,Math.ceil(goal-d))
 label(goalText,102,215,12,onBranch?gold:blue)
 box(768,54,180,43,'#030a19e8')
 label('EARTH   '+clamp(Math.floor(d*100/finish),0,100)+'%',858,71,13)
 label(p.clearing?'Reinforcements cut off':stage===sectors.length?'Passage clear':'Hostile density  ×'+pressure().toFixed(1),858,89,12,'#ff947d')
 const h=p.pursuit
 if(h&&(h.tier||h.warning<=10)){
  box(750,98,198,24,'#160e1bf2')
  label(h.tier?pursuitNames[sectors[stage][2]]+' · '+h.tier+'/4':'Advance! Pursuit in '+h.warning+'s',849,115,13,amber)
 }
 if(!inside){
  const center=coursePoint(d)
  const spur=stage<sectors.length?branch(stage,branchFraction(stage,p)):center
  const safe=dist(p,center)-lanes(d,stage).width<dist(p,spur)-550?center:spur
  label('DEBRIS FIELD   ·   OPEN SPACE '+arrow(angle(p,safe)),480,112,16,'#ffad72')
 }
}
// Decorative animation uses elapsed time only. No combat RNG or hit tests.
const ivory='#fffbe0', amber='#ffb546', violet='#c18cff'
function flare(q,r,color){
 line({x:q.x-r,y:q.y},{x:q.x+r,y:q.y},color,1.5)
 line({x:q.x,y:q.y-r*.72},{x:q.x,y:q.y+r*.72},color,1.5)
 ring(q,r*.18,ivory,true)
}
function sparks(q,age,r,color,count){
 if(sparseEffects&&state==='play')count=Math.ceil(count/2)
 for(let n=0;n<count;n++){
  const a=n*2.4+q.x*.017
  const d=r*(.55+.45*Math.sin(n*41)**2)
  line(polar(q,a,d*age),polar(q,a,d*(age+.22)),n%3?color:ivory,1.6)
 }
}
function paintCanister(s,time){
 const armed=s.life<=fuseTime
 const u=armed?1-s.life/fuseTime:0
 const q={x:s.x,y:s.y-6*Math.sin(u*Math.PI*2)}
 const trim=s.ascended?violet:gold
 if(armed){
  ring(s,98,'#ffb65166')
  ring(s,14+25*(1-u),trim)
 }else{
  line(s,polar(s,s.a,-38),'#ffa4485c',6)
  line(s,polar(s,s.a,-24),amber,2)
 }
 c.save();c.translate(q.x,q.y);c.rotate(s.a+(armed?.25*Math.sin(u*Math.PI*2):0))
 box(-11,-7,22,14,'#422144')
 box(-10,-5,20,10,trim)
 box(-6,-6,12,12,'#713026')
 box(-4,-4,8,8,u>.65?ivory:amber)
 for(const x of [-9,6])box(x,-8,3,16,ivory)
 c.restore()
 flare(polar(q,s.a+Math.PI,13),5+Math.sin(time*39)*2+u*7,trim)
}
function paintRound(s,time){
 if(s.divine>=THUNDERBOLT)return paintMiracleRound(s,time)
 if(!sparseEffects||s.ascended)halo(s,s.canister?47:s.seek?33:25,s.canister||s.seek?amber:s.ascended?violet:gold,.36)
 if(s.arrow){paintArrow(s,time);return}
 if(s.canister){paintCanister(s,time);return}
 const bright=s.ascended,dir=s.a
 if(s.seek){
  const trail=s.trail||[]
  const plume=s.divine===DELUGE?amber:s.divine===HOST?blue:bright?violet:'#ffab5a'
  for(let j=1;j<trail.length;j++){
   const f=j/trail.length
   line(trail[j-1],trail[j],bright?'#9e6afa55':'#ff985346',f*8)
   line(trail[j-1],trail[j],s.divine!=null?plume:bright?'#dcbcffbb':'#ffc57eaa',f*2.5)
   if(bright&&j%4===0)box(trail[j].x,trail[j].y,2,2,blue)
  }
  line(s,polar(s,dir,-13-4*Math.sin(time*39)),plume,5)
  line(s,polar(s,dir,7),ivory,3)
  for(const side of [-1,1])line(s,polar(s,dir+side*2.42,7),bright?blue:amber,2)
  if(bright)flare(polar(s,dir,-6),5,blue)
 }else if(s.shard){
  line(polar(s,dir,-21),s,'#ffdc754d',6)
  for(const side of [-1,1])line(s,polar(s,dir+side*2.8,12),gold,2)
  flare(s,6,ivory)
 }else{
  if(s.divine!=null){
   line(polar(s,dir,-69),s,ascensions[s.divine].color,7)
   flare(s,17,ivory)
  }
  const tail=polar(s,dir,bright?-47:-26)
  line(tail,s,bright?'#ffb43544':'#ff982138',bright?11:7)
  line(tail,s,bright?gold:amber,bright?4:2)
  line(polar(s,dir,-13),s,ivory,3)
  if(bright){
   for(const side of [-1,1])line(polar(tail,dir+side*1.57,6),s,'#ffd276a6',1.5)
   flare(s,9,gold)
  }
 }
}
function paintBeam(f,u){
 if(!sparseEffects)for(let j=1;j<8;j++)halo(polar(f,f.beam,j*f.r/8),64,blue,.17*(1-u))
 const end=polar(f,f.beam,f.r),w=1-u
 line(f,end,f.ascended?'#805aff46':'#28bfff42',w*(f.ascended?32:17))
 line(f,end,blue,2+6*w)
 line(f,end,'white',1+2*w)
 if(f.ascended){
  for(const side of [-1,1]){
   let prev=f
   for(let j=1;j<=48;j++){
    const q=polar(polar(f,f.beam,j*f.r/48),f.beam+Math.PI/2,side*11*Math.sin(j*.85-u*10)*w)
    line(prev,q,side>0?gold:violet,2);prev=q
   }
  }
  for(let n=0;n<5;n++)flare(polar(f,f.beam,f.r*(n+u)/5),8,ivory)
 }
 flare(f,18*w+5,blue)
}
function paintPeal(f,u){
 const r=f.r*(1-(1-u)**2)
 ring(f,r,'#ffdf7e12',true);ring(f,r,gold)
 ring(f,r*.89,'#ffde8588')
 const count=f.ascended?24:12
 if(!sparseEffects)for(let j=0;j<12;j++)halo(polar(f,j*Math.PI/6,r),38,gold,.26)
 for(let j=0;j<count;j++){
  const a=j*2*Math.PI/count+u*.22
  line(polar(f,a,r*.93),polar(f,a,r),ivory,2)
  if(f.ascended){
   const q=polar(f,a,r*.7)
   line(q,polar(f,a+.13,r*.86),gold,2)
   line(q,polar(f,a-.13,r*.86),gold,2)
   if(j%3===0)flare(q,10,ivory)
  }
 }
 if(f.ascended){
  ring(f,r*.6,ivory)
  ring(f,r*.66,gold)
  sparks(f,u,r*.7,gold,14)
 }
}
function paintFire(f,time){
 const high=f.ascended||f.wake
 const radius=f.r*Math.min(1,.22+(f.max-f.life)*4)
 ring(f,radius,high?'#bf4aff2b':'#f9782433',true)
 ring(f,radius*.78,high?'#ff934b33':'#ffaa3925',true)
 const count=f.ember?5:f.wake?6:high?28:19
 for(let j=0;j<count;j++){
  const a=j*2.4+time*.56
  const q=polar(f,a,radius*(.25+.68*Math.abs(Math.sin(j*19.3))))
  const l=6+Math.sin(time*13+j)*4+radius*.10
  const tip=polar(q,a+1.25,l)
  line(q,tip,high?'#ffa03d':'#ff8439',high?5:3)
  line(q,polar(q,a+1.25,l*.62),high?ivory:gold,2)
  if(high&&j%2===0)line(tip,polar(tip,a+1.65,l*.65),violet,2)
 }
 if(!f.wake&&!f.ember){
  c.beginPath()
  for(let i=0;i<=44;i++){
   const a=i*Math.PI/22
   const v=polar(f,a,radius*(.95+.05*Math.sin(a*9+time*7)))
   c.lineTo(v.x,v.y)
  }
  c.lineWidth=2;c.strokeStyle=high?gold:amber;c.stroke()
 }
}
function paintEffect(f,time){
 const u=clamp(1-f.life/f.max,0,1)
 c.save();c.globalAlpha=1-u
 if(f.miracle){paintMiracleEffect(f,u);c.restore();return}
 if(f.flash||f.blast||f.burn||f.eruption||f.bell||f.wings!==undefined||f.beam!==undefined){
  const beam=f.beam!==undefined
  halo(f,beam?84:Math.min(350,f.r*1.65),beam?blue:f.color||gold,f.burn?.5:f.bell?.24:.65)
 }
 if(f.debris){
  const reach=f.r*(1-(1-u)**3)
  halo(f,reach*2,amber,.38)
  sparks(f,u,f.r*1.4,f.color,f.debris)
  for(let j=0;j<f.debris;j+=2){
   const q=polar(f,j*2.4,reach*(.4+.65*Math.sin(j+1)**2))
   box(q.x,q.y,3,3,j%4?amber:ivory)
  }
 }
 if(f.arcEnd)paintArc(f,f.arcEnd,f.ascended,time,u)
 else if(f.retort)paintRetort(f,f.retort,f.ascended,u)
 else if(f.interceptor){line(f.interceptor,f,rescueColor,5);line(f.interceptor,f,ivory,2);ring(f,u*f.r,rescueColor)}
 else if(f.ray!==undefined||f.wings!==undefined||f.eruption)paintSacred(f,u)
 else if(f.blast){
  const r=f.r*(1-(1-u)**3)
  ring(f,r,f.color+'32',true)
  ring(f,r,f.color)
  if(f.ascended)ring(f,r*.76,blue)
  sparks(f,u,f.r*.8,f.color,f.ascended?10:7)
  flare(f,(1-u)*f.r*.42,ivory)
 }else if(f.pulse){
  const r=f.r*(f.inward?1-u:u)
  ring(f,r,f.color);ring(f,r*.94,f.color+'88')
 }else if(f.beam!==undefined){
  if(f.turn!==undefined)c.globalAlpha=1-u**4
  if(f.divine!=null)line(f,polar(f,f.beam,f.r),f.cross?'#ffba4999':'#ffe69150',f.cross?58:43)
  paintBeam(f,f.turn!==undefined?u**4:u)
  if(f.fork)for(const side of [-1,1])paintBeam({...polar(f,f.beam,f.fork-37),beam:f.beam+side*.43,r:f.r+37-f.fork,ascended:true},u**4)
 }
 else if(f.bell)paintPeal(f,u)
 else if(f.burn||f.wake)paintFire(f,time)
 else if(f.flash){
  sparks(f,u,f.r,f.color,f.ascended?12:6)
  flare(f,(1-u)*f.r*.72,f.color)
 }else ring(f,f.r*u,f.color)
 c.restore()
}
function paintGuard(q,ascended,screen,time){
 halo(q,ascended?43:29,ascended?gold:blue,.26)
 const tail=q.bank+Math.PI/2
 for(const side of [-1,1]){
  const engine=polar(q,q.bank,side*3.5)
  line(engine,polar(engine,tail,12+3*Math.sin(time*27)),ascended?gold:blue,2)
 }
 if(ascended){
  const tip=polar(q,tail,-15)
  for(const side of [-1,1]){
   const wing=polar(q,q.bank,side*14)
   line(tip,wing,screen?blue:gold,2)
   line(wing,polar(wing,tail,9),gold,1)
  }
  if(screen){
   c.beginPath();c.arc(q.x,q.y,17,tail+Math.PI-.97,tail+Math.PI+.97)
   c.lineWidth=4;c.strokeStyle='#78eaff88';c.stroke()
   flare(tip,5,ivory)
  }
 }
 ship(q,1,time)
}
function gallery(i=0){
 overlay('gallery','<nav><button>‹ Previous</button><button>Hear Standard</button><button>Back to Arsenal</button><button>Hear Synthesis</button><button>Next ›</button></nav>',
 [()=>gallery((i+weapons.length-1)%weapons.length),()=>globalThis.PilgrimMusic?.fire(i,false),()=>arsenal(returnMode),()=>globalThis.PilgrimMusic?.fire(i,true),()=>gallery((i+1)%weapons.length)])
 gallery.index=i
}
function compareWeapons(time){
 const i=gallery.index
 box(0,0,960,540,'#04091b')
 for(const [x,y,s] of stars)box(x,y,1,1,s>.7?'#727f9d':'#263353')
 label('ROYAL ARSENAL     ✦     '+(i+1)+' / '+weapons.length,480,38,15)
 for(let n=0;n<2;n++){
  const x=243+474*n,ascended=!!n,q={x,y:280},u=time%1.6/1.6
  label(n?'SYNTHESIS':'STANDARD',x,74,12,n?gold:blue)
  label(n?recipes[i][0]:weapons[i][0],x,107,25,ivory)
  c.save();c.beginPath();c.rect(x-222,122,444,310);c.clip()
  const burst=(a,r,extras={})=>paintRound({...polar(q,a,r),a,ascended,...extras},time)
  if(i===0){
   for(const dir of [0,Math.PI]){
    for(let j=0;j<3;j++)burst(dir,18+158*((u*3+j/3)%1))
    if(n)for(const spread of [-.18,0,.18])burst(dir+spread,18+158*((u*2)%1))
    flare(polar(q,dir,19),9+4*Math.sin(time*35),gold)
   }
  }
  if(i===1){
   const beam=(origin,a)=>paintEffect({...origin,r:340,max:1,life:1-(u*2%1),beam:a,ascended},time)
   const a=-Math.PI/2+lanceArc*(.5-Math.abs(2*u-1))
   beam(q,a)
   if(n)for(const side of [-1,1])beam(polar(q,a,60),a+side*.43)
  }
  if(i===2)for(const side of [-1,1])for(let k=-2;k<=2;k++){
   const path=v=>({x:x+side*v*239,y:q.y+k*65*Math.sin(v*2)})
   const v=(u*(n?2:1)+Math.abs(k)*.08)%1
   if(v>=.68){
    paintEffect({...path(.68),blast:true,ascended,r:rocketRadius(ascended),color:n?violet:amber,max:.32,life:1-v},time)
    continue
   }
   const trail=Array.from({length:n?16:9},(_,j)=>path(Math.max(0,v-(n?16-j:9-j)*.018)))
   paintRound({...path(v),a:angle(path(v),path(v+.01)),seek:true,trail,ascended},time)
  }
  if(i===3){
   for(let j=0;j<maxWeaponRank;j++){
    const a=j*Math.PI*2/maxWeaponRank,v=(time*.44+j*.31)%1
    paintGuard({...polar(q,a,18+112*(1-Math.abs(2*v-1))),bank:a+(v<.5?1:-1)*Math.PI/2},ascended,ascended&&v>=.5,time)
   }
   if(ascended)for(let j=-1;j<=1;j++)paintGuard({...polar(q,-Math.PI/2+j*.48,74),bank:0},true,true,time)
  }
  if(i===4){
   paintPeal({...q,r:145,ascended},u)
   if(n)for(let j=0;j<16;j++)burst(j*Math.PI/8,230*u,{shard:true})
  }
  if(i===5)for(const side of n?[-1,0,1]:[0]){
   const a=Math.PI/2+side*.48,mark=polar(q,a,105)
   const life=.91-1.6*u
   if(life>0)paintCanister({...polar(q,a,105*Math.min(1,u*1.6/.49)),a,life,ascended},time)
   else{
    paintFire({...mark,r:n?41:66,burn:1,max:2,life:2+life,ascended},time)
    if(life>-.32)sparks(mark,-life/.32,65,amber,16)
   }
  }
  if(i>=ELMO)previewArmament(i,q,u,time,ascended)
  ship({...q,bank:0},3,time)
  c.restore()
 }
 label(recipes[i][3],480,457,15)
}
function dangerZones(e){
 for(const m of e.marks){
  const remaining=clamp(m.left/m.duration,0,1)
  ring(m,m.r,remaining<.25?'#ff491c69':'#ff39312a',true)
  ring(m,m.r,red)
  ring(m,m.r*remaining,'#ffd682')
  for(let j=0;j<4;j++)line(polar(m,j*Math.PI/2,m.r-9),polar(m,j*Math.PI/2,m.r+4),ivory,2)
  label('!',m.x,m.y+7,21,ivory)
 }
}
function bossMeter(e,x,y,w,h){
 const portion=healthFraction(e)
 box(x-2,y-2,w+4,h+4,'#040612')
 box(x,y,w,h,'#452036')
 box(x,y,Math.round(w*portion),h,['#ee4865','#ff683c','#ff3828'][bossPhase(e)-1])
 box(x,y,Math.round(w*portion),2,'#ffa572')
 for(let i=1;i<=2;i++)box(x+w*i/3-1,y-1,2,h+2,ivory)
}
function bossBanner(e){
 // Keep the gatekeeper visible during its approach.
 if(270+(e.y-p.y)*zoom<147){
  box(750,101,198,68,'#05091df5')
  label(sectors[stage][1].toUpperCase(),849,120,13,gold)
  bossMeter(e,760,129,178,10)
  label('PHASE '+bossPhase(e)+'  ·  '+Math.ceil(e.hp)+' HP',849,157,12,ivory)
  return
 }
 box(212,49,536,45,'#05091df5')
 label(sectors[stage][1].toUpperCase(),224,67,14,gold,'left')
 label('PHASE '+bossPhase(e)+' / 3',480,67,12,ivory)
 label(Math.ceil(e.hp)+' / '+e.maxHp+' HP',736,67,13,ivory,'right')
 bossMeter(e,224,75,512,12)
}
function visibleAt(q,pad){
 return Math.abs(p.x-q.x)<halfViewX+pad&&Math.abs(p.y-q.y)<halfViewY+pad
}
let sparseEffects=false
function draw(){
 sparseEffects=touchMode&&shots.length+fx.length+foes.length>100
 box(0,0,960,540,'#04091b')
 skyFields.paint()
 if(p.ascension===LONGINUS&&!calmSky){
  const shaft=fx.findLast(f=>f.miracle==='sunshaft')
  if(shaft){
   c.save();c.globalAlpha=.45*clamp(1-(shaft.max-shaft.life)/.28,0,1)
   box(0,0,960,540,'#030115');c.restore()
  }
 }
 for(const [x,y,s] of stars)box(((x-p.x*s*.55)%960+960)%960,((y-p.y*s*.55)%540+540)%540,s>.94?2:1,1,s>.78?'#afc6eb':'#405176')
 const r=18+clamp(along()/finish,0,1)**2*450
 c.imageSmoothingEnabled=false
 halo({x:870+r*.46,y:260},r*1.46,blue,.25)
 c.drawImage(earth,870-r*.54,260-r,r*2,r*2)
 c.save();c.translate(480,270);c.scale(zoom,zoom);c.translate(-p.x,-p.y)
 corridor()
 if(p.order===1)paintFleet()
 for(const f of fx)if(f.wake||f.burn)paintEffect(f,t)
 if(p.gatefall)paintGatefall(p.gatefall)
 if(boss)dangerZones(boss)
 else if(p.pursuit?.marks.length)dangerZones(p.pursuit)
 for(const e of foes){
  if(e!==boss&&!visibleAt(e,110))continue
  if(e.type===3||e.captain!=null)halo(e,e.r*3.6,colors[e.type],.32)
  hostile(e)
  if(e.burningUntil>t)sparks(e,(t*2)%1,e.r*2,amber,9)
  if(e.frozenUntil>t){
   ring(e,e.r+7,'#74ecff40',true);ring(e,e.r+7,'#a4faff')
   for(const side of [-1,1])box(e.x+side*5-2,e.y-7,4,14,ivory)
  }
 }
 for(const f of fx)if(!f.wake&&!f.burn)paintEffect(f,t)
 for(const s of shots)if(!s.bad&&visibleAt(s,170))paintRound(s,t)
 for(let i=0;i<ranks[3];i++)paintGuard(p.guards?.[i]||guard(i),synthesized[3],p.guards?.[i]?.ward,t)
 if(synthesized[3]&&p.ascension!==MICHAEL)for(let i=0;i<3;i++)if(p.screen[i]<=0)paintGuard(shieldPost(i),true,true,t)
 for(const g of gems)if(Math.abs(p.x-g.x)<=halfViewX+10&&Math.abs(p.y-g.y)<=halfViewY+10)paintGem(g)
 paintRecall()
 for(const g of p.loot)if(Math.abs(g.x-p.x)<halfViewX+90&&Math.abs(g.y-p.y)<halfViewY+70)paintRelic(g)
 if(state==='sinking'){c.restore();return}
 paintArmaments()
 if(p.ascension>=THUNDERBOLT)paintMiracleShip()
 else if(p.ascension!=null)paintRegalia()
 paintExhaust()
 if(p.shield>0)ring(p,43,'#69cbff66')
 if(p.ifr<0||Math.floor(t*12)%2)ship(p,4.5)
 if(boss)bossMeter(boss,boss.x-62,boss.y-boss.r-29,124,8)
 // Draw incoming fire above friendly ships and effects.
 for(const s of shots)if(s.bad&&visibleAt(s,34))paintEnemyShot(s)
 c.restore()
 box(0,0,960,44,'#05091df2');box(0,43,960,1,'#967441')
 label(p.cycle?'✦  NG+'+p.cycle+'  ·  MARIA':'✦  SANCTA MARIA',15,26,16,gold,'left')
 for(const [i,v,col] of [[0,p.hp/p.maxHull,red],[1,p.shield/p.maxShield,blue]]){
  box(191,12+i*11,185,7,'#303551');box(191,12+i*11,185*v,7,col)
 }
 label(clock(),428,29,21,'#fff3ca')
 box(479,10,1,23,'#6d5632')
 label('WAVE '+wave,525,26,12)
 label('ARKS   '+arks.length+' / 3',620,27)
 label('LV '+level,710,27)
 box(750,17,190,8,'#303551');box(750,17,190*Math.min(1,xp/needed()),8,green)
 radar()
 relicHUD()
 if(p.clearing){
  box(267,52,426,32,'#05091df2')
  label('GATE LOCKED   ·   '+foes.length+' HOSTILE'+(foes.length===1?'':'S')+' REMAINING',480,73,15,gold)
  for(const e of foes){
   const dx=(e.x-p.x)*zoom,dy=(e.y-p.y)*zoom
   const scale=Math.max(Math.abs(dx)/455,Math.abs(dy)/202)
   if(scale<=1)continue
   const tip={x:480+dx/scale,y:270+dy/scale}
   for(const side of [-1,1])line(tip,polar(tip,angle(p,e)+Math.PI+side*.55,10),red,3)
  }
 }
 if(t<until)label(notice,480,boss?136:p.clearing?103:74,14)
 box(0,505,960,35,'#060a1e');box(0,504,960,1,gold)
 const loadout=equipped()
 for(let slot=0;slot<weaponLimit();slot++){
  const i=loadout[slot]
  label(i===undefined?'◇   Open Weapon Slot':i>=weapons.length?'✦ '+ascensions[i-weapons.length].name+' ✦':(synthesized[i]?recipes[i][0]+' ✦':weapons[i][0]+'   '+ranks[i]+'/'+maxWeaponRank),(slot+.5)*960/weaponLimit(),527,14,i===undefined?'#96a4c0':gold)
 }
 if(t<p.synthesisUntil)label('✦  Synthesis · '+p.synthesisNotice,480,445,14)
 if(boss)bossBanner(boss)
}
let endingCue=6,lastMix=-200
function scoreState(){
 if(state==='sinking')return [6,.04,false]
 if(state==='end')return [endingCue,endingCue===7?.62:.04,false]
 if(['cover','yard','settings','chronicles'].includes(state)||!p||(['slots','arsenal','gallery','codex'].includes(state)&&returnMode==='cover'))return [0,.36,false]
 const duck=!['play','draft','story'].includes(state)
 if(boss)return [11+gateStyle(),Math.min(1,.56+.13*(bossPhase(boss)-1)+foes.length/65),duck]
 if(stage===sectors.length)return [1,.24,duck]
 const exploring=nearBranch(.22,800)
 const cue=exploring||state==='story'?1:[2,3,4,8,9,10][gateStyle()]
 let density=0
 for(const e of foes)density+=clamp((860-dist(p,e))/450,0,1)
 return [cue,clamp(density/22,0,1),duck]
}
let last=0
function frame(now){
 const dt=Math.min(.05,(now-last)/1000);last=now
 if(globalThis.PilgrimMusic&&now-lastMix>=160){
  lastMix=now
  globalThis.PilgrimMusic.update(...scoreState(),now)
 }
 if(state==='cover')titleScene.frame(now)
 else if(state==='play'){tick(dt);if(state!=='sinking')draw()}
 else if(state==='sinking')wreckFrame(dt)
 else if(state==='fusion')fusionFrame(dt)
 else if(state==='gallery')compareWeapons(now/1000)
 requestAnimationFrame(frame)
}
home()
requestAnimationFrame(frame)
