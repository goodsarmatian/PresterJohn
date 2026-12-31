// Gregorian melodies from the 1908 Graduale Romanum and 1913 Processionarium.
// GABC staff positions. Capital I indicates B flat. See index.html for editions.
globalThis.PilgrimScore=(()=>{
const cues=[
 ['veni-creator','Veni Creator Spiritus','Departure',3,'e',.415,3431,'121*',
 ['e f ed e fe h i h','h e f h ih i j i','h ij hg fe hi e f h','gh f ed f fgf e d e']],
 ['ave-maris','Ave Maris Stella','Exploration',4,'d',.58,4594,'84',
 ['d hhi g hi jk jihg','h h de g fe d','f e g h h defedc','e g e f edc d']],
 ['dies-irae','Dies Irae','Infernal Host',4,'d',.355,3441,'83*',
 ['f e f d e c d d','f fg fe dc e f e d','a cd d dc e f e d','h j j igh hgf g h hd','f e f d e c d d','f gh hgf edc e f e d']],
 ['de-profundis','De Profundis','Machine colonies',4,'g',.375,1670,'59',
 ['g g ghih ghhg','fg gjjk h hghfg g','ij hg ggihghghghgjjhjggf','g hfg ghji j jhij jjjihihghg','fhIhIg j jijgjjhg hIgfhjhig ghhg']],
 ['pange-lingua','Pange Lingua','Caliphate fleets',4,'d',.335,3911,'124*',
 ['d d d c f f gh h','hIj I I h g I hgf','f g I h g f gf g','g h f e d g gfdc','f f f d e f gf g','g h f gf d c d']],
 ['vexilla-regis','Vexilla Regis','Gatekeepers',4,'d',.318,2992,'191',
 ['f gh I hgf g ghg f ed','g g h fd f ef d cd','d d f dc f fgh g gf','f fhIhg h fd f ef d cd']],
 ['in-paradisum','In Paradisum','Fallen flagship',3,'e',.535,3541,'92*',
 ['e g h i i i j i h g hi i','f h h h hi h gh i h g f e fh hg','g h i i i i i i j i hhi if gf g e e','eh f fe d ef e gh ihf h h g','g h ij h f h ge f e d','d fe efghgf e f fg e e e']],
 ['te-deum','Te Deum','Return to Earth',4,'g',.414,3561,'115*',
 ['e gh h hg hij ih','e gh h h g hi ihg g','gi h j i hi h','e gh h h g hi ihg g','gi h j i hi hg h','e gh h h h h h h h g hi ihg g','gi h j i h h hi hg h','e gh h h h h g hi ihg g','ghij ih ghij ih eghij ih','h h g hi i hg g']],
// Graduale Romanum (Vatican, 1908), pp. 249 and 270, selected verses.
 ['veni-sancte','Veni Sancte Spiritus','Red Dominion',4,'d',.394,1402,'249',
 ['c d e f ed c d','f g h I hgf g h','c d f g fed c d','h j k k ji j k','j h ji g fe d c','g f gh g fed c d','k k ji j kj i h','f d c d f g f','gh I h g fed c d']],
 ['lauda-sion','Lauda Sion','Broken Moon',3,'e',.414,1485,'270',
 ['c e f e h g f e','f g e c d c bc e','f g f e d e e','g e f e i h gfef g','g f h e c d c b','f g f e d e e','e i j h i gf h i','i h g f h i i e','f g f e d e e']],
 // Kühn in Jostes, ZfdA 53 (1912), p. 357. Bass clef, adapted rhythm.
 ['palastinalied','Palästinalied','Siege of Earth',4,'d',.446,0,'357',
 ['d d f f d def','d d e f h hgf f d efed','d d f f d def','d d e f h hgf f d efed',
  'h h j h i j h h jih','g gfed e fed c e g','h hgfed d efed']]
]
// Original answers alternate with the public-domain themes above, in the same clef.
// Each gate has a distinct register, pulse/triangle balance and moving pedal.
const gates=[
 ['ash','Maw of Ash','The Harrower',2,.333,.20,'dadc',['d a cd f ed c d','a d f ge dc a d','h gf d a c ed d']],
 ['forge','The Unlit Forge','The Foundry',3,.29,.08,'gdgd',['g dg g dj g dg f','jg dg ij g dg fg g','d g hj d g fj g']],
 ['standard','The Emerald Standard','The Grand Admiral',4,.37,.73,'dhfg',['d fg h Ih gf e d','f h jh g fe gh h','Ih gf gh fe d cd d']],
 ['cinders','Crown of Cinders','The Red Prince',8,.296,.24,'dfac',['d h d I hj I h','k ji h fe d fe d','h I k ji hg f ed']],
 ['orbit','The Hollow Orbit','The Lunar Fortress',9,.36,.84,'ebfe',['e b e gb f e b','i fe b i fe b e','b e gh i h fe e']],
 ['meridian','The Last Meridian','The Last Battery',10,.305,.38,'dhcd',['d d ah d fg h d','j ih fg h ec d h','d ef h j hg fe d']]
]
for(const [slug,title,role,source,beat,,,answers] of gates){
 const [,,,clef,root,,,page,melody]=cues[source]
 const call=source===10?cues[5][8]:melody
 const phrases=[call[0],answers[0],call[1],answers[1],melody[2],answers[2],melody.at(-1)]
 cues.push([slug,title,role,clef,root,beat,source,page,phrases])
}
const rate=22050,tau=2*Math.PI
function frequency(note,clef){
 const pos=note.toLowerCase().charCodeAt(0)-(clef===4?99:97)
 const key=57+12*Math.floor(pos/7)+[0,2,4,5,7,9,11][(pos+7)%7]-(note==='I'?1:0)
 return 440*2**((key-69)/12)
}
const tri=x=>1-4*Math.abs(x%1-.5)
const wave=Float32Array.from({length:2048},(_,i)=>{
 let v=0
 for(let h=1;h<=13;h+=2)v+=Math.sin(tau*i*h/2048)/h
 return v
})
const pulse=x=>wave[Math.floor(x*2048)&2047]
const limit=x=>Math.max(0,Math.min(1,x))
function program(index){
 const [,,,clef,root,beat,,,phrases]=cues[index]
 const notes=[]
 let cursor=0
 const passes=index>=6&&index<=10?1:2
 for(let pass=0;pass<passes;pass++){
  for(const phrase of phrases){
   const groups=phrase.split(' ')
   groups.forEach((group,i)=>{
    for(let j=0;j<group.length;j++){
     const end=i===groups.length-1&&j===group.length-1
     const beats=end?2:group.length>1?.75:1
     notes.push([Math.round(cursor*beat*rate),beats*beat,frequency(group[j],clef),pass])
     cursor+=beats
    }
   })
   cursor=Math.ceil(cursor+.45)
  }
 }
 return {beat,notes,base:frequency(root,clef),length:Math.round(Math.ceil((cursor+1)/2)*2*beat*rate)}
}
// A small dark hall for the chant alone. Four damped delays feed two
// diffusers. Render once per cue so the live mixer has no extra audio nodes.
function* chapel(chant){
 const taps=[887,1031,1193,1327].map(n=>({
  buf:new Float32Array(n),i:0,low:0,feedback:10**(-3*n/(rate*1.45))
 }))
 const diffuse=[347,113].map(n=>({buf:new Float32Array(n),i:0}))
 let highPass=0
 for(let k=0;k<chant.length;k++){
  highPass+=.05*(chant[k]-highPass)
  const input=chant[k]-highPass
  let wet=0
  for(const d of taps){
   const delayed=d.buf[d.i]
   d.low+=.35*(delayed-d.low)
   d.buf[d.i]=input+d.low*d.feedback
   if(++d.i===d.buf.length)d.i=0
   wet+=d.low
  }
  for(const d of diffuse){
   const out=d.buf[d.i]-.58*wet
   d.buf[d.i]=wet+.58*out
   if(++d.i===d.buf.length)d.i=0
   wet=out
  }
  chant[k]=.97*chant[k]+.074*wet
  if(k%4096===4095)yield
 }
}
// Yield between blocks so preparing a new cue never occupies a whole combat frame.
function* render(index){
 const {beat,notes,base,length}=program(index)
 const layers=Array.from({length:3},()=>new Float32Array(length))
 const [chant,bass,choir]=layers
 const gate=gates[index-11]
 const pedal=gate&&Array.from(gate[6],note=>frequency(note,cues[index][3])/4)
 const soft=index===1||index===6
 const delay=Math.round(beat*rate*1.5)
 for(const [offset,duration,f,pass] of notes){
  const tail=soft?.23:.11
  const end=Math.min(length-offset,Math.round((duration+tail)*rate))
  for(let j=0;j<end;j++){
   const t=j/rate,x=f*t
   const env=limit(t/.015)*(.72+.28*Math.exp(-9*t))*Math.exp(-Math.max(0,t-duration*.90)*5/tail)
   const body=gate?gate[5]:soft?.8:index===3?.26:.46
   const voice=(body*tri(x)+(1-body)*pulse(x))*.33+.145*tri(x*.5)
   const glint=.068*pulse(2*x*1.001)*Math.exp(-9*t)
   const y=(voice+glint+(pass?.072*pulse(x*1.004):0))*env
   const k=offset+j
   chant[k]+=y
   if(k+delay<length)chant[k+delay]+=y*(soft?.19:.105)
   if(k+2*delay<length)chant[k+2*delay]+=y*.048
   // Sustained octave doubling and a slow reed swell follow the chant.
   const sustain=limit(t/.04)*limit((end-j)/(rate*.085))
   bass[k]+=.145*tri(.5*x)*sustain
   choir[k]+=(.095*tri(x*.997)+.068*pulse(x*.501)+.045*tri(x*2.002))*sustain
   if(j%8192===8191)yield
  }
  yield
 }
 yield* chapel(chant)
 // Let a soft open fifth bloom in the rests between phrases.
 let note=0,bloom=0
 const attack=1-Math.exp(-1/(rate*.24)),release=1-Math.exp(-1/(rate*.14))
 for(let k=0;k<length;k++){
  if(note+1<notes.length&&k>=notes[note+1][0])note++
  const resting=k>=notes[note][0]+notes[note][1]*rate
  bloom+=resting?(1-bloom)*attack:-bloom*release
  const t=k/rate
  const fade=limit(t/.14)*limit((length-1-k)/rate/.65)
  const root=base*t/4
  if(gate){
   const pos=t/(beat*2),part=pos%1
   const swell=Math.sin(Math.PI*part)**2
   const freq=pedal[Math.floor(pos)%pedal.length]
   bass[k]+=.12*swell*tri(freq*t)
   choir[k]+=.08*swell*(pulse(freq*3*t)+tri(freq*4.01*t))
  }
  const air=(.013+.045*bloom)*(Math.sin(tau*root*3)+.58*Math.sin(tau*root*2.004))
  chant[k]=fade*(chant[k]+.112*tri(root)+.042*tri(root*2)+air)
  bass[k]=fade*(bass[k]+.078*tri(root))
  choir[k]=fade*(choir[k]+.045*tri(root*1.5))
  if(k%4096===4095)yield
 }
 return layers
}
return {cues,rate,program,render,limit}
})()
