import {Footprints,Plus,Swords} from 'lucide-react'
import {classes,colors,currency,events,foes,profiles,rarities,sceneTiming,zones} from '../config.ts'
import {busy,challengeMilestone,enemy,selectSkill} from '../engine/adventure.ts'
import {skillIcon,skillName,stats} from '../engine/growth.ts'
import {describe,type Fight} from '../engine/model.ts'
import {art,Icon,Meter,time,useGame} from './common.tsx'
import {Skills} from './records.tsx'
import {Road} from './road.tsx'

const threat={normal:'',elite:'Elite',boss:'Milestone Boss',roaming:'Wandering Boss'}

export function Report(){
  const {game,go}=useGame()
  const report=game.battleReport!
  const {won,kind,index,seconds,drops,reward,stage}=report
  const icons={xp:20,gold:13,essence:24,skills:21,weapons:22}
  const rate=(value:number)=>Math.round(value/seconds).toLocaleString('en-US')
  const finish=()=>{game.battleReport=undefined}
  return <section role="dialog" aria-label="Battle report" className={`report ${won?'victory':'defeat'}`}>
    <div className="insignia"><svg viewBox="0 0 200 200" aria-hidden="true">
      <circle cx="100" cy="100" r="80" stroke="currentColor" fill="none"/>
      <circle cx="100" cy="100" r="75" stroke="currentColor" strokeDasharray="2 5" fill="none"/>
      {[-1,1].map(side=><g key={side} transform={`translate(100 100) scale(${side} 1)`}>
        {Array.from({length:11},(_,leaf)=><path key={leaf} transform={`rotate(${leaf*13-62})`} d="M 80 8 Q 97 8 95 -11 Q 84 -6 80 8" fill="currentColor"/>)}</g>)}
      <path d="M100 0 L104 13 116 17 104 21 100 34 96 21 84 17 96 13Z" fill="currentColor"/>
    </svg><Icon id={22} size={120}/></div>
    <h1>{won?'Victory':'Defeat'}</h1>
    <div className="opponent">{threat[kind]} · {foes[index]}</div>
    <b>Battle time　{time(Math.ceil(seconds))}</b>
    <div className="rates">{[report.dealt,report.healed,report.taken].map((amount,position)=><div key={position}><b>{rate(amount)}</b><small>{['Damage','Healing','Taken'][position]} / sec</small></div>)}</div>
    {won?<div className="spoils"><div className="ornament">Rewards received</div><div className="haul">
      {drops.map(item=><div key={item.id} style={{color:colors[item.rarity]}}><Icon id={item.baseId}/>{rarities[item.rarity]}</div>)}
      {(Object.keys(reward) as (keyof typeof reward)[]).map(key=><div key={key}><Icon id={icons[key]}/><b>×{reward[key]}</b>{currency[key]}</div>)}
    </div>{report.bondBonus&&<small>Includes Bond bonus · {describe(report.bondBonus)}</small>}
    {drops.map(item=><small key={item.id} style={{color:colors[item.rarity]}}>{item.name} · Lv. {item.itemLevel}</small>)}</div>:<p>Recover on the road. Upgrade your gear or skills before your next challenge.</p>}
    <div className="row">
      <button className="grow" onClick={()=>{finish();go(2)}}>{won?'View gear':'Improve hero'}</button>
      {!won&&kind==='boss'?<button className="grow primary" onClick={()=>{finish();challengeMilestone(game)}}>Retry Boss</button>:<button className="grow primary" onClick={finish}>{won&&kind==='boss'?'Next Area':'Continue'}</button>}
    </div>
    {kind==='boss'&&(won?<small>Unlocked · {zones[(stage+1)%3]}</small>:<button className="plain" onClick={finish}>Keep adventuring</button>)}
  </section>
}

function Runner({avatar,ally=false}:{avatar:number,ally?:boolean}){
  const first=avatar%5+(avatar>=5?10:0)
  return <div className={'runner '+(ally?'ally':'lead')}>
    <img src={art('stride',first)} alt={ally?'Companion':classes[avatar%5].name}/>
    <img src={art('stride',first+5)} alt=""/>
  </div>
}

function Waypoint(){
  const {game}=useGame()
  const {kind,approach}=game.encounter!
  const monster=kind===2?enemy(game,'elite'):null
  return <div className={'waypoint '+(monster?'hostile':'')}>
    <small>{monster?`Danger · ${events[kind]}`:approach?'Along the road':'Journey paused'}</small>
    <b>{monster?foes[monster.index]:events[kind]}</b>
    {monster&&<small>{monster.max} HP　{monster.attack} ATK</small>}
  </div>
}

