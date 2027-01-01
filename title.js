'use strict'
const titleScene=(()=>{
 const art=['earthrise','flagship','wordmark'].map(name=>{
  if(!globalThis.Image)return null
  const image=new Image()
  image.src=name+'.webp'
  return image
 })
 const seenKey='pilgrims-path-opening-v1'
 let first=true,opening=false,begin=null,focus=0,prior=0,chant=false
 const icons=[
  'M4 3L21 12 4 21 7 12Z',
  'M12 1L15 8 23 12 15 15 12 23 9 15 1 12 9 8ZM12 7V17M7 12H17',
  'M3 5L8 10 12 3 16 10 21 5 19 17H5ZM5 20H19M12 12V14',
  'M3 2L7 3 19 17 17 19 3 6ZM14 20L20 14M18 18L22 22M3 22L8 17M4 14L10 20M6 16L18 3 22 2 21 6 9 18Z',
  'M12 6Q7 2 2 4V19Q7 17 12 21 17 17 22 19V4Q17 2 12 6V21M5 8L9 9M15 9L19 8M5 12L9 13M15 13L19 12',
  'M12 2L15 5 19 5 19 9 22 12 19 15 19 19 15 19 12 22 9 19 5 19 5 15 2 12 5 9 5 5 9 5ZM16 12A4 4 0 1 0 8 12 4 4 0 1 0 16 12'
 ]
 function trim(){
  const vine='<path d="M1 84V1H96M5 74V5H78M2 59Q34 47 17 23Q9 10 23 17Q47 34 59 2M4 24Q31 18 41 4M5 5L24 24"/>'+
   '<path fill="#9e6828" d="M17 25Q27 45 35 27Q22 38 17 25M24 17Q45 25 28 35Q36 21 24 17M5 52Q16 49 13 36Q5 42 5 52M52 5Q46 16 36 13Q42 5 52 5"/>'+
   '<path fill="#b82628" d="M13 7L19 13 13 19 7 13ZM5 57L8 62 5 67 2 62ZM57 5L62 2 67 5 62 8Z"/>'
  return '<svg class="borderLeaf" viewBox="0 0 960 540" aria-hidden="true" fill="none" stroke="#dca95e" stroke-width=".95">'+
   '<path d="M80 16H880M80 524H880M16 74V466M944 74V466" opacity=".65"/>'+
   ['11 11','949 11','11 529','949 529'].map((v,i)=>'<g transform="translate('+v+') scale('+(i%2?-1:1)+' '+(i>1?-1:1)+')">'+vine+'</g>').join('')+
   '<path fill="#eabd6d" d="M460 16L475 14 480 8 485 14 500 16 485 18 480 24 475 18ZM470 524L480 520 490 524 480 528Z"/></svg>'
 }
 function chroniclesPage(i=0){
  const found=archive().found
  const [name,story]=chronicles[i]
  const known=found.includes(i)
  overlay('chronicles','<small>Chronicles · '+found.length+' / '+chronicles.length+' recovered</small><h1>'+(known?name:'Sealed Chronicle')+'</h1><small>'+campaign[i][0]+'</small><p>'+(known?story:'Follow the gold chevrons in this sector to recover the missing log entry.')+'</p><nav><button>‹ Previous</button> '+(i+1)+' / '+chronicles.length+' <button>Next ›</button></nav><button>Title Screen</button>',[
   ()=>chroniclesPage((i+chronicles.length-1)%chronicles.length),()=>chroniclesPage((i+1)%chronicles.length),home])
 }
 function settings(){
  overlay('settings','<small>Prester John · Pilgrim’s Path</small><h1>Settings</h1><p>'+(touchMode?'Move with the stick. Hold a curved arrow to turn or Brake to stop.':'WASD, arrows or drag to steer · Q / E to turn · Space to brake<br>P or Esc to pause · M to toggle sound')+'</p><nav><button>Replay Opening</button> <button>Title Screen</button></nav>',[()=>show(true),home])
 }
 function show(replay=false){
  let seen=false,hasSave=false
  try{
   seen=localStorage.getItem(seenKey)==='1'
   hasSave=[0,1,2].some(i=>localStorage.getItem('pilgrims-path-slot-'+i))
  }catch{}
  opening=!!art[0]&&(replay||first&&!seen&&!calmSky)
  first=false;begin=null;prior=0;chant=false
  focus=hasSave?0:1
  const entries=['Continue Voyage','Begin Voyage','Royal Shipyard','Royal Arsenal','Chronicles','Settings']
  const rows=entries.map((name,i)=>'<button '+(!i&&!hasSave?'disabled':'')+' class="'+(i===focus?'chosen':'')+'"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="'+icons[i]+'"/></svg>'+name+(i===2?'<span>♛ '+fleet.crowns+'</span>':'')+'</button>').join('')
  overlay('cover',trim()+'<h1 class="goldTitle"><i><img alt="Prester John" src="wordmark.webp"></i><span>Pilgrim’s Path</span></h1><nav class="royalMenu">'+rows+'</nav><button class="skipIntro"><span>Skip Opening  ›</span></button>',
   [()=>slots('cover'),start,()=>shipyard(),()=>arsenal('cover'),()=>chroniclesPage(),settings,skip])
  if(!art[0])return
  panel.classList.toggle('opening',opening)
  panel.querySelector('.royalMenu').inert=opening
  if(opening)globalThis.PilgrimMusic?.overture(true)
  panel.querySelector('.skipIntro').setAttribute('aria-label','Skip opening')
  const buttons=panel.querySelectorAll('.royalMenu button')
  buttons.forEach((b,i)=>{
   b.onpointerenter=()=>choose(i)
   b.onfocus=()=>choose(i)
  })
  if(!opening)render(7,7)
  else box(0,0,960,540,'#000000')
 }
 function choose(i){
  const buttons=panel.querySelectorAll('.royalMenu button')
  if(i===focus||buttons[i].disabled||opening)return
  buttons[focus].classList.remove('chosen')
  buttons[i].classList.add('chosen');focus=i
  globalThis.PilgrimMusic?.glint()
 }
 function skip(){
  if(!opening)return
  opening=false
  try{localStorage.setItem(seenKey,'1')}catch{}
  panel.classList.remove('opening')
  panel.querySelector('.royalMenu').inert=false
  panel.querySelector('.goldTitle img').style.clipPath=''
  globalThis.PilgrimMusic?.overture(false)
  render(7,7)
 }
 function key(e,k){
  if(opening){
   if(!['shift','alt','control','meta'].includes(k)){e.preventDefault();skip()}
   return true
  }
  if(!art[0])return false
  if(e.repeat&&(k==='enter'||k===' '))return true
  const buttons=panel.querySelectorAll('.royalMenu button')
  if(['arrowup','arrowdown','w','s'].includes(k)){
   e.preventDefault()
   const step=k==='arrowup'||k==='w'?-1:1
   let i=focus
   do{i=(i+step+buttons.length)%buttons.length}while(buttons[i].disabled)
   buttons[i].focus();return true
  }
  if(k==='enter'||k===' '){
   e.preventDefault();buttons[focus].click();return true
  }
  return false
 }
 const smooth=v=>{v=clamp(v,0,1);return v*v*(3-2*v)}
 const frac=v=>v-Math.floor(v)
 const hash=i=>frac(Math.sin(i*417.3+24.7)*43981)
 function star(x,y,r,ink){
  halo({x,y},r*4,ink,.55)
  box(x-r,y,r*2,1,ink);box(x,y-r,1,r*2,ink)
 }
 function escort(x,y,size){
  c.save();c.translate(x,y);c.rotate(.38);c.scale(size,size)
  // Tapered prow, armored outriggers and two banks of running lights.
  for(const side of [-1,1]){
   c.save();c.scale(1,side)
   box(-26,0,48,3,'#4d73a1');box(-18,2,42,3,'#121930')
   box(-9,5,30,3,'#8a6644');box(-6,6,30,3,'#151628')
   box(1,5,21,1,'#ffe09a');box(7,9,14,2,'#324870')
   box(23,4,3,4,blue)
   for(let j=0;j<5;j++)box(j*5-10,2,2,1,amber)
   line({x:26,y:6},{x:64,y:6},'#64dfff58',3)
   halo({x:26,y:6},16,blue,.8)
   c.restore()
  }
  box(-30,-1,44,2,'#acb7be');box(-1,-8,11,8,'#26334c')
  box(6,-17,2,13,'#be945a');box(4,-14,6,1,gold)
  c.restore()
 }
 function pennant(x,y,len,h,time){
  let lastY=y
  for(let i=0;i<len;i++){
   const u=i/len,v=y+u*(h*.9+Math.sin(u*6-time*4)*h*.42)+Math.sin(u*10-time*5)*u
   const w=h*(1-u*.44)-(i>len-5?i-len+5:0)
   box(x+i,v,1,Math.max(1,w),'#861525')
   box(x+i,v,1,1,v>lastY?'#fe7e43':'#bd4340')
   if(i===6||i>=4&&i<=9)box(x+i,v+(i===6?1:3),1,i===6?5:1,gold)
   lastY=v
  }
 }
 function flagshipScene(time,u){
  const img=art[1]
  if(!img.naturalWidth)return
  const arrival=1-smooth((u-1.38)/3.3)
  const width=484+arrival*75
  const x=418+arrival*121+Math.sin(time*.26)*4,y=211+arrival*77+Math.cos(time*.47)*4
  const light=smooth((u-1.08)/1.1)
  c.save();c.translate(Math.round(x),Math.round(y));c.scale(width/1672,width/1672)
  c.globalAlpha=smooth((u-.8)/1.2)
  c.imageSmoothingEnabled=true;c.imageSmoothingQuality='medium'
  c.drawImage(img,0,0,1672,941)
  c.globalAlpha*=light
  const thrusters=[[1214,582,40],[1129,714,36],[1506,562,35],[1370,700,75],[1597,679,34],[1213,817,31],[1523,777,23],[1464,841,16],[1264,875,18]]
  c.save();c.globalCompositeOperation='lighter'
  for(const [x,y,r] of thrusters){
   const len=(5.3+Math.sin(time*6+x)*.48+arrival*2.5)*r
   const q={x,y},a=.48
   const tail=polar(q,a,len)
   const g=c.createLinearGradient(x,y,tail.x,tail.y)
   g.addColorStop(0,'#75fff5ae');g.addColorStop(.34,'#1caeff55');g.addColorStop(1,'#3244ff00')
   c.fillStyle=g;c.beginPath()
   for(const side of [-1,1]){
    const b=polar(q,a+1.57*side,r*.68)
    c.lineTo(b.x,b.y)
   }
   c.lineTo(tail.x,tail.y);c.fill()
   halo(q,r*3,'#57ecff',.68)
   for(let j=0;j<5;j++){
    const lane=j-2,band=Math.abs(lane)
    const phase=frac(hash(x+band)+time*(1.2+hash(y+band)))
    const b=polar(q,a+lane*.062,len*phase)
    line(b,polar(b,a,r*.35),'#80e9ff6a',3.7)
   }
  }
  c.restore()
  halo({x:1047,y:246},212,'#ff9624',.38+.13*Math.sin(time*3))
  for(let i=0;i<18;i++)halo({x:305+i*39,y:206+i*10},26,'#ffae46',.3+.18*Math.cos(time*2+i))
  c.restore()
  if(u>2.6){
   const k=width/1672
   for(const [a,b] of [[402,124],[601,113],[1309,301]])pennant(x+a*k,y+b*k,32,8,time+a)
  }
 }
 function render(time,u){
  c.save();c.imageSmoothingEnabled=false
  box(0,0,960,540,'#01020a')
  const sky=art[0],fade=smooth((u-.16)/2.25)
  c.globalAlpha=fade
  if(sky.naturalWidth)c.drawImage(sky,-7+Math.round(4*Math.sin(time*.07)),-5,976,549)
  halo({x:578,y:90},145,gold,.18+.08*Math.sin(time*.86))
  c.globalAlpha=smooth(u/.92)
  for(let j=1;j<=163;j++){
   const x=hash(j)*960,y=hash(j+989)*540
   const pulse=.55+.43*Math.sin(time*(.6+hash(j))+j*1.25)
   if(j%20===0)star(x,y,1+pulse*3,blue)
   else box(x,y,1,1,'rgba(215,231,255,'+pulse+')')
  }
  if(u>1){
   c.globalAlpha=fade
   for(let i=0;i<3;i++){
    const a=frac(time/8+i*.38)
    if(a<.18){
     const q={x:490+i*181,y:131+i*22}
     const b=polar(q,-.52,330*a)
     line(b,polar(b,-.52,10),'#ffcc8999',1)
     if(a>.14)halo(b,63,amber,Math.sin((a-.14)*78)*.75)
    }
   }
   escort(451+10*Math.cos(time*.21),189+6*Math.sin(time*.52),.62)
   escort(512+6*Math.sin(time*.35),162+3*Math.cos(time*.38),.37)
   escort(828+9*Math.sin(time*.2),230+6*Math.cos(time*.4),.79)
   c.globalAlpha=1
   flagshipScene(time,u)
   for(let j=0;j<42;j++){
    const x=403+frac(hash(j)+time*(.016+.045*hash(321+j)))*600
    const y=234+hash(j+45)*335+(x-620)*.17
    const r=j%9===0?6:1+hash(j+41)*1.5
    if(r>5){
     c.save();c.translate(x,y);c.rotate(j+time*.37)
     box(-r,-r*.5,r*2,r,'#0a0c1f');box(-r,-r*.5,r*2,1,'#635875');c.restore()
    }else box(x,y,r,r,j%3?'#fdd496a8':'#cbe7ffc8')
   }
  }
  c.restore()
 }
 function frame(now){
  if(!art[0]||document.hidden)return
  if(begin==null){
   if(art.some(image=>!image.complete))return
   begin=now
  }
  if(prior&&now-prior<32)return
  if(!opening&&calmSky&&prior)return
  prior=now
  const age=(now-begin)/1000
  if(opening){
   if(age>=1.85&&!chant){
    chant=true;globalThis.PilgrimMusic?.overture(false)
   }
   const stops=[0,18.8,25,32,39,44,51,58,73,81,90,100]
   const n=clamp(Math.floor((age-2.49)/.173),0,11)
   panel.querySelector('.goldTitle img').style.clipPath='inset(0 '+(100-stops[n])+'% 0 0)'
   panel.classList.toggle('inscribed',age>4.5)
   if(age>=5.45){skip();return}
  }
  render(calmSky?7:age,opening?age:7)
 }
 return {show,key,frame}
})()
