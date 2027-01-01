// Local chip synthesis. Recipes layer pitch glides, filtered noise and metallic partials.
// Each row is [start, duration, start Hz, end Hz, level, noise mix, attack].
globalThis.PilgrimFX=(()=>{
 const player=[
  // Culverins: brass crack, expanding gas, low recoil.
  [[0,.085,670,96,.35,.48],[.006,.24,167,58,.76,.22],[.03,.23,73,41,.35,.45]],
  // Lance: ionization sweep and a glassy afterimage.
  [[0,.31,1750,238,.52,.03],[.01,.38,855,126,.5,0],[.06,.34,431,1540,.14,.08]],
  // Rockets: staggered exhaust jets.
  [[0,.26,144,690,.51,.44,.024],[.065,.34,191,886,.47,.46,.018],[.14,.35,112,572,.48,.51,.025]],
  // Guard: paired metal strikes.
  [[0,.14,932,531,.39,.25],[.004,.17,362,236,.58,.12],[.012,.2,1520,1494,.11,0]],
  // Bells: asymmetric bronze partials.
  [[0,1.75,233,233,.43,0],[0,1.5,469,466,.23,0],[0,.99,634,631,.13,0],[0,.52,1096,1082,.08,.06]],
  // Greek fire: ignition snap, turbulent flame and hiss.
  [[0,.13,306,82,.68,.44],[.02,.68,95,155,.58,.81,.09],[.12,.66,235,78,.37,.86,.04]]
 ]
 // Spark crackle, bowstring snap, resonant shield, and ratcheting iron.
 player.push(
  [[0,.12,2430,190,.60,.55],[.04,.13,1670,93,.50,.68],[.082,.24,370,70,.46,.22]],
  [[0,.22,492,131,.54,.04],[.014,.18,964,242,.22,0],[.04,.38,1104,67,.44,.81]],
  [[0,.52,402,312,.48,.02],[0,.66,815,625,.26,0],[.09,.32,105,60,.36,.13]],
  [[0,.18,227,62,.72,.32],...[.04,.085,.13,.185].map((v,i)=>[v,.09,1550-i*110,708,.32,.33])]
 )
 const evolved=[
  [[.04,.32,104,43,.48,.18],[.09,.18,330,71,.41,.5]],
  [[.04,.46,2480,665,.18,0],[.09,.51,1194,190,.32,.02]],
  [[.17,.42,65,814,.46,.52],[.26,.29,880,124,.29,.37]],
  [[.02,.31,180,742,.42,0],[.05,.26,1105,926,.14,0]],
  [[.03,2.3,116,116,.42,0],[.16,1.6,699,699,.19,0]],
  [[.02,.94,73,51,.42,.41,.12],[.23,.74,190,51,.43,.9,.06]]
 ]
 evolved.push(
  [[.07,.42,134,41,.62,.36],[.12,.25,2460,395,.24,.6]],
  [[.02,.35,139,39,.61,.2],[.04,.51,1450,131,.32,.31]],
  [[.02,.67,216,101,.55,0],[.04,.58,1567,284,.35,.07]],
  [[.15,.5,123,49,.64,.22],[.19,.42,1229,786,.32,.08]]
 )
 // Ascended armaments, followed by the two-seal fusion swell.
 const relicVoices=[
  [[0,.62,98,73,.44,0,.05],[0,.56,147,110,.32,0,.05],[.09,.29,280,43,.85,.27],[.12,.46,2100,450,.26,.03]],
  [[0,.35,210,1080,.28,.32],[.06,.37,315,1620,.23,.28],[.13,.36,420,2160,.17,.24],[.16,.48,294,292,.4,0,.025]],
  [[0,1.25,196,196,.36,0,.08],[0,1.34,294,293,.29,0,.09],[0,1.31,392,394,.21,0,.08],[.04,.85,982,980,.15,0],[.09,.9,1175,1174,.1,0]],
  [[0,2,87,87,.62,0],[0,1.72,174,173,.43,0],[0,1.15,463,461,.22,0],[.1,1.21,170,44,.8,.85,.14],[.08,.48,300,58,.49,.43]],
  [[0,.55,1440,103,.37,.29],[.07,.49,1160,81,.41,.28],[.14,.55,920,74,.46,.42],[.32,.51,151,54,.6,.79]],
  [[0,.07,1460,150,.42,.45],[.01,.23,185,47,.79,.29],[.065,.24,256,62,.54,.31],[.09,.18,690,129,.3,.12]],
  // Thunderbolt — bowstring, ion whine, then a dry branching crack.
  [[0,.11,170,1360,.35,.08],[.045,.23,2220,180,.62,.41],[.07,.47,195,46,.84,.42],
   ...Array.from({length:6},(_,i)=>[.08+i*.038,.07,3500-i*220,625,.38,.82])],
  // Mercy Seat — charged bronze over a swelling low electrical field.
  [[0,1.25,92,92,.51,0,.08],[0,1.15,184,181,.38,0,.09],[0,.97,460,462,.2,0,.14],
   [.12,.73,119,944,.39,.15,.09],[.19,.87,376,48,.65,.78,.04],[.2,.92,180,46,.57,0]],
  // Seven Thunders — seven staggered detonations with a rolling tail.
  [...Array.from({length:7},(_,i)=>[.078*i,.24,1440-i*142,80,.54,.58]),
   ...Array.from({length:7},(_,i)=>[.056+.078*i,.37,135-i*7,36,.44,.22]),
   [.46,.81,89,40,.53,.73,.08]],
  // Longinus — converging overtones into a sustained, incandescent shaft.
  [[0,.25,188,880,.31,0],[0,.23,2400,881,.25,.07],[.055,.96,315,54,.88,.21],
   [.065,1.15,110,109,.54,0],[.08,.92,440,438,.28,0],[.08,1.04,1320,1317,.14,0],[.1,.42,2260,160,.45,.86]],
  // Royal Harpoon — winch pawl accelerates into a heavy closing impact.
  [[0,.21,210,38,.8,.25],[0,.38,1670,374,.48,.17],[.23,.54,112,480,.36,.42,.18],
   ...Array.from({length:9},(_,i)=>[.25+.086*i-.003*i*i,.06,880+i*100,315,.47,.36]),
   [.82,.36,189,38,.94,.52],[.83,.26,680,135,.38,.16]],
  // Sanctuary — cast bell partials, then a spray of glass at the dome break.
  [[0,2.1,261,260,.43,0],[0,1.86,521,524,.26,0],[0,1.31,685,687,.17,0],[0,1.26,1075,1074,.12,0],
   [1.5,.49,2470,350,.47,.92],...Array.from({length:16},(_,i)=>[1.5+i*.015,.27,1400+(i*317)%1640,950+(i*317)%1640,.16,.08])],
  // Iron Bastion — armored shutters, a double broadside and a casing.
  [[0,.08,795,235,.48,.18],[.025,.31,211,42,.99,.39],[.04,.23,918,107,.66,.94],
   [.104,.37,173,32,.84,.25],[.133,.28,650,110,.53,.8],[.27,.18,1420,1380,.16,.08]],
  // Gehenna — iron dragging under a down-drafted furnace roar.
  [[0,1.58,200,32,.78,.87,.17],[0,1.52,71,44,.59,0,.17],[.08,1.08,615,72,.4,.75,.09],
   ...Array.from({length:5},(_,i)=>[i*.12,.21,850-i*77,360-i*51,.43,.16]),[.51,.77,156,31,.86,.61]],
  // Saint Michael — a brass call, wing beats and a bright sword impact.
  [[0,1.17,147,146,.5,0,.06],[0,1.1,294,293,.35,0,.055],[0,.87,441,442,.24,0,.05],
   [0,.7,588,585,.15,0,.04],[0,.57,735,738,.085,0,.04],[.07,.44,109,870,.46,.94,.13],
   [.56,.38,990,133,.59,.77,.13],[.73,.65,1584,1570,.17,.03],[.73,.46,240,50,.63,.36]],
  [[0,1.4,105,440,.3,0,.7],[0,1.4,832,441,.25,0,.7],[.88,1.72,110,110,.52,0,.16],[.88,1.72,165,165,.42,0,.16],[.88,1.72,220,221,.45,0,.16],[.88,1.72,330,329,.3,0,.16],[.94,1.4,880,880,.11,.03],[.92,.52,146,44,.75,.21]]
 ]
 const hostile={
  ram:[[0,.29,235,61,.78,.55],[.055,.21,113,38,.38,.34]],
  bolt:[[0,.16,442,142,.63,.33],[.026,.18,232,92,.29,.45]],
  spit:[[0,.25,520,79,.72,.49],[.043,.24,325,81,.44,.38]],
  drone:[[0,.14,1320,510,.63,.03],[.024,.10,804,366,.23,0]],
  repeater:[[0,.12,686,1206,.4,0],[.055,.12,786,1420,.36,0],[.11,.15,956,1620,.26,.04]],
  cruiser:[[0,.26,288,73,.62,.31],[.04,.2,382,107,.42,.27]],
  lancer:[[0,.27,1960,177,.54,.08],[.025,.24,524,115,.4,.24]],
  harrower:[[0,.42,159,47,.7,.39],[.025,.35,377,92,.34,.27]],
  foundry:[[0,.35,348,331,.47,.1],[.065,.26,742,726,.28,0],[.14,.21,189,167,.39,.2]],
  admiral:[[0,.19,467,135,.5,.28],[.067,.22,394,103,.6,.33],[.134,.27,315,82,.47,.42]],
  prince:[[0,.56,87,326,.51,.28,.052],[.06,.41,312,61,.52,.37]],
  fortress:[[0,.42,162,83,.55,.07],[.023,.25,988,327,.36,0],[.15,.27,724,240,.36,0]],
  battery:[[0,.51,307,46,.68,.15],[.016,.36,1784,201,.28,.13],[.12,.26,391,62,.39,.3]],
  // Gatekeeper ruptures follow campaign order. Times match the hull animation.
  fall0:[[0,.76,440,67,.62,.6],[.2,.75,630,63,.48,.76],[.36,1.14,140,36,.82,.4]],
  fall1:Array.from({length:5},(_,i)=>[i*.15,.6,660-i*85,55,.66,.47]),
  fall2:[[0,1.46,554,371,.4,.06],[.04,1.39,560,350,.42,.08],[.31,1,190,42,.84,.57]],
  fall3:[[0,.53,89,515,.55,.32],[.17,.58,105,761,.46,.43],[.33,1.21,318,33,.92,.64]],
  fall4:Array.from({length:6},(_,i)=>[i*.14,.62,840-i*105,98,.54,i%2?.12:.72]),
  fall5:[[0,.61,120,1660,.48,.76],[.22,.59,1610,120,.54,.67],[.49,.97,162,40,.8,.4]],
  fall6:[[0,.97,840,45,.7,.15,.35],[0,.94,49,311,.48,.42,.4],[.93,.7,152,32,.99,.7]],
  fall7:[[0,1.27,450,68,.46,.09],[.08,1.21,285,990,.36,.09],[.31,1.27,172,38,.78,.52]],
  fall8:Array.from({length:15},(_,i)=>[i*.051,.53,1460-i*69,370-i*21,.4,.09]),
  fall9:[0,.35,.7].flatMap(at=>[[at,.93,153,146,.69,.08],[at,.65,403,389,.37,.14]]),
  fall10:[[0,.67,154,1290,.42,.17],[.33,1.14,1750,336,.32,.36],[.38,1.22,135,33,.79,.46]],
  fall11:[...[0,.17,.35,.52].map(at=>[at,.38,319,54,.52,.76]),[.78,.86,173,30,.95,.44],[.78,.7,1240,78,.71,.87]],
  // Engine spin-down, deck ruptures and the final shockwave.
  foundering:[[0,.85,310,32,.42,.21],[0,.43,235,43,.68,.75],
   [.22,.39,441,103,.51,.84],[.47,.48,328,51,.55,.64],[.65,.25,108,1350,.33,.24],
   [.88,1.75,159,35,.95,.41],[.88,.71,1250,66,.87,.89],[.91,1.62,81,39,.57,.11],
   [.96,1.5,653,610,.16,0],[1.15,.84,390,85,.51,.87]],
  blast:[[0,.44,164,40,.8,.6],[.015,.32,323,88,.48,.86]]
 }
 const bosses=['harrower','foundry','admiral','prince','fortress','battery']
 const rate=22050,tau=Math.PI*2
 function samples(key,high=false){
  const rows=key>=player.length?relicVoices[key-player.length]:typeof key==='number'?(high?player[key].concat(evolved[key]):player[key]):hostile[key]
  const out=new Float32Array(Math.ceil(rate*Math.max(...rows.map(r=>r[0]+r[1]))))
  let seed=287
  for(const [at,len,from,to,gain,hiss,attack=.003] of rows){
   let phase=0,filtered=0
   const offset=Math.floor(at*rate),n=Math.floor(len*rate)
   for(let j=0;j<n;j++){
    const u=j/n
    seed=(Math.imul(seed,1664525)+1013904223)>>>0
    const hz=to+(from-to)*(1-u)**3
    phase+=tau*hz/rate
    filtered+=(seed/2147483648-1-filtered)*Math.min(.75,.07+hz/2900)
    const env=Math.min(1,j/(attack*rate))*(1-u)**2
    out[offset+j]+=gain*env*((1-hiss)*Math.sin(phase)+hiss*filtered*2.4)
   }
  }
  for(let i=0;i<out.length;i++)out[i]=Math.tanh(out[i])
  return out
 }
 // Two different periods let the stereo field drift without a rhythmic beat.
 function space(channel){
  const seconds=channel?23:19,hz=8000,n=seconds*hz
  const out=new Float32Array(n)
  let seed=332+channel,slow=0,air=0
  for(let i=0;i<n;i++){
   const x=i/n,a=tau*x
   seed=(Math.imul(seed,1664525)+1013904223)>>>0
   const noise=seed/2147483648-1
   slow+=.022*(noise-slow);air+=.14*(noise-air)
   const tide=.55+.25*Math.sin(a*2)+.17*Math.sin(a*3+channel)
   const breath=(slow*.65+air*.066)*Math.min(1,i/1800,(n-1-i)/1800)
   const drift=Math.sin(a*Math.round(seconds*55)+1.7*Math.sin(a+channel))*.088
   const glint=Math.sin(a*Math.round(seconds*440.2)+3*Math.sin(a*3))*.030+Math.sin(a*seconds*165+2*Math.sin(a*2))*.039
   out[i]=tide*(breath+drift)+glint*(1-tide)
  }
  return out
 }
 function install(ctx){
  const ambience=ctx.createGain(),arms=ctx.createGain(),cache=new Map(),next=new Map()
  ambience.gain.value=arms.gain.value=0
  ambience.connect(ctx.destination);arms.connect(ctx.destination)
  function pan(target,x){
   if(!ctx.createStereoPanner)return target
   const node=ctx.createStereoPanner()
   node.pan.value=x;node.connect(target);return node
  }
  function buffer(data,hz){
   const b=ctx.createBuffer(1,data.length,hz)
   b.copyToChannel(data,0);return b
  }
  for(let i=0;i<2;i++){
   const src=ctx.createBufferSource()
   src.buffer=buffer(space(i),8000);src.loop=true
   src.connect(pan(ambience,i?.8:-.8));src.start()
  }
  let enemyNext=0,sequence=0
  function play(key,high=false,x=0,distance=0){
   const now=ctx.currentTime,loss=key==='foundering'||typeof key==='string'&&key.startsWith('fall'),enemy=typeof key==='string'&&!loss
   if(ctx.state!=='running'||distance>690||now<(next.get(key)||0)||enemy&&now<enemyNext)return
   if(enemy)enemyNext=now+.115
   next.set(key,now+(enemy?.32:key>=player.length?[.44,.29,.72,.9,.43,.084,.34,.61,.56,.63,.57,1.97,.28,.73,.8,1][key-player.length]:key===3?.22:.065))
   const id=String(key)+(high?'*':'')
   if(!cache.has(id))cache.set(id,buffer(samples(key,high),rate))
   const s=ctx.createBufferSource(),g=ctx.createGain()
   s.buffer=cache.get(id)
   // Vary mechanical transients independently of gameplay randomness.
   s.playbackRate.value=loss||key===4||key>=player.length?1:1+.028*Math.sin(++sequence*2.4)
   g.gain.value=loss?.5:enemy?.078*(1-.8*distance/690):[.36,.25,.25,.26,.31,.29,.25,.31,.27,.28,.31,.29,.32,.34,.32,.23,.29,.32,.26,.32,.32,.32,.24,.3,.34,.54][key]
   s.connect(g);g.connect(pan(arms,Math.max(-.8,Math.min(.8,x/580))))
   s.start()
  }
  return {play,levels(spaceLevel,armLevel,seconds){
   ambience.gain.setTargetAtTime(spaceLevel,ctx.currentTime,seconds)
   arms.gain.setTargetAtTime(armLevel,ctx.currentTime,seconds)
  }}
 }
 return {install,samples,space,bosses}
})()
