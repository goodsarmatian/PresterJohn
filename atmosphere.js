'use strict'
// Render a small seamless volume once, then drift its depth slices at different
// velocities. All decorative randomness stays out of the combat random stream.
const calmSky=!!globalThis.matchMedia?.('(prefers-reduced-motion: reduce)').matches
const glowAtlas=new Map()
function halo(q,r,ink,strength=.5){
 if(r<=0||strength<=0||!ink||ink.length!==7)return
 let tile=glowAtlas.get(ink)
 if(!tile){
  tile=document.createElement('canvas');tile.width=tile.height=96
  const g=tile.getContext('2d'),fade=g.createRadialGradient(48,48,0,48,48,48)
  if(!fade)return
  fade.addColorStop(0,ink);fade.addColorStop(.22,ink+'99')
  fade.addColorStop(.56,ink+'36');fade.addColorStop(1,ink+'00')
  g.fillStyle=fade;g.fillRect(0,0,96,96);glowAtlas.set(ink,tile)
 }
 c.save();c.globalAlpha*=strength;c.globalCompositeOperation='lighter'
 c.imageSmoothingEnabled=true;c.drawImage(tile,q.x-r,q.y-r,r*2,r*2);c.restore()
}
const skyFields=(()=>{
 let seed=43891
 function random(){seed=(1664525*seed+1013904223)>>>0;return seed/4294967296}
 const grains=Array.from({length:128},()=>[random(),random(),random(),random()])
 const field=Float32Array.from({length:256*256},random)
 function noise(x,y){
  const a=Math.floor(x),b=Math.floor(y)
  let u=x-a,v=y-b
  u*=u*(3-2*u);v*=v*(3-2*v)
  const row=(b&255)*256,next=((b+1)&255)*256,i=a&255,j=(a+1)&255
  return (field[row+i]*(1-u)+field[row+j]*u)*(1-v)+(field[next+i]*(1-u)+field[next+j]*u)*v
 }
 const layers=[]
 function bake(){
  const w=360,h=208
  for(let i=0;i<2;i++){
   const tile=document.createElement('canvas')
   tile.width=w;tile.height=h
   const g=tile.getContext('2d'),image=g.createImageData(w,h)
   if(!image)return
   for(let y=0;y<h;y++)for(let x=0;x<w;x++){
    const u=x/w,v=y/h
    const edge=Math.min(1,Math.min(u,1-u,v,1-v)*7)
    let fog=0,light=0
    const grain=noise(u*126,v*84)
    const wisp=noise(19*u+noise(u*9,v*6),v*13+i*53)
    const bend=noise(u*4+i*46,v*3)*1.3+.23*wisp+.045*grain
    for(let z=0;z<8;z++){
     const a=u*5+bend+z*.068,b=v*3+z*.056+i*48+.21*wisp+.026*grain
     const mass=.44*noise(a,b)+.25*noise(a*2,b*2)+.14*noise(a*5,b*5)+.07*noise(a*14,b*14)+.06*wisp+.04*grain
     const density=Math.max(0,mass-.435)*(1-fog)*.95
     light+=density*(1-.08*z);fog+=density
    }
    const pixel=(y*w+x)*4,hot=Math.max(0,light-.36)*2
    image.data[pixel]=i?126+hot*95:31+hot*90
    image.data[pixel+1]=i?65+hot*63:105+hot*112
    image.data[pixel+2]=i?162+hot*30:180+hot*78
    image.data[pixel+3]=Math.round(fog*edge*(88+78*grain+48*wisp))
   }
   g.putImageData(image,0,0);layers.push(tile)
  }
 }
 function paint(){
  if(!layers.length)return
  const time=calmSky?0:t,wrap=(x,w)=>((x%w)+w)%w
  c.save();c.imageSmoothingEnabled=true;c.globalCompositeOperation='lighter'
  layers.forEach((tile,i)=>{
   const w=1200-i*180,h=740-i*100
   const x=wrap(-p.x*(.056+i*.08)+time*(i?4:-2)+i*535,w)
   const y=wrap(-p.y*(.042+i*.052)+time*(i?1.4:-2.2)-130+i*352,h)
   c.globalAlpha=i?.38:.48
   for(const left of [x-w,x])for(const top of [y-h,y])c.drawImage(tile,left,top,w+1,h+1)
  })
  c.restore()
  if(!layers.length)return
  const tint=['#ff623e','#6986ff','#2ad6b1'][sectors[stage]?.[2]??1]
  halo({x:760,y:128},375,tint,.105)
  for(let i=0;i<(sparseEffects?32:grains.length);i++){
   const [x,y,z,j]=grains[i],drift=.04+z*z*.29
   const q={x:wrap(x*980-p.x*drift+time*(j-.5)*10,980)-10,
    y:wrap(y*560-p.y*drift-time*z*5,560)-10}
   const glow=.5+.42*Math.sin(time*1.6+x*90)
   if(i<20)halo(q,6+z*7,i%3?blue:gold,glow*.32)
   c.globalAlpha=glow
   box(q.x,q.y,1+z,1+z,i%3?'#a7d7fb':'#ffe1a8')
  }
  c.globalAlpha=1
 }
 bake()
 if(layers.length)document.documentElement.style.setProperty('--mist','url('+layers[0].toDataURL()+')')
 return {paint}
})()
