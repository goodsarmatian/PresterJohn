// All three buffers for a cue share a start time and loop length.
globalThis.PilgrimMusic=(()=>{
 const {cues,rate,render,limit}=globalThis.PilgrimScore
 const cache=new Map()
 let ctx,master,current,pending,volume=.42,muted=false,desired=0,strength=0,last=-1
 let effects,spaceLevel=.31,armLevel=.45
 let quiet=false,away=false,candidate=-1,since=0
 try{
  const saved=JSON.parse(localStorage.getItem('pilgrims-mix'))
  if(saved){volume=limit(saved.volume);muted=!!saved.muted;spaceLevel=limit(saved.spaceLevel??.31);armLevel=limit(saved.armLevel??.45)}
 }catch{}
 function adjust(param,value,seconds=.45){
  param.setTargetAtTime(value,ctx.currentTime,seconds)
 }
 function setLevel(seconds=.12){
  effects?.levels(away||muted?0:spaceLevel*(quiet?.6:1),away||muted?0:armLevel,seconds)
  if(master)adjust(master.gain,away||muted?0:volume*(quiet?.47:.76),seconds)
 }
 function controls(){
  const button=document.querySelector('#music-switch')
  if(!button)return
  button.textContent=muted?'Muted':ctx?'Audio on':'Play audio'
  button.setAttribute('aria-pressed',String(!muted&&!!ctx))
  document.querySelector('#music-level').value=Math.round(volume*100)
  document.querySelector('#space-level').value=Math.round(spaceLevel*100)
  document.querySelector('#arms-level').value=Math.round(armLevel*100)
  document.querySelector('#music-track').textContent=cues[current?.id??desired][1]
 }
 function persist(){
  try{localStorage.setItem('pilgrims-mix',JSON.stringify({volume,muted,spaceLevel,armLevel}))}catch{}
  setLevel();controls()
 }
 function mix(){
  if(!current)return
  const [,bass,choir]=current.gains
  adjust(bass.gain,limit(strength*1.55),1.6)
  adjust(choir.gain,limit((strength-.28)/.72),1.25)
 }
 function crossfade(id,buffers){
  const at=ctx.currentTime+.045
  const duration=current?5.5:1.25
  if(current){
   const gain=current.bus.gain
   // A sudden defeat may interrupt a fade. Continue at the actual level.
   const level=gain.value
   gain.cancelScheduledValues(ctx.currentTime)
   gain.setValueAtTime(level,at)
   gain.linearRampToValueAtTime(0,at+duration)
   for(const s of current.sources)s.stop(at+duration+.05)
  }
  const bus=ctx.createGain()
  bus.gain.value=0
  bus.connect(master)
  bus.gain.setValueAtTime(0,at)
  bus.gain.linearRampToValueAtTime(1,at+duration)
  const gains=[],sources=[]
  for(const buffer of buffers){
   const g=ctx.createGain(),s=ctx.createBufferSource()
   s.buffer=buffer;s.loop=true
   g.gain.value=gains.length?0:1
   s.connect(g);g.connect(bus);s.start(at)
   gains.push(g);sources.push(s)
  }
  current={id,gains,sources,bus,started:at,length:buffers[0].duration}
  mix();controls()
 }
 // Non-musical metal transients. Ring once on entry when audio is allowed.
 let opening=false,bellPending=false,lastTick=-1
 function metal(parts,decay,level){
  if(!ctx||ctx.state!=='running'||away||muted)return
  const at=ctx.currentTime
  for(const [hz,gain] of parts){
   const node=ctx.createOscillator(),env=ctx.createGain()
   node.frequency.value=hz
   env.gain.setValueAtTime(0,at)
   env.gain.linearRampToValueAtTime(level*gain,at+.008)
   env.gain.exponentialRampToValueAtTime(.00001,at+decay)
   node.connect(env);env.connect(master);node.start(at);node.stop(at+decay+.02)
  }
 }
 function glint(){
  if(!ctx||ctx.currentTime-lastTick<.09)return
  lastTick=ctx.currentTime
  metal([[1187,1],[2151,.48],[3633,.23]],.18,.078)
 }
 function overture(on){
  if(on===opening)return
  opening=on;bellPending=on
  if(on){
   desired=0
   wake()
   if(current)adjust(current.bus.gain,.03,.07)
  }else{
   if(current)adjust(current.bus.gain,1,.56)
   select()
  }
 }
 function select(){
  if(!ctx||muted||away||ctx.state!=='running')return
  if(bellPending){
   bellPending=false
   metal([[68,1],[136,.78],[163,.49],[205,.36],[277,.36],[385,.16],[562,.12],[794,.08]],5.4,.52)
  }
  if(opening||current?.id===desired){pending=null;return}
  if(pending?.id===desired)return
  const id=desired
  if(cache.has(id)){pending=null;crossfade(id,cache.get(id));return}
  const job={id,it:render(id)}
  pending=job
  function batch(){
   if(job!==pending)return
   const end=performance.now()+3
   let step
   do{step=job.it.next()}while(!step.done&&performance.now()<end)
   if(!step.done){setTimeout(batch,4);return}
   const buffers=step.value.map(samples=>{
    const b=ctx.createBuffer(1,samples.length,rate)
    b.copyToChannel(samples,0)
    return b
   })
   if(cache.size>=3)cache.delete(cache.keys().next().value)
   cache.set(id,buffers)
   pending=null
   if(id===desired&&!away&&!muted)crossfade(id,buffers)
  }
  setTimeout(batch,0)
 }
 function wake(){
  if(muted||away||!globalThis.AudioContext)return
  if(!ctx){
   ctx=new AudioContext()
   effects=globalThis.PilgrimFX?.install(ctx)
   master=ctx.createGain();master.gain.value=0;master.connect(ctx.destination)
   setLevel()
  }
  if(ctx.state==='suspended')ctx.resume().then(select).catch(()=>{})
  else select()
  controls()
 }
 function toggle(){
  muted=!!ctx&&!muted
  if(!volume&&!spaceLevel&&!armLevel)volume=.42
  persist();wake()
 }
 function mount(){
  const button=document.querySelector('#music-switch')
  if(!button)return
  button.onclick=toggle
  for(const [id,set] of [['music',v=>volume=v],['space',v=>spaceLevel=v],['arms',v=>armLevel=v]]){
   document.querySelector('#'+id+'-level').oninput=e=>{
    set(Number(e.target.value)/100);muted=false;persist();wake()
   }
  }
  controls()
 }
 function update(id,intensity,duck,now){
  if(id!==candidate){candidate=id;since=now}
  if(duck!==quiet){quiet=duck;setLevel(.65)}
  if(now-last<150&&id===desired)return
  last=now
  strength=limit(intensity)
  // Keep the current musical phrase intact while scene requests settle.
  const gameplay=current&&current.id>=1&&current.id!==6&&current.id!==7
  const elapsed=current?ctx.currentTime-current.started:0
  const gate=id>=11
  const ready=gate||!current||elapsed>=(gameplay?current.length-5.5:6)
  const stable=now-since>=(gate?650:6000)
  const ending=id===6||id===7
  if(!current||ending||id===current.id||(!quiet&&ready&&stable))desired=id
  else if(desired!==current.id)desired=current.id
  select();mix()
 }
 addEventListener('pointerdown',e=>{if(!e.target.closest('.music'))wake()})
 addEventListener('keydown',e=>{
  if(e.repeat)return
  if(e.key.toLowerCase()==='m'){toggle();return}
  if(!e.target.closest('.music'))wake()
 })
 document.addEventListener('visibilitychange',()=>{
  away=document.hidden
  setLevel()
  if(!away)select()
 })
 return {mount,update,glint,overture,fire(key,high,x,distance){
  if(!muted&&!away&&armLevel)effects?.play(key,high,x,distance)
 }}
})()
