import {conversation} from './config.ts'
import {duck} from './audio.ts'

function clips<Value>(mode:IDBTransactionMode,run:(store:IDBObjectStore)=>()=>Value){
  return new Promise<Value>((resolve,reject)=>{
    const open=indexedDB.open('endless-journey-voice',1)
    open.onupgradeneeded=()=>open.result.createObjectStore('clips')
    open.onerror=()=>reject(open.error)
    open.onsuccess=()=>{
      const db=open.result
      try{
        const transaction=db.transaction('clips',mode)
        transaction.onabort=()=>reject(transaction.error)
        const result=run(transaction.objectStore('clips'))
        transaction.oncomplete=()=>resolve(result())
      }catch(error){reject(error)}finally{db.close()}
    }
  })
}
export const readVoice=(id:string)=>clips<Blob|undefined>('readonly',store=>{
  const request=store.get(id)
  return ()=>request.result
})
export const saveVoice=(id:string,data:Blob)=>clips('readwrite',store=>{
  store.add(data,id)
  return ()=>undefined
})
export const clearVoice=(ids:string[])=>clips('readwrite',store=>{
  for(const id of ids)store.delete(id)
  return ()=>undefined
})

export type Recording={blob:Blob,seconds:number}
let player:HTMLAudioElement|undefined
let recording=false
export function pauseVoice(audio:HTMLAudioElement){
  if(player===audio)player=undefined
  audio.pause()
  duck(audio,false)
}
export async function playVoice(audio:HTMLAudioElement){
  if(recording||document.hidden)return
  if(player&&player!==audio)pauseVoice(player)
  player=audio
  duck(audio,true)
  try{await audio.play()}catch(error){
    if(player===audio){pauseVoice(audio);throw error}
  }
}

export function recordVoice(stream:MediaStream,update:(elapsed:number,level:number)=>void,finish:(clip?:Recording)=>void){
  const mimeType=['audio/webm;codecs=opus','audio/mp4','audio/ogg;codecs=opus','audio/webm'].find(type=>MediaRecorder.isTypeSupported(type))
  const recorder=new MediaRecorder(stream,mimeType?{mimeType}:undefined)
  const chunks:Blob[]=[]
  const context=window.AudioContext?new AudioContext():undefined
  const analyser=context?.createAnalyser()
  const samples=new Uint8Array(256)
  let frame=0,timer=0,started=0,elapsed=0,lastUpdate=0,closed=false
  function release(){
    cancelAnimationFrame(frame)
    clearTimeout(timer)
    for(const track of stream.getTracks())track.stop()
    if(context&&context.state!=='closed')void context.close()
    recording=false
    duck(recorder,false)
  }
  function cancel(){
    if(closed)return
    closed=true
    if(recorder.state!=='inactive')recorder.stop()
    release()
  }
  function interrupt(){
    if(closed)return
    cancel();finish()
  }
  function stop(){
    if(closed||recorder.state==='inactive')return
    elapsed=Math.min(conversation.maxVoice,(performance.now()-started)/1000)
    recorder.stop()
    release()
  }
  function meter(){
    const now=performance.now()
    if(now-lastUpdate>65){
      lastUpdate=now
      analyser?.getByteTimeDomainData(samples)
      const peak=analyser?samples.reduce((level,value)=>Math.max(level,Math.abs(value-128)),0):0
      update((now-started)/1000,Math.min(1,peak/64))
    }
    frame=requestAnimationFrame(meter)
  }
  try{
    if(player)pauseVoice(player)
    if(context&&analyser){
      analyser.fftSize=samples.length
      context.createMediaStreamSource(stream).connect(analyser)
    }
    for(const track of stream.getTracks())track.onended=interrupt
    recorder.ondataavailable=event=>{if(event.data.size)chunks.push(event.data)}
    recorder.onerror=interrupt
    recorder.onstop=()=>{
      if(closed)return
      if(!elapsed||!chunks.length){interrupt();return}
      closed=true
      const blob=new Blob(chunks,{type:recorder.mimeType||chunks[0].type})
      finish({blob,seconds:elapsed})
    }
    recorder.start()
    started=performance.now()
    recording=true
    duck(recorder,true)
    timer=window.setTimeout(stop,conversation.maxVoice*1000)
    meter()
    return {stop,cancel}
  }catch(error){cancel();throw error}
}
