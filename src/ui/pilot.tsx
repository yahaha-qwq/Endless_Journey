import {useEffect,useRef,type PointerEvent} from 'react'
import {ArrowUp,Footprints,LockKeyhole,Swords} from 'lucide-react'
import {controls,prologue,training} from '../config.ts'
import {findItem} from '../engine/growth.ts'
import {input,nextScene,release} from '../engine/adventure.ts'
import {art,Icon,Meter,useGame} from './common.tsx'
import {Inventory,Skills} from './records.tsx'
import {SkillBar} from './battle.tsx'

export function Opening(){
  const {game}=useGame()
  const {scene,sceneTime}=game.journey
  const frame=prologue[scene]
  return <button className="opening plain" aria-label="Continue story" onClick={()=>nextScene(game)}>
    <img key={scene} src={art(frame.scene,frame.image)} alt=""/>
    <span className="storyWords" key={frame.title}><span className="ornament">Prologue · {scene+1} / {prologue.length}</span>
      <strong>{frame.title}</strong>{frame.body}<small>Tap to continue</small>
      <span className="storyTime" style={{width:`${100*sceneTime/controls.storySeconds}%`}}/>
    </span>
  </button>
}

export function Lesson(){
  const {game,open}=useGame()
  const step=game.journey.guide
  if(step==='done'||step==='report'||game.combat?.intro)return null
  const chest=step==='chest'&&game.encounter?.approach===0
  const weapon=findItem(game,game.journey.weaponId)
  const armed=!!game.gear[0]
  const lessons={
    core:['01','Learn your first skill','Your first skill is in your collection. Equip it before you leave.'],
    move:['02','Take the road','Drag the compass up and hold to walk. Steer left or right on the trail.'],
    attack:['03','Strike first','Hold Attack to strike. Release to stop.'],
    hunt:[armed?'05':'03',armed?'Reach level 2':`Hunt ${game.journey.hunts} / ${training.weaponKill}`,game.combat?'Hold Attack. Tap a glowing skill to cast.':'Push the compass up to find your next foe.'],
    gear:['04',weapon?'Magic weapon found!':'Arm yourself',weapon?`${weapon.name} dropped. Equip it for +${weapon.baseStats[1]} ATK.`:'Equip your weapon to gain attack power.'],
    upgrade:['05','Sharpen your skill','You reached level 2. Use Gold and Essence to upgrade your core slot.'],
    chest:['06','A roadside find',chest?'Open the chest. You’ll always find supplies, sometimes gear.':'Hold the compass up to approach the chest.'],
    road:['07','Reach 5 mi',game.combat?'Hold Attack and tap your skill.':'Keep moving toward the Grave Warden.'],
    challenge:['07','The Grave Warden','Tap the portrait to fight your first boss. Later challenges are optional.'],
    duel:['08','Defeat the Warden','Hold Attack and use your active skill when it lights up.'],
  }
  if(step==='story')return null
  const [number,title,body]=lessons[step]
  const panel=['core','gear','upgrade'].includes(step)
  const soft=['hunt','road','duel'].includes(step)
  if(soft)return <div className="trailHint"><b>{number} · {title}</b> {body}</div>
  return <div className="guideNote" key={step} role="status">
    <small className="ornament">Journey · {number} / 08</small><h2>{title}</h2><p>{body}</p>
    {panel&&<button className="primary lessonTarget" onClick={()=>step==='gear'?open('Inventory',()=> <Inventory initial={0}/>):open('Skills',()=> <Skills/>)}><Icon id={step==='gear'?14:20} size={28}/>{step==='gear'?'Open inventory':'Open skills'}</button>}
  </div>
}

