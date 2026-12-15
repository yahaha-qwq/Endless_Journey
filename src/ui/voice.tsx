import {useEffect,useRef,useState} from 'react'
import {Mic,Pause,Play,RotateCcw,Square,X} from 'lucide-react'
import {conversation} from '../config.ts'
import {chatPrice} from '../engine/social.ts'
import {clearVoice,pauseVoice,playVoice,readVoice,recordVoice,saveVoice,type Recording} from '../voice.ts'
import {time,useGame} from './common.tsx'

export function VoicePlayer({seconds,id,blob}:{seconds:number,id?:string,blob?:Blob}){
  const source=useRef<HTMLAudioElement>(null)
  const [playing,play]=useState(false)
  const [progress,seek]=useState(0)
  const [missing,fail]=useState(false)
  useEffect(()=>{
    const audio=source.current!
    const hide=()=>{if(document.hidden)pauseVoice(audio)}
    const stop=()=>pauseVoice(audio)
    document.addEventListener('visibilitychange',hide)
    window.addEventListener('pagehide',stop)
    return ()=>{
      document.removeEventListener('visibilitychange',hide)
      window.removeEventListener('pagehide',stop)
      pauseVoice(audio)
      if(audio.src)URL.revokeObjectURL(audio.src)
    }
  },[])
  async function toggle(){
    const audio=source.current!
    if(!audio.paused){pauseVoice(audio);return}
    try{
      if(!audio.src){
        const data=blob??await readVoice(id!)
        if(!source.current||document.hidden)return
        if(!data){fail(true);return}
        if(!audio.src)audio.src=URL.createObjectURL(data)
      }
      await playVoice(audio)
    }catch{fail(true)}
  }
  return <button type="button" disabled={missing} className="plain voicePlayer" onClick={toggle}
    aria-label={missing?'Voice unavailable':`${playing?'Pause':'Play'} ${blob?'preview':'voice'}`}>
    <audio ref={source} onTimeUpdate={event=>seek(event.currentTarget.currentTime)} onPlaying={()=>play(true)}
      onError={event=>{pauseVoice(event.currentTarget);fail(true)}} onPause={()=>play(false)}
      onEnded={event=>{pauseVoice(event.currentTarget);seek(0)}}/>
    {missing?'Voice unavailable':<>{playing?<Pause/>:<Play/>}<progress value={progress} max={seconds}/>{Math.ceil(seconds)}s</>}
  </button>
}

export function Recorder({who,close}:{who:number,close:()=>void}){
  const {game,postVoice}=useGame()
  const [clip,preview]=useState<Recording>()
  const [error,warn]=useState('')
  const [sending,busy]=useState(false)
  const [elapsed,tick]=useState<number>()
  const [levels,wave]=useState<number[]>([])
  const [request,retry]=useState(0)
  const recorder=useRef<ReturnType<typeof recordVoice>|undefined>(undefined)
  const live=useRef(false)
  const trip=useRef(game.party?.who===who?game.party.start:undefined)
  const price=chatPrice(game,who,true)
  useEffect(()=>{
    let current=true
    live.current=true
    const cancel=()=>{current=false;live.current=false;recorder.current?.cancel();recorder.current=undefined}
    const leave=()=>{cancel();close()}
    const hide=()=>{if(document.hidden)leave()}
    async function begin(){
      if(!window.isSecureContext||!navigator.mediaDevices?.getUserMedia||!window.MediaRecorder){
        warn('Use HTTPS or localhost and a browser with microphone support.');return
      }
      let stream:MediaStream|undefined
      try{
        stream=await navigator.mediaDevices.getUserMedia({audio:true})
        if(!current||document.hidden){stream.getTracks().forEach(track=>track.stop());return}
        recorder.current=recordVoice(stream,(seconds,level)=>{
          tick(seconds);wave(previous=>[...previous.slice(-21),level])
        },result=>{
          recorder.current=undefined
          if(!current)return
          if(!result)warn('Recording interrupted. Please retry.')
          else if(result.seconds<conversation.minVoice)warn(`Record for at least ${conversation.minVoice} second.`)
          else preview(result)
        })
      }catch(reason){
        stream?.getTracks().forEach(track=>track.stop())
        if(current)warn(reason instanceof DOMException&&reason.name==='NotAllowedError'?'Microphone blocked. Allow access and retry.':'Microphone unavailable. Check device and browser permissions.')
      }
    }
    document.addEventListener('visibilitychange',hide)
    window.addEventListener('pagehide',leave)
    void begin()
    return ()=>{cancel();document.removeEventListener('visibilitychange',hide);window.removeEventListener('pagehide',leave)}
  },[request,who])
  async function submit(){
    if(!clip||sending)return
    busy(true);warn('')
    let saved:string|undefined
    try{
      const id=crypto.randomUUID()
      await saveVoice(id,clip.blob)
      saved=id
      const sameTrip=trip.current===(game.party?.who===who?game.party.start:undefined)
      if(live.current&&sameTrip&&price===chatPrice(game,who,true)&&postVoice(who,{id,seconds:Math.ceil(clip.seconds),mime:clip.blob.type})){
        close();return
      }
      warn('Conversation or balance changed. Not sent.')
    }catch{warn('Could not save this note. Check browser storage.')}
    if(saved)try{await clearVoice([saved])}catch{warn('Not sent. Clear site data to remove the unsent recording.')}
    busy(false)
  }
  const again=()=>{warn('');preview(undefined);tick(undefined);wave([]);retry(value=>value+1)}
  return <div className="composer">
    <div className="row">
      <button disabled={sending} aria-label="Cancel recording" onClick={close}><X/></button>
      {clip?<><VoicePlayer blob={clip.blob} seconds={clip.seconds}/>
        <button disabled={sending} aria-label="Record again" onClick={again}><RotateCcw/></button>
        <button className="primary" disabled={sending||price>game.wallet.gold} onClick={submit}>Send · {price?`${price} G`:'Free'}</button>
      </>:error?<button className="grow" onClick={again}><Mic/>Retry</button>:elapsed===undefined?<small>Waiting for microphone…</small>:<>
        <span className="wave grow">{levels.map((level,index)=><i key={index} style={{height:`${3+level*24}px`}}/>)}</span>
        <b>{time(Math.floor(elapsed))}</b><button className="dangerBtn" onClick={()=>recorder.current?.stop()}><Square size={14} fill="currentColor"/>Stop</button>
      </>}
    </div>
    <small role="status">{error||(clip&&price>game.wallet.gold?'Not enough Gold.':`Local only · ${conversation.minVoice}–${conversation.maxVoice}s · No upload`)}</small>
  </div>
}
