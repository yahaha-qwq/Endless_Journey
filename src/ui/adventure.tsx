import {useState,type RefObject} from 'react'
import {ChevronRight,Skull,X} from 'lucide-react'
import {colors,events,foes,gate,quests,range,rarities,zones} from '../config.ts'
import {busy,buyItem,challengeMilestone,challengeRoaming,enemy,finishEvent,ready,release} from '../engine/adventure.ts'
import {claim,describe,progress,xpNeeded} from '../engine/model.ts'
import {equip,equipmentChange,findItem,formatBonus,price} from '../engine/growth.ts'
import {art,dateTime,Icon,Meter,number,Options,Portrait,useGame} from './common.tsx'
import {inspect} from './records.tsx'
import {Lesson,Opening,Pilot} from './pilot.tsx'
import {Chat,ChatPreview} from './social.tsx'
import {Scene} from './battle.tsx'
import {Shop} from './shop.tsx'

function Quests(){
  const {game}=useGame()
  const [group,pick]=useState(0)
  return <><Options labels={['Main','Daily','Achievements']} active={group} select={pick}/>
    {quests.map((quest,index)=>{
      if(quest.group!==group)return null
      const {value,ready}=progress(game,index)
      return <section className="card stack" key={index}><b>{quest.title} · {value}/{quest.goal}</b><Meter value={value} max={quest.goal}/><div className="row"><small className="grow gold">{describe(quest.reward)}</small><button className="primary" disabled={!ready} onClick={()=>claim(game,index)}>{game.claimed.includes(index)?'Claimed':'Claim'}</button></div></section>
    })}</>
}
function Boss(){
  const {game,close}=useGame()
  const target=enemy(game,'boss')
  const blocked=busy(game)||!!game.encounter||!ready(game)
  return <><div className="targetInfo row"><div className="bossPic" style={{backgroundImage:`url(${art('road',game.stage%3)})`}}><img src={art('foe',target.index)} alt=""/></div>
    <div className="grow"><h2>{foes[target.index]}</h2><Meter kind="red" value={100}/><small>{target.max} HP · {target.attack} ATK · Up to Unique</small></div></div>
    <p>Milestone at {gate(game.stage)} mi. Victory unlocks {zones[(game.stage+1)%3]} and Lv. {range(game.stage+1).join('–')} loot.</p>
    {game.encounter&&<small>Resolve the roadside encounter first.</small>}
    <div className="row"><button className="grow" onClick={()=>close()}>Later</button>
    <button disabled={blocked} className="primary grow" onClick={()=>{if(challengeMilestone(game))close()}}>{game.failed?'Retry':'Challenge'}</button></div></>
}
function BossRail(){
  const {game}=useGame()
  const blocked=busy(game)||!!game.encounter||!!game.battleReport
  const milestone=ready(game)
  if(!milestone&&!game.roaming)return null
  const roaming=enemy(game,'roaming')
  const mark=(at?:number)=>at!==undefined&&game.now-at<650?'plain bossMark discovered':'plain bossMark'
  return <aside className="bossRail" aria-label="Available bosses" inert={blocked} aria-hidden={blocked}>
    {milestone&&<button key="milestone" className={mark(game.milestoneAt)} aria-label={game.failed?'Retry Boss':'Challenge Boss'} onClick={()=>challengeMilestone(game)}>
      <img src={art('foe',6+game.stage%3)} alt=""/><span>{game.failed?'Retry':'Boss ready'}</span>
    </button>}
    {game.roaming&&<div key="roaming" className="roamingMark">
      <button className={mark(game.roamingAt)} aria-label="Challenge Wandering Boss" title={`${foes[roaming.index]} · ${roaming.max} HP · Up to Unique`} onClick={()=>challengeRoaming(game)}>
        <img src={art('foe',roaming.index)} alt=""/><span>Wandering</span>
      </button>
      <button className="plain skipRoaming" aria-label="Skip Wandering Boss" onClick={()=>game.roaming=false}><X size={13}/></button>
    </div>}
  </aside>
}
function QuickEquip(){
  const {game,confirm}=useGame()
  const item=findItem(game,game.quick[0])
  if(!item)return null
  const {before,after,warning}=equipmentChange(game,item)
  const best=after.values.findIndex((value,index)=>value>before.values[index])
  const apply=()=>{
    if(game.quick.includes(item.id)&&!game.gear.includes(item.id))equip(game,item)
  }
  return <div className="quick row">
    <button className="plain grow" aria-label={`Quick Equip ${item.name}`} onClick={()=>warning?confirm(`${warning}. Equip ${item.name}?`,apply,'Equip'):apply()}>
      <Icon id={item.baseId} size={34}/><div className="grow upgradeText"><b style={{color:colors[item.rarity]}}>{item.name}</b>
        <small><span style={{color:colors[item.rarity]}}>{rarities[item.rarity]}</span> · <span className="green">{best>=0?formatBonus([best,after.values[best]-before.values[best]]):'Swap gear'}</span></small>
        {warning&&<small className="redText">{warning}</small>}
      </div><span className="gold">Quick Equip</span>
    </button>
    <button className="plain" aria-label="Dismiss upgrade" onClick={()=>game.quick.shift()}><X size={16}/></button>
  </div>
}
function Merchant({id}:{id:number}){
  const {game,close}=useGame()
  const event=game.encounter
  if(!event||id!==event.id)return null
  const {stock}=event
  const leave=()=>{finishEvent(game,id,true);close()}
  return <><div className="banner" style={{backgroundImage:`url(${art('story',4)})`}}><h2>Merchant</h2></div>
    <h3>{number(game.wallet.gold)} Gold</h3>{stock.map(item=><div className="card row" key={item.id}><Icon id={item.baseId}/><div className="grow"><b style={{color:colors[item.rarity]}}>{item.name}</b><small>Lv. {item.itemLevel} · {formatBonus(item.baseStats)}</small></div><button onClick={()=>buyItem(game,item)}>Buy · {price(item)*3} G</button></div>)}{!stock.length&&<p>Sold out</p>}
    <button onClick={leave}>Leave</button></>
}
function RoadChoice(){
  const {game,open}=useGame()
  const {id,kind,approach}=game.encounter!
  const threat=kind===2
  const act=()=>{
    if(kind===1)open('Traveling Merchant',()=> <Merchant id={id}/>,'merchant')
    else finishEvent(game,id)
  }
  return <div className={`roadChoice ${threat?'hazard':''}`}>
    {approach>0?<b role="status">{threat?'Danger · ':''}{events[kind]} ahead</b>:<>
      {game.journey.guide!=='chest'&&<button onClick={()=>finishEvent(game,id,true)}>Skip</button>}
      <button className={threat?'dangerBtn':'primary'} onClick={act}>{['Open chest','Trade','Challenge'][kind]}</button>
    </>}
  </div>
}
export function Adventure({reading,trail}:{reading:boolean,trail:RefObject<HTMLDivElement|null>}){
  const [chatInView,setChatInView]=useState(false)
  const ui=useGame(), {game,open,go}=ui
  const {level,wallet,stage,party}=game
  const pending=game.encounter
  const previous=stage?gate(stage-1):0
  const claimable=quests.some((_,index)=>progress(game,index).ready)
  const boss=()=>open('Milestone Boss',()=> <Boss/>,'encounter')
  const step=game.journey.guide
  if(step==='story')return <Opening/>
  const locked=step!=='done'&&step!=='road'
  function scrollToChat(show:boolean){
    const view=trail.current
    if(!view)return
    if(!show&&document.activeElement instanceof HTMLInputElement)document.activeElement.blur()
    release(game)
    view.scrollTo({top:show?view.clientHeight:0})
  }
  const battle=<div className={'adventure '+(party?'together':'')} data-step={step==='chest'&&pending&&!pending.approach?'open':step}>
    <header inert={step!=='done'||busy(game)} className="hud row">
      <button className="plain" aria-label="Hero details" onClick={()=>go(2)}><Portrait avatar={game.avatar}/></button>
      <div className="grow"><div className="row"><h3 className="grow ellipsis">{game.name}</h3><small className="gold">Lv. {level}</small></div><Meter value={wallet.xp} max={xpNeeded(level)}/><small>EXP {wallet.xp} / {xpNeeded(level)}</small></div>
      <b className="gold row"><Icon id={13} size={23}/>{number(wallet.gold)}</b>
      <button className="plain shortcut" onClick={()=>open('Quests',()=> <Quests/>)}><Icon id={21} size={32}/>Quest{claimable&&<em>!</em>}</button>
      <button className="plain shortcut" onClick={()=>open('Shop',()=> <Shop/>,'shop')}><Icon id={14} size={32}/>Shop</button>
    </header>
    <button className="route plain" onClick={boss} disabled={busy(game)||step!=='done'}><div className="row"><h2 className="grow">{zones[stage%3]}</h2><small>T{stage+1}</small><b className="gold">{game.miles.toFixed(1)} mi</b></div>
      <Meter value={game.miles-previous} max={gate(stage)-previous}/>
      <div className="row"><Skull size={16}/><span className="grow">{foes[6+stage%3]}</span>{gate(stage)} mi <ChevronRight size={16}/></div>
    </button>
    <BossRail/>
    <Scene/>
    <Pilot/>
    <Lesson/>
    {pending?<RoadChoice/>:!locked&&!busy(game)&&<div className="actions"><QuickEquip/></div>}
    {party?<ChatPreview who={party.who} open={()=>scrollToChat(true)}/>:<section inert={locked||busy(game)} className="log"><div className="row"><h3 className="grow">Journey Log</h3><small>{game.counts.kills||0} slain · {game.total.toFixed(1)} mi</small></div>
      <div className="entries">{game.log.map(entry=>{
        const item=entry.item&&findItem(game,entry.item)
        const content=<><Icon id={entry.icon} size={24}/><span className="grow" style={{color:colors[entry.quality??-1]}}>{entry.text}</span><small>{dateTime(entry.time)}</small></>
        return item?<button className="plain row" key={entry.id} onClick={()=>inspect(ui,item.id)}>{content}</button>:<div className="row" key={entry.id}>{content}</div>
      })}</div></section>}
  </div>
  if(!party)return battle
  return <div className="adventureTrail" ref={trail} onScroll={event=>{
    const view=event.currentTarget
    const visible=view.scrollTop>=view.clientHeight*.65
    if(visible===chatInView)return
    if(visible)release(game)
    else if(document.activeElement instanceof HTMLInputElement)document.activeElement.blur()
    setChatInView(visible)
  }}>
    {battle}
    <Chat key={party.start} who={party.who} reading={reading&&chatInView} backToBattle={()=>scrollToChat(false)}/>
  </div>
}