export function Pilot(){
  const {game}=useGame()
  const {journey,combat,encounter}=game
  const step=journey.guide
  const stick=useRef<number|null>(null),attack=useRef<number|null>(null)
  const playing=['hunt','road','duel','done'].includes(step)
  const canMove=(playing||step==='move'||step==='chest')&&encounter?.approach!==0
  const canAttack=!!combat&&!combat.intro&&(playing||step==='attack')
  const auto=journey.autoBattle&&game.level>=controls.battle
  useEffect(()=>{
    if(!canAttack){attack.current=null;input(game).held=input(game).tap=false}
    if(!canMove){stick.current=null;input(game).forward=input(game).side=0}
  },[game,canAttack,canMove])
  useEffect(()=>{
    const reset=()=>{stick.current=attack.current=null;release(game)}
    window.addEventListener('blur',reset)
    document.addEventListener('visibilitychange',reset)
    return ()=>{reset();window.removeEventListener('blur',reset);document.removeEventListener('visibilitychange',reset)}
  },[game])
  function move(event:PointerEvent<HTMLButtonElement>){
    if(stick.current!==event.pointerId)return
    const rect=event.currentTarget.getBoundingClientRect()
    const horizontal=(event.clientX-rect.left-rect.width/2)/(rect.width*.3)
    const vertical=(rect.top+rect.height/2-event.clientY)/(rect.height*.3)
    const scale=Math.max(1,Math.hypot(horizontal,vertical))
    const keys=input(game)
    keys.side=Math.abs(horizontal)<.15?0:horizontal/scale
    keys.forward=vertical>.15?Math.min(1,vertical/scale*1.15):0
  }
  function stop(event:PointerEvent<HTMLButtonElement>){
    const keys=input(game)
    if(stick.current===event.pointerId){stick.current=null;keys.side=keys.forward=0}
    if(attack.current===event.pointerId){attack.current=null;keys.held=false;if(event.type==='pointercancel')keys.tap=false}
  }
  const keys=input(game)
  return <>
    <div className="autoSwitches" inert={step!=='done'}>
      {(['walk','battle'] as const).map(kind=>{
        const key=kind==='walk'?'autoWalk':'autoBattle'
        const level=controls[kind],locked=game.level<level
        return <button key={kind} aria-label={kind==='walk'?'Auto Walk':'Auto Battle'} aria-pressed={journey[key]} disabled={locked}
          onClick={()=>{journey[key]=!journey[key];game.unlock=undefined}}>
          {kind==='walk'?<Footprints/>:<Swords/>}<span>Auto {kind}<small>{locked?<><LockKeyhole/> Lv. {level}</>:journey[key]?'On':'Off'}</small></span>
        </button>
      })}
    </div>
    {game.unlock&&step==='done'&&<button className="unlockNote" onClick={()=>game.unlock=undefined}>{game.unlock} unlocked · Tap the switch to enable ×</button>}
    <div className="pilot" onContextMenu={event=>event.preventDefault()} onPointerDown={event=>{if(event.pointerType==='touch')event.preventDefault()}}>
      <button className="stick" aria-label="Move" disabled={!canMove} onPointerDown={event=>{
        if(stick.current!==null)return
        event.currentTarget.setPointerCapture(event.pointerId);stick.current=event.pointerId;move(event)
      }} onPointerMove={move} onPointerUp={stop} onPointerCancel={stop} onLostPointerCapture={stop}
        onKeyDown={event=>{if(event.key==='ArrowUp')keys.forward=1;if(event.key==='ArrowLeft')keys.side=-1;if(event.key==='ArrowRight')keys.side=1}}
        onKeyUp={()=>{keys.forward=keys.side=0}} onBlur={()=>{if(stick.current===null)keys.forward=keys.side=0}}>
        <ArrowUp/><i style={{transform:`translate(${keys.side*68}%,${-keys.forward*68}%)`}}/>
      </button>
      {!encounter&&<div className="attackPad">
        <div inert={!playing}><SkillBar/></div>
        <button className={'strikeButton '+(canAttack&&!auto?'lit':'')} aria-label="Attack" disabled={!canAttack}
          onPointerDown={event=>{
            if(attack.current!==null)return
            event.currentTarget.setPointerCapture(event.pointerId);attack.current=event.pointerId
            keys.held=true;keys.tap=true
          }} onPointerUp={stop} onPointerCancel={stop} onLostPointerCapture={stop}
          onClick={event=>{if(!event.detail)input(game).tap=true}}>
          <Swords/><span>{auto?'Auto':'Attack'}</span>
          {canAttack&&<Meter value={Math.max(0,1-game.cooldowns[0]/1.3)} max={1}/>}
        </button>
      </div>}
    </div>
  </>
}
