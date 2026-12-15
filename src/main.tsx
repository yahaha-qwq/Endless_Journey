import {useEffect,useReducer,useState} from 'react'
import {createRoot} from 'react-dom/client'
import {ChevronRight,UsersRound,BookOpen,X,Dices,Mars,Venus} from 'lucide-react'
import {classes,tuning} from './config.ts'
import {advance,resume,start} from './engine/adventure.ts'
import {describe,type Game} from './engine/model.ts'
import {left} from './engine/social.ts'
import {enable,sound} from './audio.ts'
import {art,Context,Icon,time,type Panel,type UI} from './ui/common.tsx'
import {Adventure} from './ui/adventure.tsx'
import {Chat,Friends,Refuge,Settlement} from './ui/social.tsx'
import {FaceOff,Report} from './ui/battle.tsx'
import {DebugDock,inspect,Records} from './ui/records.tsx'
import './style.css'
import './journey.css'

const key='endless-journey.v1'
const retired=new WeakSet<Game>()
let snapshot:string|null=null
function store(game:Game){
  if(retired.has(game)||localStorage.getItem(key)!==snapshot)return false
  const next=JSON.stringify(game)
  localStorage.setItem(key,next)
  snapshot=next
  return true
}
function readGame(raw:string|null):Game|null{
  if(!raw)return null
  const game:Game=JSON.parse(raw)
  if(game.version!==1)return null
  resume(game)
  return game
}
function restore(){
  snapshot=localStorage.getItem(key)
  const game=readGame(snapshot)
  if(!game)return null
  advance(game,Date.now(),true)
  store(game)
  return game
}
function Onboarding({begin}:{begin:(game:Game)=>void}){
  const [role,select]=useState(0)
  const [female,switchLook]=useState(false)
  const [name,type]=useState('')
  const [naming,next]=useState(false)
  const hero=classes[role],offset=female?5:0
  return <div className="creation">
    <div className="camp">
      <header><h1>Endless Journey</h1><div className="ornament">{naming?'The last fire':'Choose your hero'}</div></header>
      <div className="silhouettes">{[1,2,3,4].map(delta=><img key={delta} src={art('hero',offset+(role+delta)%5)} alt=""/>)}</div>
      <img key={role+offset} className="chosen" src={art('hero',role+offset)} alt={`${female?'Female':'Male'} ${hero.name}`}/>
      <div className="embers">{Array.from({length:18},(_,index)=><i key={index} style={{left:`${8+index*13%45}%`,animationDelay:`-${index*.47}s`}}/>)}</div>
      <div className="heroTitle"><h2>{hero.name}</h2><p>{hero.motto}</p></div>
    </div>
    {!naming?<section className="choices">
      <div className="classes">{classes.map((option,index)=><button key={option.name} aria-pressed={index===role} onClick={()=>select(index)}><Icon id={index} size={44}/><span>{option.name}</span></button>)}</div>
      <div className="row looks"><span className="label">Appearance</span><button aria-pressed={!female} onClick={()=>switchLook(false)}><Mars/>Male</button><button aria-pressed={female} onClick={()=>switchLook(true)}><Venus/>Female</button></div>
      <button className="primary big" onClick={()=>next(true)}>Continue <ChevronRight/></button>
    </section>:<form className="choices" onSubmit={event=>{event.preventDefault();if(name.trim())begin(start(name.trim(),role+offset))}}>
      <p className="lore">Beyond the last fire, the road never ends. Hunt the shadows, grow stronger and meet fellow travelers along the way.</p>
      <div className="row"><input placeholder="Hero name" aria-label="Hero name" value={name} onChange={event=>type(event.target.value)} maxLength={16}/><button type="button" aria-label="Random name" onClick={()=>type(['Rowan','Kael','Eira','Alden','Raven'][Math.floor(Math.random()*5)])}><Dices/></button></div>
      <div className="row"><button type="button" onClick={()=>next(false)}>Back</button><button disabled={!name.trim()} className="primary big grow">Start Adventure</button></div>
    </form>}
  </div>
}
function App(){
  const [game,setGame]=useState(restore)
  const [tab,setTab]=useState(1)
  const [stack,panels]=useState<Panel[]>([])
  const [,render]=useReducer((value:number)=>value+1,0)
  function syncSave(){
    const raw=localStorage.getItem(key)
    if(raw===snapshot)return false
    const latest=readGame(raw)
    snapshot=raw
    if(!game||!latest||game.name!==latest.name||game.avatar!==latest.avatar){
      if(game)retired.add(game)
      panels([])
      setTab(1)
      setGame(latest)
    }else{
      if(game.party?.start!==latest.party?.start||game.party?.who!==latest.party?.who)panels([])
      for(const field of Object.keys(game) as (keyof Game)[])if(!(field in latest))delete game[field]
      Object.assign(game,latest)
      render()
    }
    return true
  }
  useEffect(()=>{
    const changed=(event:StorageEvent)=>{if(event.storageArea===localStorage&&(event.key===key||event.key===null))syncSave()}
    window.addEventListener('storage',changed)
    syncSave()
    return ()=>window.removeEventListener('storage',changed)
  },[game])
  useEffect(()=>{
    const resize=()=>document.documentElement.style.setProperty('--height',`${window.visualViewport?.height??innerHeight}px`)
    resize()
    window.visualViewport?.addEventListener('resize',resize)
    return ()=>window.visualViewport?.removeEventListener('resize',resize)
  },[])
  useEffect(()=>{
    if(!game)return
    let saved=game.now
    const update=(away=false)=>{
      if(document.hidden)return
      const previousReport=game.battleReport,previousParty=game.party
      advance(game,Date.now(),away)
      sound(game)
      if(away||game.battleReport!==previousReport||game.party!==previousParty||game.now-saved>=1000){
        if(!store(game))syncSave()
        saved=game.now
      }
      render()
    }
    const persist=()=>store(game)
    const visibility=()=>{
      if(document.hidden){persist();return}
      syncSave()
      if(!retired.has(game))update(true)
    }
    const clock=window.setInterval(update,125)
    window.addEventListener('pagehide',persist)
    document.addEventListener('visibilitychange',visibility)
    return ()=>{clearInterval(clock);window.removeEventListener('pagehide',persist);document.removeEventListener('visibilitychange',visibility)}
  },[game])
  const pending=game?.encounter
  if(!game)return <Onboarding begin={created=>{enable();if(store(created))setGame(created);else syncSave()}}/>
  const save=()=>{if(!store(game))syncSave();render()}
  const open:UI['open']=(title,body,screen)=>panels(previous=>[...previous,{title,body,screen}])
  const close=(steps=1)=>panels(previous=>previous.slice(0,-steps))
  const go=(target:number)=>{setTab(target);panels([])}
  const reset=()=>{if(syncSave())return;retired.add(game);localStorage.removeItem(key);snapshot=null;setGame(null);go(1)}
  const confirm:UI['confirm']=(text,action,label='Confirm')=>open('Confirm',()=> <><p>{text}</p><div className="row"><button className="grow" onClick={()=>close()}>Cancel</button><button className="primary grow" onClick={()=>{close();action()}}>{label}</button></div></>)
  const ui={game,open,close,go,save,reset,confirm}
  const seconds=left(game),ending=!!game.party&&seconds<=tuning.ending
  const unread=game.unread.reduce((sum,amount)=>sum+amount,0)
  const badge=ending?`Ends in ${time(seconds)}`:unread?'New Message':pending?pending.kind===4?'Tavern ahead!':'New Encounter':game.uniques.length?'Unique Found!':''
  function focus(){
    if(!game)return
    go(1)
    if(ending)return
    if(unread){
      const who=game.unread.findIndex(amount=>amount>0)
      if(game.party?.who!==who)open('Messages',()=> <Chat who={who}/>)
    }else if(!pending&&game.uniques.length)inspect(ui,game.uniques[0])
  }
  const showReport=!!game.battleReport&&!stack.length&&tab===1
  const summary=!showReport&&!stack.length&&(game.offline||game.settlement)
  const dismiss=()=>{if(stack.length)close();else if(game.offline)game.offline=undefined;else game.settlement=undefined;save()}
  const layers:Panel[]=summary?[game.offline?{title:'Welcome back',body:()=> <><Icon id={13} size={62}/><p>{time(game.offline!.seconds)} away · Rewards credited</p><h3>{describe(game.offline!.reward)}</h3>
    {game.offline!.bondBonus&&<small className="gold">Includes Bond bonus · {describe(game.offline!.bondBonus)}</small>}
    <button className="primary" onClick={dismiss}>Continue</button></>}:{title:'Journey Complete',body:()=> <Settlement/>}]:stack
  const note=game.notice
  return <Context.Provider value={ui}><main className={game.settings.reduced?'reduced':''} onPointerDown={enable} onClick={save} onSubmit={save} onKeyDown={event=>{if(event.key==='Escape'&&layers.length)dismiss()}}>
    {game.refuge?<div inert={!!layers.length} className="shelter"><Refuge/></div>:<><div className="pages" inert={!!layers.length||!!game.combat?.intro||showReport}>
      {tab===1?<Adventure reading={!layers.length&&!showReport}/>:tab===0?<Friends/>:<Records/>}
    </div>
    <nav inert={!!layers.length||!!game.combat?.intro||showReport}>
      <button className={tab===0?'active':''} onClick={()=>go(0)}><UsersRound/>Friends</button>
      <button aria-label="Adventure" className={`crest ${tab===1?'active':''} ${ending?'ending':''}`} onClick={focus}>
        <Icon id={22} size={68}/><span>Adventure</span>
        {badge&&<b key={ending?'ending':badge} className="bubble">{badge}</b>}
        {!!unread&&<em>{unread}</em>}{pending&&<em className="eventDot">!</em>}{!!game.uniques.length&&<em className="uniqueDot">U</em>}
      </button>
      <button className={tab===2?'active':''} onClick={()=>go(2)}><BookOpen/>Records</button>
    </nav></>}
    {!!game.combat?.intro&&<FaceOff/>}
    {showReport&&<Report/>}
    {layers.map((panel,index)=><div key={index+panel.title} className="shade" hidden={index!==layers.length-1&&panel.screen!=='shop'} inert={index!==layers.length-1} onClick={event=>{if(event.target===event.currentTarget)dismiss()}}>
      <section role="dialog" aria-label={panel.title} className={`sheet ${panel.screen==='shop'?'fullscreen shop':panel.screen==='merchant'?'fullscreen encounter':panel.screen??''}`}><header className="row"><h2 className="grow">{panel.title}</h2><button className="plain" aria-label="Close" onClick={dismiss}><X/></button></header><div className="body stack">{panel.body()}</div></section>
    </div>)}
    {!game.refuge&&!game.combat?.intro&&!showReport&&note&&note.until>game.now&&<div key={note.until} className={'toast '+note.tone} role="status">{note.text}</div>}
  </main><DebugDock/></Context.Provider>
}
createRoot(document.getElementById('root')!).render(<App/>)
