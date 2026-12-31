import './score.js'
import {writeFileSync} from 'node:fs'
const {rate,cues,render:generate,limit}=globalThis.PilgrimScore
function wav(data){
 const header=Buffer.alloc(44)
 header.write('RIFF');header.writeUInt32LE(data.length+36,4);header.write('WAVEfmt ',8)
 header.writeUInt32LE(16,16);header.writeUInt16LE(1,20);header.writeUInt16LE(1,22)
 header.writeUInt32LE(rate,24);header.writeUInt32LE(rate*2,28);header.writeUInt16LE(2,32);header.writeUInt16LE(16,34)
 header.write('data',36);header.writeUInt32LE(data.length,40)
 return Buffer.concat([header,data])
}
function render(index){
 const it=generate(index)
 let step
 do{step=it.next()}while(!step.done)
 const [lead,bass,choir]=step.value
 const n=lead.length,pcm=Buffer.alloc(n*2)
 let peak=0,energy=0
 for(let i=0;i<n;i++){
  const rise=limit((i/n-.32)*4)
  const low=[.45,.27,.94,.87,.82,1,.18,.72,.7,.64,.85][index]??1
  const high=[.32,0,.83,.64,.7,1,0,.44,.6,.42,.74][index]??1
  const v=.94*Math.tanh(1.29*(lead[i]+bass[i]*low*(.4+.6*rise)+choir[i]*high*(.15+.85*rise)))
  peak=Math.max(peak,Math.abs(v));energy+=v*v
  pcm.writeInt16LE(Math.round(32767*v),i*2)
 }
 return {name:cues[index][0],out:wav(pcm),seconds:n/rate,peak,rms:Math.sqrt(energy/n)}
}
function album(folder){
 const results=[],parts=[],list=['#EXTM3U']
 for(let i=0;i<cues.length;i++){
  const {out,...meta}=render(i)
  writeFileSync(folder+meta.name+'.wav',out)
  parts.push(out.subarray(44))
  list.push('#EXTINF:'+Math.round(meta.seconds)+','+cues[i][1],meta.name+'.wav')
  results.push(meta)
 }
 writeFileSync(folder+'Pilgrims-Path.wav',wav(Buffer.concat(parts)))
 writeFileSync(folder+'Pilgrims-Path.m3u',list.join('\n')+'\n')
 return results
}
export {render,album}
