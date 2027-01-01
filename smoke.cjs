// Run the classic browser script with a minimal display stub.
const fs = require('node:fs')
const vm = require('node:vm')
const assert = require('node:assert/strict')
const buttons = Array.from({length:18},()=>({}))
const ctx = new Proxy({}, {get:(target,key)=>target[key]??(()=>{})})
const el = {getContext:()=>ctx,querySelectorAll:()=>buttons}
const env = {assert, buttons, document:{querySelector:()=>el,createElement:()=>el},
  requestAnimationFrame(){},onkeydown:null,onkeyup:null,onblur:null}
const game = ['ascension.js','armory.js','atmosphere.js','miracles.js','title.js','game.js'].map(file=>fs.readFileSync(__dirname+'/'+file,'utf8')).join('\n')
vm.runInNewContext(game+`
assert.equal(state,'cover')
assert.equal(scoreState()[0],0)
start()
assert.equal(scoreState()[0],2)
t=25
assert.equal(scoreState()[0],2)
const calm=scoreState()[1]
foes=Array.from({length:25},()=>({x:p.x+100,y:p.y}))
assert.ok(scoreState()[1]>calm)
stage=1
assert.equal(scoreState()[0],3)
stage=2
assert.equal(scoreState()[0],4)
Object.assign(p,site(stage))
assert.equal(scoreState()[0],1)
boss={hp:100,maxHp:100}
assert.equal(scoreState()[0],13)
pause()
assert.ok(scoreState()[2])
end(false)
assert.equal(scoreState()[0],6)
end(true)
assert.equal(scoreState()[0],7)
home()
for(let i=0;i<weapons.length;i++){
 gallery(i)
 for(const time of [0,.13,.52,1.1,1.59])compareWeapons(time)
}
home()
const store=new Map()
const localStorage={getItem:k=>store.get(k)||null,setItem:(k,v)=>store.set(k,v)}
start()
const savedRoute=JSON.stringify(route)
slots('pause','Save')
buttons[1].onclick()
start()
slots('cover')
buttons[1].onclick()
assert.equal(state,'pause')
for(let i=0;i<sectors.length;i++){
 stage=i
 let length=0
 for(let j=1;j<=200;j++){
  const a=branch(i,(j-1)/200),b=branch(i,j/200)
  length+=dist(a,b)
  assert.ok(clearance(b)>205)
  assert.ok(lanes((i+j/200)*leg).width>=930)
 }
 assert.ok(length*2/215>60)
 Object.assign(p,site(i))
 draw()
}
collision({...p,r:6})
assert.equal(p.shield,40)
collision({...p,r:22})
assert.ok(p.shield<40)
assert.equal(JSON.stringify(route),savedRoute)

start()
for(let i=1;i<5;i++)for(let j=i+1;j<6;j++){
 start()
 ranks[i]=ranks[j]=1
 assert.deepEqual(weaponPool(),[0,i,j])
 ranks[0]=ranks[i]=ranks[j]=10
 assert.equal(weaponPool().length,0)
 xp=needed()
 upgrade()
 assert.equal(panel.innerHTML.split('class="system"').length-1,4)
 buttons[0].onclick()
 assert.equal(equipped().length,3)
}
start()
xp=needed()
upgrade(false,1,1,()=>.69)
assert.equal(panel.innerHTML.split('class="system"').length-1,4)
buttons[3].onclick()
assert.equal(systems.reduce((sum,s)=>sum+systemRank(s),0),1)
start()
for(const s of systems)improve(s)
assert.equal(p.hp,132)
assert.equal(p.shield,44)
hit(50)
assert.equal(p.hp,127.5)
assert.equal(p.shield,0)
spawn=10
gems.push({x:p.x+118,y:p.y,life:10})
tick(.01)
assert.ok(gems[0].x<p.x+118)
Object.assign(enemy(0),{x:620,y:270})
cool[0]=1.02
fire(1)
assert.ok(Math.abs(shots[0].dmg-22*1.10)<.00001)
for(const s of systems)for(let i=1;i<10;i++)improve(s)
xp=needed()
upgrade()
assert.ok(!panel.innerHTML.includes('class="system"'))
assert.equal(panel.innerHTML.split('class="weapon"').length-1,4)
start()
assert.ok(systems.every(s=>systemRank(s)===0))
start()
keys.add('d')
tick(.05)
assert.ok(p.bank>0)
keys.clear()
target={x:-100,y:0}
tick(.05)
assert.ok(p.bank<0)
ranks[3]=4
for(let i=0;i<4;i++){
 const g=guard(i)
 const forward=polar(g,g.bank-Math.PI/2,1)
 assert.ok(Math.abs((forward.x-g.x)*(g.x-p.x)+(forward.y-g.y)*(g.y-p.y))<1e-8)
}
// All sixteen ordered card-type combinations are possible on the first level.
for(let mask=0;mask<16;mask++){
 start();xp=needed()
 let slot=0
 upgrade(false,1,1,()=>(mask&(1<<slot++)) ? .7 : .699)
 const types=panel.innerHTML.match(/class="(weapon|system)"/g)
 assert.equal(types.length,4)
 for(let j=0;j<4;j++)assert.equal(types[j],mask&(1<<j)?'class="weapon"':'class="system"')
}
// Reach each opening draft through XP pickups, including a redraw at every level.
{
 const prior=starter
 for(starter=0;starter<weapons.length;starter++){
  start();spawn=90
  for(let next=2;next<=4;next++){
   gems=Array.from({length:needed()},()=>({x:p.x,y:p.y}))
   tick(.02)
   assert.equal(level,next)
   for(let attempt=0;attempt<2;attempt++){
    if(attempt)upgrade(true)
    const names=panel.innerHTML.match(/<b>[^<]+/g)
    assert.equal(new Set(names).size,4)
   }
   buttons[0].onclick()
  }
 }
 starter=prior
}
// Old saves carry ranks forward without counting Shipyard bonuses twice.
{
 start()
 const old=JSON.parse(snapshot())
 old.version=1
 delete old.p.hullRegen;delete old.p.shieldRegen
 Object.assign(old.p,{bonuses:{radius:50,power:15,maxHull:30,maxShield:15},
  radius:182,armor:3,maxShield:61,shield:51,maxHull:162,hp:142,speed:9,power:24,reach:9,area:9})
 restore(old)
 assert.ok(systems.every((s,i)=>systemRank(s)===(i<8?3:0)))
 assert.deepEqual([p.radius,p.armor,p.maxShield,p.shield,p.maxHull,p.hp,p.speed,p.power,p.reach,p.area],
  [248.2,9,91,81,234,214,30,70,30,30])
 restore(JSON.parse(snapshot()))
 assert.ok(systems.every((s,i)=>systemRank(s)===(i<8?3:0)))
 start()
 for(const s of systems)for(let i=1;i<=10;i++){
  improve(s)
  assert.equal(systemRank(s),i)
 }
 assert.deepEqual([p.radius,p.maxHull,p.maxShield,p.armor],[228,240,80,30])
 assert.deepEqual([attackRate(),weaponDamage(100),areaRadius(100),weaponRange(1)],[2,200,200,2200])
 hit(100);assert.equal(p.shield,10)
 ranks=[0,10,0,0,0,0];spawn=99
 takeRelic('volley')
 const targetShip=Object.assign(enemy(1),{x:p.x,y:p.y-100,hp:10000,frozenUntil:10})
 for(let i=0;i<20;i++)tick(.015)
 assert.equal(p.beamId,2)
 assert.equal(targetShip.hp,10000-2*585*2)
}
// Each sortie has a single impact, including across save and load.
{
 start()
 ranks=[0,0,0,1,0,0]
 const advance=()=>{t+=.02;flyGuards(.02)}
 Object.assign(enemy(1),{x:p.x+320,y:p.y,hp:1000})
 advance()
 assert.equal(p.guards[0].state,'out')
 assert.ok(Math.abs(dist(p.guards[0],guard(0))-11.8)<.001)
 restore(JSON.parse(snapshot()))
 for(let i=0;i<30&&p.guards[0].state==='out';i++)advance()
 assert.equal(p.guards[0].state,'return')
 assert.equal(foes[0].hp,956)
 restore(JSON.parse(snapshot()))
 const bystander=Object.assign(enemy(1),{x:p.x+150,y:p.y,hp:200})
 for(let i=0;i<50&&p.guards[0].state==='return';i++){p.x-=2;advance()}
 assert.equal(p.guards[0].state,'ready')
 assert.ok(dist(p,p.guards[0])<=12)
 assert.equal(bystander.hp,200)
 assert.equal(foes[0].hp,956)
 ranks[3]=2
 for(let i=0;i<15;i++)advance()
 assert.ok(p.guards.every(g=>g.state==='out'))
 assert.notEqual(p.guards[0].targetId,p.guards[1].targetId)
 foes[0].hp=0;bystander.x=p.x+halfViewX+40
 advance()
 assert.ok(p.guards.every(g=>g.state==='return'))
 for(let i=0;i<60;i++)advance()
 assert.ok(p.guards.every(g=>g.state==='ready'))
 assert.equal(bystander.hp,200)
 for(let i=1;i<=4;i++){
  start()
  ranks=[0,0,0,1,1,1];pinned=3
  let slot=0
  upgrade(true,1,1,()=>slot++===0 ? .8 : .2)
  assert.ok(panel.innerHTML.includes('<small>Weapon · Rank 2/10</small>'))
  assert.ok(panel.innerHTML.includes('<kbd>'+i+'</kbd>'))
  const weaponCount=panel.innerHTML.split('class="weapon"').length-1
  assert.equal(weaponCount,1)
  buttons[i-1].click=buttons[i-1].onclick
  onkeydown({key:String(i)})
  delete buttons[i-1].click
  assert.equal(state,'play')
  assert.equal(ranks[3],i===1?2:1)
  assert.equal(systems.reduce((sum,s)=>sum+systemRank(s),0),i>weaponCount?1:0)
 }
}
// Relics use combat time, not enemy density. Pickups stay until the gate.
{
 start()
 ranks.fill(0);spawn=1000
 assert.ok(p.dropAt>=70&&p.dropAt<=110)
 t=p.dropAt-.1
 const wreck=()=>Object.assign(enemy(1),{hp:0,x:p.x+320,y:p.y})
 wreck();tick(.01)
 assert.equal(p.loot.length,0)
 t=p.dropAt
 wreck();wreck();tick(.01)
 assert.equal(p.loot.length,1)
 assert.ok(p.dropAt-t>=70&&p.dropAt-t<=110)
 assert.equal(Array.from({length:100},(_,i)=>chooseRelic(i)).filter(k=>k==='vacuum').length,4)
 const next=p.dropAt
 gems[0].life=.001
 for(let n=0;n<1100;n++)tick(.05)
 assert.equal(gems.length,3)
 assert.equal(p.loot.length,1)
 restore(JSON.parse(snapshot()))
 assert.equal(p.dropAt,next)
 assert.equal(p.loot.length,1)
 breach()
 assert.equal(gems.length+p.loot.length,0)
 assert.equal(p.dropAt,next)
 start()
 p.hp=20;p.shield=0
 gems=[{x:7000,y:-4100},{x:-7000,y:-6000}]
 p.loot=Object.keys(relics).map(kind=>({kind,x:kind==='vacuum'?p.x:p.x+5900,y:p.y}))
 collectRelics()
 assert.equal(xp,0)
 assert.equal(p.recall.length,8)
 const far=p.recall[0]
 assert.ok(dist(recallPoint(far,t),far)<.001)
 t=1.4;p.x+=200
 advanceRecall();draw()
 assert.equal(xp,1)
 assert.ok(dist(recallPoint(p.recall[0],t),p)<200)
 restore(JSON.parse(snapshot()))
 t=1.75;advanceRecall()
 assert.equal(p.recall,undefined)
 assert.equal(xp,2)
 assert.equal(gems.length+p.loot.length,0)
 assert.equal(p.hp,80)
 assert.equal(p.shield,p.maxShield)
 assert.equal(weaponDamage(12),24)
 assert.equal(attackRate(),2)
 keys.add('d');helm(.5);keys.clear()
 assert.equal(p.vx,215*1.75)
 t=5
 restore(JSON.parse(snapshot()))
 assert.ok(active('emp')&&active('haste'))
 assert.ok(systems.every(s=>systemRank(s)===0))
 t=11.75
 assert.ok(!active('emp')&&!active('haste'))
 assert.equal(weaponDamage(12),12)
 assert.equal(attackRate(),1)
 start()
 spawn=90;ranks.fill(0)
 Object.assign(p,{y:270-gate()+350})
 navigation(.01)
 assert.ok(boss)
 const q=Object.assign(enemy(1),{x:p.x+180,y:p.y,timer:0})
 const outside=Object.assign(enemy(2),{x:p.x+empRange+5,y:p.y})
 boss.timer=0
 boss.marks=[{x:p.x,y:p.y,r:50,left:.4,duration:.4}]
 const bx=boss.x,by=boss.y
 takeRelic('emp')
 assert.ok(!outside.frozenUntil)
 for(let n=0;n<199;n++)tick(.05)
 assert.equal(q.x,p.x+180)
 assert.equal(q.timer,0)
 assert.equal(boss.x,bx);assert.equal(boss.y,by)
 assert.equal(boss.marks[0].left,.4)
 assert.equal(shots.length,0)
 tick(.05);tick(.05)
 assert.ok(boss.timer>0&&q.timer>0)
 assert.ok(boss.marks[0].left<.4)
}
// A gate cannot orphan loot already in flight, or collect it twice.
{
 start()
 p.loot=[{...p,kind:'vacuum'},{x:6900,y:-1200,kind:'haste'}]
 gems=[{x:-5000,y:-3000}]
 collectRelics()
 breach()
 assert.equal(xp,16)
 assert.ok(active('haste'))
 assert.equal(p.recall,undefined)
 advanceRecall()
 assert.equal(xp,16)
}
// Pre-relic saves initialize cleanly and keep their XP.
{
 start()
 const legacy=JSON.parse(snapshot())
 delete legacy.p.buffs;delete legacy.p.dropAt;delete legacy.p.loot
 legacy.gems=[{x:5000,y:0,life:.01}]
 restore(legacy);tick(.02)
 assert.equal(gems.length,1)
 assert.ok(p.dropAt>=70&&p.dropAt<=110)
}
// A gatekeeper kill locks out waves and repairs once, even on a wave boundary.
{
 start();ranks.fill(0);spawn=0
 p.y=270-gate()+170;navigation(0)
 p.hp=1;p.shield=0
 const runner=Object.assign(enemy(1),{x:p.x+1650,y:p.y,timer:90,passTime:99,exitAngle:0})
 const rammer=Object.assign(enemy(0),{x:p.x-340,y:p.y,spin:1,ram:true,committed:true,dive:Math.PI})
 boss.hp=0
 tick(.02)
 assert.equal(p.hp,p.maxHull);assert.equal(p.shield,p.maxShield)
 assert.ok(p.clearing&&!boss)
 assert.equal(wave,0);assert.equal(foes.length,2)
 assert.equal(runner.exitAngle,undefined)
 assert.equal(stage,0);assert.equal(warrants,0)
 draw()
 restore(JSON.parse(snapshot()));resume()
 p.hp-=10;p.shield-=10
 for(let i=0;i<20;i++)tick(.02)
 assert.ok(p.clearing&&!boss)
 assert.equal(foes.length,2)
 assert.ok(foes[0].x<p.x+1650&&foes[1].x>p.x-340)
 assert.equal(p.hp,p.maxHull-10);assert.equal(p.shield,p.maxShield-10)
 foes[0].hp=0;tick(.02)
 assert.equal(stage,0);assert.equal(foes.length,1)
 foes[0].hp=0;tick(.02)
 assert.equal(stage,1);assert.equal(warrants,1)
 assert.ok(!p.clearing&&!boss)
 assert.equal(wave,0)
 resume();spawn=0;tick(.02)
 assert.equal(wave,1)
 start();stage=sectors.length-1;Object.assign(p,world(gate()-170));navigation(0)
 boss.hp=0;spawn=0;tick(.02)
 assert.equal(stage,sectors.length)
 resume();spawn=0;tick(.02)
 assert.equal(foes.length,0)
}
// Six-gate saves stay on their own chart and defensive ranks migrate once.
{
 start()
 assert.equal(leg,12600)
 assert.equal(sectors.length,12)
 assert.equal(finish,152300)
 const legacy=JSON.parse(snapshot())
 legacy.version=3;legacy.route.length=6;legacy.stage=5
 Object.assign(legacy.p,{y:270-6*8400+270,armor:25,hullRegen:3,shieldRegen:7})
 restore(legacy)
 assert.deepEqual([leg,gate(),p.armor,p.hullRegen,p.shieldRegen],[8400,50400,15,1.2,3.5])
 restore(JSON.parse(snapshot()));resume()
 assert.equal(p.armor,15)
 navigation(0);assert.equal(boss.maxHp,22800)
 boss.hp=0;tick(.01);assert.equal(stage,6);assert.equal(p.gatefall.id,11);draw()
 resume();p.y=270-finish;tick(.01);assert.equal(state,'end')
 start();assert.equal(leg,12600)
}
// Captains alternate independently. Time, attack phase and HP survive a reload.
for(let k=0;k<3;k++){
 start();stage=phase=k;Object.assign(p,world(stage*leg));spawn=999;ranks.fill(0)
 musterCaptain()
 assert.ok(p.captainAt>=24&&p.captainAt<=30)
 for(let j=0;j<2;j++){
  t=p.captainAt-.01;musterCaptain();assert.equal(foes.length,0)
  t+=.02;musterCaptain()
  assert.ok(p.captainAt-t>=44&&p.captainAt-t<=58)
  assert.equal(foes[0].captain,2*k+j)
  Object.assign(foes[0],{x:p.x+300,y:p.y,timer:0,passTime:25})
  tick(.02);draw()
  const first=foes[0]
  assert.equal(first.exitAngle,undefined)
  assert.equal(first.salvo,1)
  assert.equal(shots.length,[6,22,12,8,6,12][first.captain])
  assert.ok(shots.every(s=>s.bad&&s.faction===k&&s.ordnance===1&&Number.isFinite(s.a+s.v)))
  const next=p.captainAt
  restore(JSON.parse(snapshot()));resume()
  assert.equal(p.captainAt,next);assert.equal(foes[0].hp,first.hp)
  t=next;musterCaptain();assert.equal(foes.length,1)
  p.captainAt=t+45;foes[0].hp=0;tick(.01)
  assert.equal(gems.length,9);gems=[];shots=[]
 }
 p.captainAt=0;p.clearing=true;musterCaptain();assert.equal(foes.length,0)
 p.clearing=false;Object.assign(p,world(gate()-160));navigation(0);musterCaptain();assert.equal(foes.length,1)
}
// Captain drops stack with the normal item clock and never replace XP.
{
 start();spawn=999;p.dropAt=0
 Object.assign(enemy(0),{x:p.x+300,y:p.y,hp:0,captain:0,rivalKill:true})
 tick(.01)
 assert.equal(gems.length,9)
 assert.equal(p.loot.filter(g=>g.kind in relics).length,1)
 assert.equal(p.dropAt,0)
 Object.assign(enemy(1),{x:p.x+300,y:p.y,hp:0})
 tick(.01)
 assert.equal(p.loot.filter(g=>g.kind in relics).length,2)
 assert.ok(p.dropAt>70)
 start();spawn=999;xp=needed();warrants=1;p.rerolls=1
 dropCaptainLoot(p,.10)
 assert.equal(p.loot.length,1)
 p.loot=[]
 dropCaptainLoot({x:p.x,y:p.y-72},.0999)
 assert.equal(p.loot.length,2)
 restore(JSON.parse(snapshot()));resume();draw()
 const before=xp
 tick(.01)
 assert.equal(state,'draft');assert.match(panel.innerHTML,/Free Upgrade/)
 buttons[4].onclick()
 assert.match(panel.innerHTML,/Free Upgrade/)
 buttons[0].onclick()
 assert.deepEqual([level,xp,warrants,p.rerolls],[1,before,1,0])
 tick(.01);assert.equal(level,2);assert.equal(state,'draft')
 start();spawn=999
 p.loot=[{x:p.x,y:p.y,kind:'vacuum'},{x:p.x+540,y:p.y,kind:'upgrade'}]
 collectRelics();draw()
 restore(JSON.parse(snapshot()));resume()
 p.loot=[{x:p.x,y:p.y,kind:'vacuum'},{x:p.x+400,y:p.y,kind:'upgrade'}]
 collectRelics();advanceRecall(true)
 assert.equal(p.freeUpgrades,2)
 for(let i=0;i<2;i++){tick(.01);assert.equal(state,'draft');buttons[0].onclick()}
 tick(.01);assert.equal(state,'play');assert.equal(level,1)
 start();spawn=999;p.clearing=true
 Object.assign(enemy(1),{x:p.x+300,y:p.y,hp:0,captain:2})
 p.loot=[{x:p.x+300,y:p.y,kind:'upgrade',captainDrop:true}]
 tick(.01)
 assert.equal(stage,1);assert.equal(xp,24);assert.match(panel.innerHTML,/Free Upgrade/)
}
// Both regeneration cards can be selected, stack in combat and respect caps.
{
 start();spawn=99
 for(const s of systems.slice(0,8))for(let j=0;j<10;j++)improve(s)
 const pickRegen=name=>{
  upgrade(true,1,1,()=>0)
  const cards=panel.innerHTML.split('<button class="system">')
  assert.equal(cards.length,3)
  buttons[cards[1].includes(name)?0:1].onclick()
 }
 pickRegen('Hull Regeneration');pickRegen('Shield Regeneration')
 assert.equal(p.hullRegen,.2);assert.equal(p.shieldRegen,.5)
 p.hp=50;p.shield=20;p.ifr=.48
 restore(JSON.parse(snapshot()));resume()
 for(let j=0;j<20;j++)tick(.05)
 assert.ok(Math.abs(p.hp-50.2)<1e-6&&Math.abs(p.shield-20.5)<1e-6)
 p.ifr=-5;tick(.05)
 assert.ok(Math.abs(p.shield-20.605)<1e-6)
 p.hp=p.maxHull-.01;p.shield=p.maxShield-.01
 tick(.05)
 assert.equal(p.hp,p.maxHull);assert.equal(p.shield,p.maxShield)
}
// A rocket stays locked, then can reverse course after death or despawn.
for(const boosted of [false,true])for(const fps of [20,60,120]){
 start()
 spawn=99;ranks=[0,0,boosted?10:1,0,0,0]
 synthesized[2]=boosted
 if(boosted)p.charge=8
 const original=Object.assign(enemy(1),{x:p.x+440,y:p.y,hp:500,frozenUntil:20})
 fire(.01)
 const missile=shots[Math.floor(shots.length/2)]
 shots=[missile];cool[2]=30
 const replacement=Object.assign(enemy(1),{x:p.x-135,y:p.y+35,hp:500,frozenUntil:20})
 for(let j=0;j<Math.round(fps*.25);j++)tick(1/fps)
 assert.equal(missile.targetId,original.guardId)
 assert.ok(missile.x>p.x+85)
 if(boosted)foes.splice(foes.indexOf(original),1)
 else original.hp=0
 tick(1/fps)
 assert.equal(missile.targetId,replacement.guardId)
 assert.ok(missile.targetId!==original.guardId)
 restore(JSON.parse(snapshot()));resume()
 assert.equal(shots[0].targetId,foes[0].guardId)
 for(let j=0;j<fps*2&&shots.length;j++)tick(1/fps)
 assert.ok(foes[0].hp<500)
 assert.equal(shots.length,0)
}
{
 start()
 const old=JSON.parse(snapshot())
 old.version=2
 old.p.bonuses={maxHull:70,maxShield:35,power:35,radius:110,thrust:65,rerolls:25}
 Object.assign(old.p,{maxHull:202,hp:180,maxShield:75,shield:50,power:45,radius:224,thrust:65,rerolls:18})
 restore(old)
 assert.deepEqual([p.maxHull,p.hp,p.maxShield,p.shield,p.power,p.radius,p.thrust,p.rerolls],[286,264,110,85,110,334,110,43])
 assert.equal(systemRank(systems[3]),1)
 assert.equal(systemRank(systems[5]),1)
 restore(JSON.parse(snapshot()))
 assert.equal(p.rerolls,43)
 assert.equal(p.maxHull,286)
}
{
 start()
 ranks.fill(0);ranks[0]=1
 assert.ok(pairingHint(1,true).includes('match · Royal Culverins'))
 assert.ok(pairingHint(1,false).includes('Cathedral Bells'))
 assert.ok(pairingHint(ELMO,true).includes('Royal Longbow'))
 pinned=1;upgrade(true,1,1,()=>1)
 assert.ok(panel.innerHTML.includes('Ascension match · Royal Culverins'))
}
// Capacity ranks use launch stats and preserve damage even at fractional steps.
for(let yard=0;yard<=25;yard++){
 start()
 const old=JSON.parse(snapshot())
 old.version=4
 const hull=120+projectBonus(0,yard),shield=40+projectBonus(1,yard)
 Object.assign(old.p.bonuses,{maxHull:hull-120,maxShield:shield-40})
 Object.assign(old.p,{maxHull:hull+36,hp:hull+13,maxShield:shield+12,shield:shield-2})
 restore(old)
 for(let rank=3;rank<=10;rank++){
  for(const [id,base,key,pool,missing] of [[2,shield,'maxShield','shield',14],[3,hull,'maxHull','hp',23]]){
   assert.equal(systemRank(systems[id]),rank)
   assert.equal(p[key],Math.round(base*(10+rank)/10))
   assert.equal(p[pool],p[key]-missing)
   if(rank<10)improve(systems[id])
  }
  if(rank===6)restore(JSON.parse(snapshot()))
 }
 assert.equal(p.maxHull,hull*2)
 assert.equal(p.maxShield,shield*2)
}
{
 start()
 for(const s of systems)if(!s[6])for(let n=0;n<10;n++)improve(s)
 upgrade(true,1,1,()=>0)
 assert.ok(panel.innerHTML.includes('+10% of starting maximum'))
 assert.ok(panel.innerHTML.includes('40 → 44'))
 assert.ok(panel.innerHTML.includes('120 HP → 132 HP'))
}
// A rocket hits once, splashes nearby hulls, and leaves distant ships untouched.
for(const high of [false,true]){
 start()
 spawn=99;ranks.fill(0);synthesized[2]=high
 const origin=polar(p,0,240)
 const targets=[0,35,65,90].map(offset=>Object.assign(enemy(1),{
  x:origin.x,y:origin.y+offset,hp:200,frozenUntil:10
 }))
 shoot(origin,0,430,50,amber,1,{seek:true,bearing:0})
 tick(.02);draw()
 assert.deepEqual(targets.map(e=>e.hp),[150,180,high?180:200,200])
 assert.equal(fx.find(f=>f.blast).r,high?62:46)
 tick(.02)
 assert.equal(targets[1].hp,180)
}
// Side batteries must ignore the bow, stern and out-of-range contacts.
start()
const place=(a,d)=>Object.assign(enemy(1),polar(p,a,d),{hp:1000,timer:99})
place(-Math.PI/2,85);place(Math.PI/2,90);place(0,341)
fire(.01)
assert.equal(shots.length,0)
place(0,310);place(Math.PI,210)
fire(.01)
assert.equal(shots.length,2)
assert.ok(shots[0].x>p.x&&shots[1].x<p.x)
assert.ok(cool[0]<.2)
assert.ok(shots.every(s=>Math.abs(dist(s,p)+s.life*s.v-340)<.001))
shots=[];cool[0]=0;synthesized[0]=true;p.salvos=2
fire(.01)
assert.equal(shots.length,8)
assert.ok(shots.every(s=>covers(0,s.a)))
start()
p.bank=Math.PI/2
ranks=[0,1,0,0,0,0]
const out=place(0,1101),flank=place(Math.PI/2,100),far=place(0,1050)
fire(.01)
assert.ok(far.hp<1000&&out.hp===1000&&flank.hp===1000)
assert.equal(fx[0].x,p.x+37)
assert.equal(fx[0].r,1063)
assert.equal(halfViewX,900)
start()
spawn=99
ranks=[0,0,0,0,0,1]
place(Math.PI/2,441)
fire(.01)
assert.equal(shots.length,0)
const mark=place(Math.PI/2,270)
fire(.01)
assert.ok(shots[0].canister)
foes=[]
for(let i=0;i<12;i++)tick(.05)
assert.ok(dist(shots[0],mark)<.001)
assert.ok(!fx.some(f=>f.burn))
restore(JSON.parse(snapshot()))
resume()
for(let i=0;i<6;i++)tick(.05)
assert.equal(shots.length,1)
tick(.05)
assert.equal(shots.length,0)
assert.equal(fx.filter(f=>f.burn).length,1)
assert.ok(dist(fx.find(f=>f.burn),mark)<.001)
// Range and area use separate ranks and preserve existing Synthesis requirements.
{
 start()
 const old=JSON.parse(snapshot())
 delete old.p.reach;delete old.p.area
 restore(old);resume()
 assert.equal(p.reach+p.area,0)
 for(let i=0;i<10;i++)improve(systems[6])
 assert.equal(weaponRange(0),680)
 assert.equal(areaRadius(100),100)
 place(0,420);fire(.01)
 assert.ok(Math.abs(shots[0].life*820+22-680)<.001)
 ranks=[0,10,0,0,0,0];synthesized[1]=true
 foes=[];shots=[];fx=[];spawn=99
 const distant=place(-Math.PI/2,1400)
 tick(.01);draw()
 assert.ok(distant.hp<1000)
 assert.equal(fx.find(f=>f.beam!==undefined).r,2163)
 for(let i=0;i<10;i++)improve(systems[7])
 restore(JSON.parse(snapshot()));resume()
 assert.equal(p.area,100)
 assert.equal(p.reach,100)
 assert.equal(p.radius,114)
 foes=[];fx=[];shots=[]
 ranks=[0,0,0,0,1,0]
 const edge=place(0,155)
 fire(.01)
 assert.ok(edge.hp<1000)
 assert.equal(fx[0].r,250)
 rocketBlast(p,null,true,50)
 assert.equal(fx.at(-1).r,62*2)
 ranks=[0,0,0,0,0,1];foes=[]
 place(Math.PI/2,550);fire(.01)
 assert.ok(shots[0].canister)
 foes=[]
 for(let i=0;i<30;i++)tick(.05)
 assert.equal(fx.find(f=>f.burn).r,98*2)
}
// Sweep damage follows the visible arc and persists across save/load.
for(const fps of [20,60,120]){
 start()
 ranks=[0,1,0,0,0,0]
 const bow=-Math.PI/2
 place(bow,240);place(bow+.14,760);place(bow-.13,740)
 fire(0)
 assert.deepEqual(foes.map(e=>e.hp),[865,1000,1000])
 for(let frame=1;frame<=fps*.4;frame++){
  if(frame===Math.round(fps*.2))restore(JSON.parse(snapshot()))
  fire(1/fps)
  fx=fx.filter(f=>(f.life-=1/fps)>0)
 }
 assert.deepEqual(foes.map(e=>e.hp),[865,865,1000])
 cool[1]=0;fire(0)
 assert.ok(fx.at(-1).turn<0)
}
{
 start()
 ranks=[0,10,0,0,0,0];synthesized[1]=true
 const first=place(-Math.PI/2,200)
 const branch=Object.assign(enemy(1),polar(first,-Math.PI/2+.43,440),{hp:1000})
 fire(0)
 assert.equal(first.hp,415);assert.equal(branch.hp,600)
 start()
 ranks=[0,0,0,0,0,10];synthesized[5]=true
 place(Math.PI/2,340);fire(.01)
 assert.equal(shots.length,3)
 assert.ok(shots.every(s=>s.canister&&covers(5,s.a)))
 start()
 ranks=[0,0,0,0,10,0];synthesized[4]=true
 shoot(polar(p,0,110),Math.PI,99,10,red,1,{bad:true})
 fire(.01)
 assert.ok(shots[0].shard&&Math.cos(shots[0].a)>.99)
 start()
 ranks=[0,0,10,0,0,0];synthesized[2]=true;p.charge=8
 place(0,340);fire(.01)
 assert.ok(shots.length&&shots.every(s=>s.seek&&s.v===620))
 for(let i=0;i<6;i++){
  resume();stage=i;boss=enemy(3);boss.maxHp=boss.hp
  assert.equal(scoreState()[0],11+gateStyle())
  hostile(boss);gallery(i);compareWeapons(.6);compareWeapons(1.2)
 }
}
// Measure the exhaust before rotation at different thrusts and times.
{
 start()
 const sparks=[]
 c.fillRect=(x,y,w,h)=>sparks.push([x+w/2,y,w,h])
 for(const speed of [0,215,325])for(const now of [.03,.44,1.7,12.93]){
  p.vx=speed;t=now;sparks.length=0;paintExhaust()
  assert.equal(sparks.length,18)
  for(let i=0;i<sparks.length;i+=2){
   const [x,y,w,h]=sparks[i],other=sparks[i+1]
   assert.ok(Math.abs(x+other[0])<1e-8)
   assert.deepEqual([y,w,h],other.slice(1))
  }
 }
 delete c.fillRect
}
// Inertia and braking should feel the same at different frame rates.
for(const fps of [30,60,120]){
 start()
 keys.add('d')
 for(let i=0;i<fps;i++)helm(1/fps)
 assert.equal(p.vx,215)
 const moving=snapshot(),origin=p.x
 keys.clear()
 for(let i=0;i<fps;i++)helm(1/fps)
 assert.ok(Math.abs(p.x-origin-83.85)<.001)
 restore(JSON.parse(moving))
 resume()
 keys.add(' ')
 for(let i=0;i<fps;i++)helm(1/fps)
 assert.ok(Math.abs(p.x-origin-15.05)<.001)
 assert.equal(p.vx,0)
 restore(JSON.parse(moving))
 resume()
 keys.add('a')
 helm(.05)
 assert.ok(p.vx>0&&p.vx<215)
 for(let i=0;i<fps;i++)helm(1/fps)
 assert.equal(p.vx,-215)
}
start()
p.y=270-gate()+47
p.vy=-215
keys.add('w')
helm(.05)
assert.equal(p.vy,0)
assert.equal(p.y,270-gate()+46)
// The bell leaves friendly fire and distant shots intact.
start()
spawn=10
ranks=[0,0,0,0,10,0]
const stunnedShip=Object.assign(enemy(1),{x:p.x+140,y:p.y,hp:200,timer:0,formation:0})
shoot(p,0,0,1,red,5,{bad:true})
shoot({x:p.x+226,y:p.y},0,0,1,red,5,{bad:true})
shoot(p,0,0,1,gold,5)
fire(.01)
assert.equal(shots.length,2)
assert.equal(stunnedShip.hp,154)
for(let i=0;i<18;i++)tick(.05)
assert.ok(stunnedShip.stun>0&&stunnedShip.x-p.x>176&&stunnedShip.x-p.x<178)
assert.equal(stunnedShip.timer,0)
tick(.05);tick(.05);tick(.05)
assert.ok(stunnedShip.timer>0)
const gatekeeper=enemy(3)
bellStrike(gatekeeper,10)
assert.ok(!gatekeeper.stun)
start()
ranks[4]=6
synthesized[4]=true
const prior=JSON.parse(snapshot())
delete prior.p.vx;delete prior.p.vy
restore(prior)
assert.equal(ranks[4],10)
assert.ok(synthesized[4]&&p.vx===0&&p.vy===0)
// Stationary targets should be circled, not rammed by gunships.
for(let k=0;k<3;k++){
 start()
 const gun=enemy(k)
 flightPlan(gun,1,1)
 assert.equal(gun.ram,false)
 Object.assign(gun,{x:p.x+gun.range,y:p.y})
 for(let frame=0;frame<60;frame++)flyBy(gun,p,{x:0,y:0},1/60)
 assert.ok(gun.y>p.y+75)
 assert.ok(Math.abs(dist(gun,p)-gun.range)<30)
 gun.passTime=14
 flyBy(gun,p,{x:0,y:0},.02)
 assert.ok(Number.isFinite(gun.exitAngle))
}
start()
sendWave()
assert.equal(foes.filter(e=>e.ram).length,1)
const rammer=foes.find(e=>e.ram)
Object.assign(rammer,{x:p.x,y:p.y-100})
flyBy(rammer,p,{x:0,y:0},.02)
const dive=rammer.a
p.x+=100
flyBy(rammer,p,{x:0,y:0},.02)
assert.equal(rammer.a,dive)
start()
for(const w of [0,2,4]){
 phase=w/2
 wave=w
 foes=[]
 sendWave()
 const k=w/2
 assert.ok(foes.every(e=>e.type===k))
 assert.equal(new Set(foes.map(e=>e.y)).size,[3,2,2][k])
 if(k===2)assert.equal(foes[0].timer,foes[2].timer)
}
draw()
start()
for(let k=0;k<3;k++){
 start()
 stage=phase=k
 sendWave()
 assert.ok(!foes.some(e=>e.special))
 t+=28
 foes=[]
 sendWave()
 const unit=foes.find(e=>e.special)
 assert.ok(unit)
 foes=[unit]
 unit.timer=0
 Object.assign(unit,{x:p.x+300,y:p.y,formation:0})
 tick(.01)
 assert.equal(shots.filter(s=>s.bad).length,[2,10,1][k])
 draw()
}
start()
t=140
stage=phase=3
spawn=10
const drone=enemy(1),mate=enemy(1),shipTarget=enemy(2)
for(const e of foes)Object.assign(e,{x:100,y:100,formation:0})
shipTarget.x=115
assert.equal(chooseTarget(drone),shipTarget)
assert.equal(chooseTarget(shipTarget).faction,1)
shoot(drone,0,0,999,red,1,{bad:true,faction:1})
tick(.01)
assert.ok(foes.includes(mate)&&foes.includes(drone))
assert.ok(!foes.includes(shipTarget))
assert.equal(kills,0)
assert.ok(gems.some(g=>!g.name))
assert.equal(chooseTarget(drone),p)
start()
pause()
assert.equal(state,'pause')
resume()
// Meeting prerequisites never spends a warrant without a card choice.
ranks[0]=9
p.speed=30
warrants=1
pinned=0
xp=needed()
upgrade(false,1,1,()=>.8)
buttons[0].onclick()
assert.ok(eligible(0)&&!synthesized[0]&&warrants===1)
start()
ranks[4]=10
warrants=1
discover()
assert.ok(eligible(4)&&!synthesized[4]&&warrants===1)
start()
ranks[0]=ranks[1]=10
p.speed=p.power=30
pinned=1
warrants=1
restore(JSON.parse(snapshot()))
assert.ok(!synthesized[1]&&!synthesized[0]&&warrants===1)
upgrade(true,.25)
assert.ok(!panel.innerHTML.includes('class="synthesis"'))
upgrade(true,.249)
assert.equal(panel.innerHTML.split('class="synthesis"').length-1,1)
assert.ok(panel.innerHTML.includes(recipes[1][0]))
buttons[3].onclick()
assert.ok(warrants===1&&!synthesized[1])
upgrade(true,0)
buttons[0].onclick()
assert.ok(synthesized[1]&&!synthesized[0]&&warrants===0)
restore(JSON.parse(snapshot()))
assert.ok(synthesized[1]&&pinned===-1)
upgrade(true,0)
assert.ok(!panel.innerHTML.includes('class="synthesis"'))
breach()
assert.ok(!synthesized[0]&&warrants===1)
start()
assert.ok(!covers(0,-Math.PI/2)&&covers(0,0)&&covers(0,Math.PI)&&!covers(0,Math.PI/2))
assert.ok(covers(2,0)&&!covers(2,-Math.PI/2))
assert.ok(covers(5,Math.PI/2)&&!covers(5,-Math.PI/2))
for(let i=0;i<weapons.length;i++){
 start()
 ranks[i]=10
 const s=systems[recipes[i][1]]
 improve(s);improve(s)
 assert.ok(!eligible(i))
 improve(s)
 assert.ok(eligible(i))
 assert.ok(!synthesized[i])
 breach()
 assert.ok(!synthesized[i]&&warrants===1)
 xp=needed()
 upgrade(false,.12)
 assert.ok(panel.innerHTML.includes('class="synthesis"'))
 assert.ok(panel.innerHTML.includes(recipes[i][0]))
 buttons[0].onclick()
 assert.ok(synthesized[i]&&warrants===0)
 const q=enemy(0)
 Object.assign(q,polar(p,[Math.PI/2,0,Math.PI/2,0,0,Math.PI,0,0,0,Math.PI/2][i]-Math.PI/2,120))
 fire(.01)
 draw()
 arsenal('pause')
 assert.match(panel.innerHTML,/Synthesized/)
}
start()
for(let i=0;i<sectors.length;i++){
 xp=0
 assert.equal(stage,i)
 Object.assign(p,site(i))
 tick(.01)
 assert.equal(state,'story')
 resume()
 tick(.01)
 assert.equal(discoveries.length,i+1)
 Object.assign(p,world(gate()-47))
 keys.add('w')
 tick(.05)
 assert.ok(along()<=gate()-46+1e-6)
 assert.equal(boss.type,3)
 assert.equal(boss.maxHp,sectors[i][3])
 const old=JSON.parse(snapshot())
 const priorBoss=old.foes[old.boss]
 delete priorBoss.maxHp
 delete priorBoss.marks
 priorBoss.hp=[760,1550,2400,3650,5100,7000][gateStyle()]/2
 restore(old)
 assert.equal(healthFraction(boss),.5)
 assert.equal(bossPhase(boss),2)
 resume()
 boss.hp=boss.maxHp
 assert.equal(bossPhase(boss),1)
 boss.specialTimer=0
 bombard(boss,.01,{x:0,y:0})
 assert.ok(boss.marks.length)
 draw()
 const oldShield=p.shield
 const startX=p.x
 p.x+=750
 bombard(boss,2,{x:0,y:0})
 assert.equal(p.shield,oldShield)
 p.x=startX
 boss.hp=boss.maxHp*.2
 assert.equal(bossPhase(boss),3)
 boss.specialTimer=0
 bombard(boss,.01,{x:0,y:0})
 restore(JSON.parse(snapshot()))
 assert.ok(boss.marks.length)
 resume()
 p.ifr=0
 bombard(boss,2,{x:0,y:0})
 assert.ok(p.shield<oldShield)
 boss.hp=boss.maxHp
 boss.timer=0
 tick(.02)
 assert.ok(boss.salvo>0,JSON.stringify([i,state,p.hp,boss.hp]))
 shoot(p,0,10,10,gold,1,{pierce:new Set([boss])})
 const saved=snapshot()
 restore(JSON.parse(saved))
 assert.equal(state,'pause')
 assert.ok(foes.includes(boss))
 assert.ok(shots.at(-1).pierce.has(boss))
 assert.equal(discoveries.length,i+1)
 resume()
 boss.hp=0
 tick(.01)
 assert.equal(stage,i+1)
 assert.equal(warrants,i+1)
 assert.equal(p.gatefall.id,i)
 assert.equal(state,'play')
 restore(JSON.parse(snapshot()));resume()
 for(const u of [0,.12,.28,.53,.71,.93]){
  t=p.gatefall.at+u*fallTime
  draw()
 }
 t=p.gatefall.at+fallTime
 tick(.01)
 assert.ok(!p.gatefall)
 if(state==='draft')buttons[0].onclick()
}
assert.equal(arks.length,3)
const legacy=JSON.parse(snapshot())
legacy.arks=['old ark']
restore(legacy)
assert.deepEqual(arks,['The Reef Ark','The Ironwood Ark','The Deep Ark'])
resume()
Object.assign(p,world(finish))
tick(.01)
assert.match(panel.innerHTML,/King Has Returned/)
start()
p.hp=0
tick(.01)
assert.equal(state,'sinking')
assert.equal(scoreState()[0],6)
const finalClock=t,finalCrowns=fleet.crowns
for(let i=0;i<52;i++)wreckFrame(.05)
assert.equal(state,'sinking')
assert.ok(!panel.innerHTML.includes('Has Fallen'))
wreckFrame(.06)
assert.equal(t,finalClock)
assert.equal(fleet.crowns,finalCrowns)
assert.equal(state,'end')
assert.match(panel.innerHTML,/Has Fallen/)
// The shipyard persists independently from combat saves.
store.clear()
fleet=null
temporary=false
start()
kills=10
const beforePurchase=snapshot()
assert.equal(potential(),1)
end(false)
assert.equal(fleet.crowns,1)
shipyard()
panel.scrollTop=127
buttons[0].onclick()
assert.equal(panel.scrollTop,127)
assert.equal(fleet.crowns,0)
assert.equal(purchase(0),false)
fleet=null
start()
assert.equal(p.maxHull,132)
assert.equal(systemRank(systems[3]),0)
restore(JSON.parse(beforePurchase))
assert.equal(p.maxHull,120)
assert.equal(potential(),0)
assert.equal(settle(false).gain,0)
kills=100
stage=1
discoveries=[0]
assert.equal(settle(false).gain,7)
assert.equal(fleet.kills,100)
assert.ok(orders.every(o=>o[3](fleet)))
assert.equal(purchase(5),true)
shipyard()
buttons[6].onclick()
start()
assert.equal(ranks[starter],4)
xp=needed()
upgrade()
const previousXP=xp
buttons[4].onclick()
assert.equal(xp,previousXP)
assert.equal(level,2)
assert.equal(p.rerolls,1)
shipyard()
buttons[7].onclick()
start()
assert.equal(p.order,1)
const beacon=distress()
assert.ok(clearance(beacon)>300)
draw()
Object.assign(p,beacon)
tick(.02)
assert.equal(p.escorts.length,1)
assert.equal(distress(),null)
const incoming={x:p.x+90,y:p.y,a:Math.PI,bad:true,dmg:10,v:100,life:2}
shots=[{...incoming},{...incoming,a:0}]
tick(.02);draw()
assert.equal(shots.length,1)
assert.equal(shots[0].a,0)
assert.ok(!interceptShot(incoming))
restore(JSON.parse(snapshot()));resume()
assert.equal(distress(),null)
assert.ok(!interceptShot(incoming))
t+=4.1
assert.ok(interceptShot(incoming))
discover()
assert.equal(xp,0)
resume();breach()
assert.ok(distress())
Object.assign(p,distress());flyFleet(.1)
assert.equal(p.escorts.length,2)
draw()
shipyard()
buttons[8].onclick()
start()
p.hp=0
tick(.01)
assert.equal(p.hp,30)
assert.equal(p.reserve,false)
assert.equal(state,'play')
p.hp=0
tick(.01)
assert.equal(state,'sinking')
wreckFrame(2.7)
assert.equal(state,'end')
fleet.crowns=10000
saveFleet()
for(let i=0;i<6;i++){
 while(fleet.levels[i]<5)assert.ok(purchase(i))
 assert.equal(fleet.levels[i],5)
}
start()
assert.equal(p.maxHull,180)
assert.equal(p.maxShield,70)
assert.equal(p.thrust,50)
assert.equal(p.power,40)
assert.equal(p.radius,214)
assert.equal(p.rerolls,10)
for(let i=0;i<6;i++){
 while(purchase(i)){}
 assert.equal(fleet.levels[i],25)
 const balance=fleet.crowns
 assert.equal(purchase(i),false)
 assert.equal(fleet.crowns,balance)
}
shipyard()
assert.ok(panel.innerHTML.includes('Rank 25/25'))
start()
assert.deepEqual([p.maxHull,p.maxShield,p.thrust,p.power,p.radius,p.rerolls],[260,110,110,100,334,50])
assert.ok(systems.every(s=>systemRank(s)===0))
// Fusion only spends its two parent slots. A third weapon survives.
for(let id=0;id<ascensions.length;id++){
 start()
 spawn=99;ranks.fill(0)
 const a=ascensions[id],third=ranks.findIndex((r,i)=>!a.pair.includes(i))
 ranks[third]=2
 for(const i of a.pair){ranks[i]=10;synthesized[i]=true}
 assert.equal(equipped().length,3)
 upgrade(true,1,.15)
 assert.ok(!panel.innerHTML.includes('class="ascension"'))
 upgrade(true,1,.1499)
 assert.ok(panel.innerHTML.includes('class="ascension"'))
 buttons[0].onclick()
 assert.equal(state,'fusion')
 assert.equal(warrants,0)
 assert.ok(forged.has(id))
 assert.equal(equipped().length,2)
 assert.equal(ranks[third],2)
 assert.ok(weaponPool().some(i=>!ranks[i]))
 assert.equal(availableAscensions().length,0)
 fusionFrame(2.7)
 assert.equal(state,'play')
 ranks[third]=0
 for(let i=0;i<12;i++)Object.assign(enemy(1),polar(p,i*Math.PI/6,180),{hp:1e6,frozenUntil:99})
 collectXP(8);xp=0
 shoot(polar(p,0,122),Math.PI,60,4,red,5,{bad:true})
 let fired=false
 for(let j=0;j<115;j++){
  tick(.035)
  if(j%5===0)draw()
  if(j===28){restore(JSON.parse(snapshot()));resume()}
  assert.equal(p.ascension,id)
  assert.ok(foes.every(e=>Number.isFinite(e.hp)))
  fired||=id>=THUNDERBOLT?p.divine.serial>0:[fx.some(f=>f.cross),shots.some(s=>s.divine===HOST),fx.some(f=>f.wings!==undefined),
    fx.some(f=>f.eruption),fx.some(f=>f.ember),shots.some(s=>s.divine===WALL)][id]
 }
 assert.ok(fired,a.name)
 assert.ok(foes.some(e=>e.hp<1e6))
}
codex()
assert.ok(panel.innerHTML.includes('15 / 15 discovered'))
// Victory carries the equipped build and permanent bonuses onto a fresh chart.
{
 level=35;xp=12;warrants=3;improve(systems[7]);p.hp=41
 p.buffs.might=t+10
 const oldRoute=voyageKey(),oldArea=p.area,loadout=equipped()
 stage=sectors.length
 end(true)
 assert.ok(panel.innerHTML.includes('New Game +'))
 buttons[2].onclick()
 assert.equal(p.cycle,1)
 assert.notEqual(voyageKey(),oldRoute)
 assert.equal(p.hp,p.maxHull)
 assert.equal(p.shield,p.maxShield)
 assert.ok(!active('might'))
 assert.equal(p.area,oldArea)
 assert.equal(level,35);assert.equal(xp,12);assert.equal(warrants,3)
 assert.deepEqual(equipped(),loadout)
 assert.equal(p.ascension,loadout[0]-weapons.length)
 assert.equal(enemy(0).hp,88)
 assert.ok(pressure()>2.5)
 p.y=270-gate()+300;navigation(.01)
 assert.equal(boss.maxHp,sectors[0][3]*6)
 restore(JSON.parse(snapshot()));resume()
 assert.equal(p.cycle,1)
 end(true);buttons[2].onclick()
 assert.equal(p.cycle,2)
 end(false)
 assert.ok(!panel.innerHTML.includes('New Game +'))
 start()
 assert.equal(p.cycle,0)
 assert.equal(p.ascension,undefined)
 assert.equal(enemy(0).hp,11)
}

{
 store.clear();fleet=null;temporary=false;starter=0;start()
 const old=JSON.parse(snapshot())
 old.ranks.length=old.cool.length=old.evolved.length=6
 delete old.p.extraSlot
 fleet.crowns=999;saveFleet()
 assert.equal(unlockBattery(),false)
 fleet.crowns=1000;saveFleet();shipyard();buttons[9].onclick()
 assert.equal(fleetRecord().crowns,0)
 assert.equal(fleetRecord().extraSlot,true)
 fleet.crowns=1000;saveFleet()
 assert.equal(unlockBattery(),false)
 assert.equal(fleetRecord().crowns,1000)
 restore(old)
 assert.equal(weaponLimit(),3)
 for(const list of [ranks,cool,synthesized])assert.equal(list.length,10)
 start()
 assert.equal(weaponLimit(),4)
 ranks.fill(0);ranks[6]=ranks[7]=ranks[8]=1
 assert.ok(weaponPool().includes(9))
 ranks[9]=1
 assert.ok(!weaponPool().includes(0))
 restore(JSON.parse(snapshot()));draw()
 assert.equal(equipped().length,4)
 end(true);buttons[2].onclick()
 assert.equal(weaponLimit(),4)
 assert.equal(equipped().length,4)
 const mount=id=>{start();spawn=999;ranks.fill(0);ranks[id]=10;synthesized[id]=true}
 const dummy=(x,y)=>Object.assign(enemy(1),{x:p.x+x,y:p.y+y,hp:10000,frozenUntil:t+20})
 mount(ELMO)
 dummy(0,-160);dummy(-170,-160);dummy(170,-160);dummy(0,330)
 fire(.01);draw()
 assert.equal(foes.filter(e=>e.hp<10000).length,3)
 assert.equal(fx.filter(f=>f.arcEnd).length,3)
 mount(BOW)
 dummy(0,-150).captain=0;dummy(0,-250)
 fire(.5);p.bank=.3;fire(.01)
 assert.ok(p.draw<.1)
 p.bank=0;fire(1)
 assert.ok(shots[0].arrow)
 restore(JSON.parse(snapshot()));state='play'
 for(let n=0;n<5;n++)tick(.04)
 assert.ok(foes[1].hp<10000)
 assert.equal(10000-foes[0].hp,3*(10000-foes[1].hp))
 // Both versions should cover the full bow arc at any heading.
 for(const high of [false,true])for(const side of [-1,1])for(const degrees of [59,60,61]){
  mount(MARTYR);synthesized[MARTYR]=high
  p.bank=side*2.6
  const a=p.bank-Math.PI/2+side*degrees*Math.PI/180
  const incoming={...polar(p,a,75),a:a+Math.PI}
  assert.equal(covers(MARTYR,a),degrees<=60)
  assert.equal(absorbRound({...incoming,a}),false)
  assert.equal(absorbRound(incoming),degrees<=60)
  const ship=Object.assign(dummy(0,0),polar(p,a,155))
  p.wardPower=1;fire(.01)
  assert.equal(ship.hp<10000,degrees<=60)
 }
 mount(MARTYR)
 dummy(0,-140);dummy(0,-280);dummy(140,0)
 assert.ok(!absorbRound({x:p.x,y:p.y+80,a:-Math.PI/2}))
 assert.ok(absorbRound({x:p.x,y:p.y-80,a:Math.PI/2}))
 fire(.01);draw()
 assert.equal(foes.filter(e=>e.hp<10000).length,2)
 mount(IRONS)
 dummy(240,0).frozenUntil=0;dummy(-240,0).frozenUntil=0
 fire(.01);restore(JSON.parse(snapshot()));draw()
 haulLines(.05)
 assert.ok(dist(p,foes[0])<240)
 foes[0].hp-=100;shareChainDamage();shareChainDamage()
 assert.equal(foes[1].hp,9968)
 dummy(115,0);t+=.2;haulLines(.2)
 assert.ok(foes[2].hp<10000)
 for(const id of [ELMO,BOW,MARTYR,IRONS]){
  mount(id)
  const target=dummy(id===IRONS?275:0,id===IRONS?0:-300)
  target.frozenUntil=0;flightPlan(target,1,1)
  if(id===BOW)p.draw=.99
  if(id===MARTYR)p.wardPower=1
  for(let n=0;n<32;n++)tick(1/60)
  assert.ok(target.hp<10000,weapons[id][0])
  draw()
 }
}
// Each bearing preserves course geometry, controls and the gate plane.
{
 start()
 assert.equal(route[0].bearing,0)
 for(let i=1;i<route.length;i++){
  const turn=(route[i].bearing-route[i-1].bearing+8)%8
  assert.ok([1,2,6,7].includes(turn))
 }
 for(let b=0;b<8;b++){
  start();stage=1;route[stage].bearing=b
  const v=leg+4900,q=world(v,-634)
  assert.ok(Math.abs(along(q)-v)<.00001&&Math.abs(across(q)+634)<.00001)
  Object.assign(p,world(gate()-47))
  target={x:world(gate()+100).x-p.x,y:world(gate()+100).y-p.y}
  for(let j=0;j<10;j++)helm(.05)
  assert.ok(Math.abs(along()-gate()+46)<.00001)
  navigation(0);assert.ok(boss)
  const dest=site(stage)
  restore(JSON.parse(snapshot()))
  assert.ok(dist(dest,site(stage))<.001)
 }
}
// Fly a whole chart using the helm, including each outbound and return leg.
{
 start()
 const steer=(q,reach=55)=>{
  for(let n=0;dist(q,p)>reach;n++){
   assert.ok(n<400)
   target={x:q.x-p.x,y:q.y-p.y}
   t+=.05;helm(.05);inside=clearance(p)>0;pursuit(.05)
   assert.ok(inside)
   if(stage===sectors.length)assert.ok(!p.pursuit)
   else assert.equal(p.pursuit.tier,0)
  }
 }
 for(let i=0;i<sectors.length;i++){
  const fork=(i+route[i].offset)*leg
  for(let d=i*leg;d<fork;d+=300)steer(coursePoint(d))
  for(let j=0;j<=60;j++)steer(branch(i,j/60),38)
  for(let j=60;j>=0;j--)steer(branch(i,j/60),38)
  for(let d=fork;d<gate()-100;d+=300)steer(coursePoint(d))
  steer(world(gate()-120))
  navigation(0);assert.ok(boss)
  breach();assert.ok(!p.pursuit)
 }
 steer(world(finish))
 assert.ok(dist(p,world(finish))<95)
}
// A stalled fleet gets warnings, a local strike pattern and single-faction waves.
for(let k=0;k<3;k++){
 start();stage=phase=k;Object.assign(p,coursePoint(stage*leg))
 for(let j=0;j<40;j++)pursuit(1)
 assert.equal(p.pursuit.warning,5);assert.equal(foes.length,0)
 restore(JSON.parse(snapshot()));resume()
 for(let j=0;j<5;j++)pursuit(1)
 assert.equal(p.pursuit.tier,1)
 assert.equal(p.pursuit.marks.length,[3,5,3][k])
 assert.equal(foes.length,6)
 assert.ok(foes.every(e=>e.type===k&&e.hunter===1))
 draw()
 const shield=p.shield
 restore(JSON.parse(snapshot()));resume()
 pursuit(1)
 assert.equal(p.shield,shield-34)
 Object.assign(p,coursePoint(stage*leg+500));pursuit(.01)
 assert.equal(p.pursuit.tier,0);assert.equal(p.pursuit.marks.length,0)
 for(let j=0;j<121;j++){
  Object.assign(p,coursePoint(stage*leg+(j%2)*500))
  pursuit(1)
 }
 assert.equal(p.pursuit.tier,4)
 assert.ok(foes.some(e=>e.hunter===4))
 takeRelic('emp');pursuit(.1);assert.equal(p.pursuit.marks.length,0)
 boss=enemy(3);pursuit(.1);assert.ok(!p.pursuit)
 boss=null;p.clearing=true;pursuit(.1);assert.ok(!p.pursuit)
}
{
 start();pursuit(.01)
 p.pursuit.elapsed=181;pursuit(.05)
 assert.equal(p.pursuit.tier,1)
 const legacy=JSON.parse(snapshot())
 legacy.version=5;legacy.stage=2;delete legacy.p.pursuit
 restore(legacy)
 assert.deepEqual(world(leg*2+200),{x:480,y:270-leg*2-200})
}
// Even a fully upgraded stationary ship cannot outheal late strike volleys.
{
 start()
 for(const s of systems)for(let i=0;i<10;i++)improve(s)
 ranks.fill(10);synthesized.fill(true)
 p.shield=0;upgrade(true,1,1);assert.equal(p.shield,0)
 upgrade('bonus',1,1);assert.equal(p.shield,p.maxShield)
 p.hp=p.maxHull=520;p.shield=p.maxShield=220
 for(let i=0;i<3000&&p.hp>0;i++){
  t+=.1;p.ifr-=.1
  p.hp=Math.min(p.maxHull,p.hp+p.hullRegen*.1)
  p.shield=Math.min(p.maxShield,p.shield+.1*(p.shieldRegen+1.6))
  pursuit(.1)
  foes=[]
 }
 assert.ok(p.hp<=0&&p.pursuit.tier===4)
}
// Every weapon has three different paths and all fifteen seals are reachable.
assert.equal(ascensions.length,15)
for(let i=0;i<weapons.length;i++){
 const partners=ascensions.filter(a=>a.pair.includes(i)).map(a=>a.pair.find(j=>j!==i))
 assert.equal(new Set(partners).size,3)
}
{
 function mount(id){
  start();spawn=999;ranks.fill(0)
  for(const i of ascensions[id].pair){ranks[i]=10;synthesized[i]=true}
  installAscension(id)
 }
 function mark(x,y,hp=1e5){
  return Object.assign(enemy(1),{x:p.x+x,y:p.y+y,hp,timer:10,formation:0,spin:1,range:200,passTime:0})
 }
 const bolt=(a)=>({...polar(p,a,80),a:a+Math.PI})
 mount(THUNDERBOLT)
 mark(0,-105);const fork=mark(110,-150)
 fire(.02);miracleImpact(shots[0],foes[0])
 assert.ok(fork.hp<1e5&&fx.some(f=>f.miracle==='fork'))
 mount(MERCY)
 assert.ok(!catchMiracle(bolt(Math.PI/2)))
 assert.ok(catchMiracle(bolt(-Math.PI/2)))
 mark(0,170);fire(.01)
 assert.equal(foes[0].hp,1e5-weaponDamage(525))
 assert.equal(p.divine.stored,0)
 mount(SEVEN)
 for(let i=0;i<7;i++)mark(50*i,-300)
 fire(.01)
 assert.equal(new Set(shots.map(s=>s.targetId)).size,7)
 miracleImpact(shots[0],foes[0],foes[0]);miracleImpact(shots[1],foes[1],foes[1])
 assert.ok(fx.some(f=>f.miracle==='star'&&f.end))
 mount(LONGINUS)
 mark(0,-150);fire(.01)
 const shaft=fx.find(f=>f.miracle==='sunshaft')
 shaft.life-=.2;advanceMiracles(.1)
 assert.ok(foes[0].hp<1e5)
 mount(HARPOON)
 mark(0,-420,10);mark(0,-610,10)
 for(let i=0;i<14;i++)tick(.02)
 assert.equal(foes.length,2);assert.ok(foes.every(e=>e.reeledUntil>t))
 restore(JSON.parse(snapshot()));resume()
 for(let i=0;i<23;i++)tick(.02)
 assert.ok(foes.every(e=>dist(e,p)<190))
 for(let i=0;i<10;i++)tick(.02)
 assert.equal(foes.length,0)
 mount(SANCTUARY)
 mark(0,-380);fire(.01)
 assert.ok(catchMiracle(bolt(Math.PI/2)))
 fire(1.51)
 assert.equal(shots.filter(s=>s.glass!=null).length,26)
 assert.ok(!catchMiracle(bolt(0)))
 mount(BASTION)
 assert.ok(catchMiracle(bolt(0))&&!catchMiracle(bolt(-Math.PI/2)))
 mark(180,0);fire(.01)
 assert.equal(shots.length,12)
 assert.ok(shots.some(s=>Math.cos(s.a)<0)&&shots.some(s=>Math.cos(s.a)>0))
 mount(GEHENNA)
 const chain=mark(320,0)
 fire(.01);advanceMiracles(.1)
 assert.ok(chain.burningUntil>t&&dist(chain,p)<320)
 mount(MICHAEL)
 mark(330,0);flyGuards(.01)
 assert.ok(p.divine.sortie)
 for(let i=0;i<150&&p.divine.sortie;i++)flyGuards(.02)
 assert.ok(!p.divine.sortie&&foes[0].hp<1e5)
 assert.ok(p.guards.every(g=>dist(p,g)<31))
}
`,env)
require('./soundtrack/effects.js')
const audio=globalThis.PilgrimFX
const buffers=[]
const makeNode=()=>({connect(){},start(){buffers.push(this.buffer)},gain:{set value(x){assert.ok(Number.isFinite(x))}},playbackRate:{}})
const context={currentTime:0,state:'running',createGain:makeNode,createBufferSource:makeNode,
 createBuffer(){return {copyToChannel(b){this.data=b}}}}
const mixer=audio.install(context)
mixer.play('blast');mixer.play('foundering')
assert.deepEqual(buffers.at(-1).data,audio.samples('foundering'))
const falls=new Set()
for(let i=0;i<12;i++){
 const key='fall'+i
 mixer.play(key)
 const voice=audio.samples(key)
 assert.deepEqual(buffers.at(-1).data,voice)
 assert.ok(voice.every(Number.isFinite)&&voice.some(v=>v>.1))
 falls.add(Buffer.from(voice.buffer).toString('base64'))
}
assert.equal(falls.size,12)
const voices=new Set()
for(let i=0;i<=25;i++){
 const voice=audio.samples(i)
 assert.ok(voice.every(Number.isFinite)&&voice.some(v=>v>.1))
 context.currentTime+=3
 mixer.play(i)
 assert.deepEqual(buffers.at(-1).data,voice)
 if(i>=16&&i<=24)voices.add(Buffer.from(voice.buffer).toString('base64'))
}
assert.equal(voices.size,9)
console.log('Voyage smoke test passed')