function SkillBar(){
  const {game,open}=useGame()
  return <div className="skillBar">
    {game.loadout.slice(1,4).map((id,index)=>{
      const slot=index+1,remaining=game.cooldowns[slot],selected=game.priority===slot
      const name=id>0?skillName(game,id):`Equip skill ${slot}`
      return <button className={`tile ${selected?'queued':''}`} key={slot} disabled={!!game.combat?.intro&&id<0} aria-pressed={selected} aria-label={name}
        onClick={()=>id>0?selectSkill(game,slot):open('Skills',()=> <Skills initial={slot}/>)}>
        {id>0?<><Icon id={skillIcon(game,id)} size={44}/>{remaining>0&&<span className="cd">{Math.ceil(remaining)}</span>}{selected&&<b>Next</b>}</>:<Plus/>}
      </button>
    })}
  </div>
}

export function FaceOff(){
  const {game}=useGame()
  const target=game.combat!
  const duration=target.kind==='elite'?sceneTiming.eliteIntro:sceneTiming.bossIntro
  return <div className="faceOff" role="dialog" aria-label={foes[target.index]}>
    <div className="challengeTitle">
      <div className="ribbon"><div className="ornament">{threat[target.kind]}</div><h1>{foes[target.index]}</h1></div>
      <Meter value={target.intro!} max={duration} kind="red"/>
      <p>{game.priority?`Opening with ${skillName(game,game.loadout[game.priority])}`:game.loadout.slice(1,4).some(id=>id>0)?'Tap a skill to open the fight':'Preparing your core attack'}</p>
      <SkillBar/>
    </div>
  </div>
}

function Target({foe}:{foe:Fight}){
  const {game}=useGame()
  return <>
    <div className={'rival '+foe.kind}>{busy(game)&&<div className="summon"/>}<img src={art('foe',foe.index)} alt=""/></div>
    <div className="enemy">{busy(game)&&<small>{threat[foe.kind]}</small>}
      {foes[foe.index]} · {foe.hp}<Meter value={foe.hp} max={foe.max} kind="red"/>
    </div>
  </>
}

export function Scene(){
  const {game}=useGame()
  const {combat:foe,hit,hurt,party,encounter}=game
  const power=stats(game).values[2]
  const attacking=hit&&game.now-hit.at<650
  const tint=classes[game.role].tint
  const reaction=hurt&&game.now-hurt.at<560?(hurt.damage?'wounded':'evaded'):''
  const winding=foe&&!foe.intro&&foe.next<=sceneTiming.windup
  const movement=foe?'fighting':encounter&&!encounter.approach?'halted':'walking'
  return <div className={`field ${movement} ${busy(game)?'duel':''} ${foe?.intro?'facing':''} ${winding?'winding':''} ${reaction} ${encounter?'roadside':''}`}>
    <Road/>
    {encounter&&<Waypoint/>}
    <Runner avatar={game.avatar}/>
    {party&&<Runner ally avatar={profiles[party.who].avatar}/>}
    {foe&&<Target foe={foe}/>}
    {attacking&&<div key={hit.id} className={hit.opening||hit.manual?'impact':'strike'} style={{color:tint}}>
      <div className={'bolt role'+game.role}/><i/><strong className={'damage '+(hit.critical?'crit':'')}>−{hit.damage}</strong>
      <small className="cast">{hit.manual?'Cast · ':hit.opening?'Opening · ':''}{hit.skill}</small>
    </div>}
    {winding&&<div className="warning"/>}
    {hurt&&reaction&&<div className="counter" key={hurt.at}><i/><strong className="damage taken">{hurt.damage?'−'+hurt.damage:'Dodge'}</strong></div>}
    {game.notice?.tone==='level'&&game.now<game.notice.until&&<div className="levelRing"/>}
    <div className="controls row"><div className="orb" style={{backgroundPositionY:`${100*game.hp/power}%`}}><b>{Math.ceil(game.hp)}</b><small>HP / {power}</small></div>
      <div className="grow"><span className="auto">{foe?<Swords/>:<Footprints/>}{movement==='halted'?'Paused':'Auto'}</span>
        {!encounter&&<small>{game.priority?`Next · ${skillName(game,game.loadout[game.priority])}`:'Tap to cast'}</small>}
      </div>
      {!encounter&&<SkillBar/>}
    </div>
  </div>
}
