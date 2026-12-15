import {useState} from 'react'
import {Settings,ChevronRight,FlaskConical,RotateCcw,Trophy} from 'lucide-react'
import {bondStep,classes,colors,controls,events,foes,gate,profiles,roadEvents,rarities,sets,setSlots,slots,statNames,tavernRules,zones} from '../config.ts'
import {busy,encounter,ready,skipGuide} from '../engine/adventure.ts'
import {assign,combatPower,cost,createItem,equip,equipmentChange,findItem,formatBonus,movable,price,receive,sell,skill,skillIcon,skillName,skillType,slotType,stats,upgrade} from '../engine/growth.ts'
import {grant,notice,xpNeeded,type Response} from '../engine/model.ts'
import {bond,bondPerks,canVisit,incoming,left,respond,settle,tavernBalance,visit} from '../engine/social.ts'
import {startTopic} from '../engine/dialogue.ts'
import {art,Icon,number,Portrait,Tile,time,useGame,type UI} from './common.tsx'
import {Leaderboards} from './leaderboards.tsx'

export function inspect(ui:UI,id:number){
  const item=findItem(ui.game,id)
  if(!item)return
  item.fresh=false
  ui.game.uniques=ui.game.uniques.filter(other=>other!==id)
  ui.open('Equipment',()=> <Detail id={id}/>)
}
function Detail({id}:{id:number}){
  const {game,close,confirm}=useGame()
  const item=findItem(game,id)
  if(!item)return <p>No longer in inventory.</p>
  const worn=game.gear.includes(id), current=findItem(game,game.gear[item.slot])
  const {before,after,warning}=equipmentChange(game,item)
  const change=()=>{equip(game,item);close()}
  const series=item.setId
  return <>
    <div className="row"><Icon id={item.baseId} size={68}/><div><small style={{color:colors[item.rarity]}}>{rarities[item.rarity].toUpperCase()} {worn?'· Equipped':''}</small><h2 style={{color:colors[item.rarity]}}>{item.name}</h2><small>Item Level {item.itemLevel} · {slots[item.slot]}</small></div></div>
    <section className="card"><b>{formatBonus(item.baseStats)}</b>{item.affixes.map(perk=><div key={perk[0]} className="blue">{formatBonus(perk)}</div>)}</section>
    {series!==undefined&&<section className="card green"><b>{sets[series].name} · {before.pieces[series]}/6 equipped</b>{sets[series].perks.map((perk,index)=><div key={index}>{(index+1)*3}-Piece Bonus · {formatBonus(perk)} · {before.pieces[series]>=3*(index+1)?'Active':'Locked'}</div>)}</section>}
    <h3>{worn?'After removal':`Replace ${current?.name??'empty slot'}`}</h3>
    <div className="stats">{after.values.map((value,index)=>value===before.values[index]?null:<span key={index} className={value>before.values[index]?'green':'redText'}>{statNames[index]} {before.values[index]} → {value}{index>=3?'%':''}</span>)}</div>
    {sets.map((set,index)=>before.pieces[index]!==after.pieces[index]&&<small key={index}>{set.name} · {before.pieces[index]} → {after.pieces[index]}/6</small>)}
    {warning&&<b className="redText">{warning}</b>}
    <div className="row"><button className="primary grow" onClick={()=>warning?confirm(warning+'?',change):change()}>{worn?'Unequip':'Equip'}</button>
      <button onClick={()=>item.locked=!item.locked}>{item.locked?'Unlock':'Lock'}</button>
      <button disabled={!movable(game,item)} onClick={()=>confirm(`${series!==undefined||item.rarity>=2?'Protected gear. ':''}Sell 1 ${item.name} for ${price(item)} Gold?`,()=>{sell(game,[item]);close()},'Sell')}>Sell</button></div>
  </>
}
export function Inventory({initial=-1}:{initial?:number}){
  const ui=useGame(),{game,confirm}=ui
  const [slot,filterSlot]=useState(initial),[quality,filterQuality]=useState(-1)
  const items=game.bag.filter(item=>(slot===-1||slot===item.slot)&&(quality===-1||quality===item.rarity)).sort((first,second)=>second.rarity-first.rarity||first.slot-second.slot)
  const sale=items.filter(item=>movable(game,item)&&item.rarity<2&&item.setId===undefined)
  const gold=sale.reduce((sum,item)=>sum+price(item),0)
  if(game.journey.guide==='gear'){
    const item=findItem(game,game.journey.weaponId)??findItem(game,game.quick.find(id=>findItem(game,id)?.slot===0)??0)??game.bag[0]
    return <><small className="ornament">First equipment · {rarities[item.rarity]} · Lv. {item.itemLevel}</small><h2 style={{color:colors[item.rarity]}}>{item.name}</h2>
      <div className="card row" style={{borderColor:colors[item.rarity]}}><Icon id={item.baseId} size={60}/><div><b>{formatBonus(item.baseStats)}</b>{item.affixes.map(affix=><small key={affix[0]}>{formatBonus(affix)}</small>)}</div></div>
      <p>Your weapon adds damage to every strike. Better finds appear as Quick Equip on the road.</p>
      <button className="primary lessonTarget" onClick={()=>{equip(game,item);ui.close()}}>Equip {item.name}</button></>
  }
  return <><div className="row">{[slots,rarities].map((options,index)=><select key={index} aria-label={index?'Quality':'Slot'} className="grow" value={index?quality:slot} onChange={event=>(index?filterQuality:filterSlot)(+event.target.value)}><option value={-1}>{index?'All qualities':'All slots'}</option>{options.map((label,value)=><option key={label} value={value}>{label}</option>)}</select>)}</div>
    <button disabled={!sale.length} onClick={()=>confirm(`Sell ${sale.length} Common or Magic items for ${gold} Gold? Equipped, locked and set items are protected.`,()=>sell(game,sale),'Sell')}>Sell low quality · {sale.length} items · {gold} G</button>
    <small>{items.length} items · S = Set · ✓ Equipped</small>
    <div className="grid">{items.map(item=><Tile key={item.id} item={item} action={()=>inspect(ui,item.id)}/>)}</div>{!items.length&&<p>No matching equipment.</p>}</>
}
export function Skills({initial=0}:{initial?:number}){
  const {game,close}=useGame()
  const [selected,pick]=useState(initial)
  const id=game.loadout[selected],level=game.levels[selected],fee=cost(level)
  const reason=id<0?'Equip a skill first':level>=game.level?'Reach hero level '+(level+1):game.wallet.gold<fee.gold||game.wallet.essence<fee.essence?'Not enough Gold or Essence':''
  const first=game.journey.guide==='core'
  if(first||game.journey.guide==='upgrade')return <>
    <small className="ornament">{first?'Core slot · Empty':'Core slot · Lv. 1'}</small>
    <div className="card row"><Icon id={skillIcon(game,0)} size={64}/><div><h2>{skillName(game,0)}</h2><p>{skill(game,0,0).desc}</p></div></div>
    <p>{first?'Your core skill powers your basic attack. Equip it to begin.':'Upgrade this slot to make every basic attack stronger.'}</p>
    {!first&&<small>{game.wallet.gold} Gold · {game.wallet.essence} Essence available</small>}
    <button className="primary lessonTarget" onClick={()=>{if(first)assign(game,0,0);else upgrade(game,0);close()}}>{first?`Equip ${skillName(game,0)}`:`Upgrade · ${fee.gold} G + ${fee.essence} Essence`}</button>
  </>
  return <><div className="gold">{game.wallet.gold} Gold · {game.wallet.essence} Skill Essence</div>
    <div className="loadout">{game.loadout.map((move,index)=><button className="tile" key={index} aria-pressed={index===selected} aria-label={`${slotType(index)} slot ${index}`} onClick={()=>pick(index)}>
      {move<0?'+':<Icon id={skillIcon(game,move)} size={32}/>}<span>{slotType(index)} {game.levels[index]}</span></button>)}</div>
    <section className="card stack"><h3 style={{color:colors[game.known[id]]}}>{id<0?'Empty slot':skillName(game,id)} · Lv. {level}</h3>
    {id>=0&&<div>{id?rarities[game.known[id]]:'Core'} · {skill(game,id,selected).desc} · Equipped</div>}
    <button className="primary" disabled={!!reason} onClick={()=>upgrade(game,selected)}>Upgrade · {fee.gold} G + {fee.essence} Essence</button>{reason&&<small>{reason}</small>}
    {selected>0&&id>0&&<button onClick={()=>assign(game,selected,-1)}>Remove skill</button>}</section>
    {selected===0?<p>Your core attack is fixed. Select an active or passive slot to change its skill.</p>:<><h3>{slotType(selected)} collection</h3><small>Swapping keeps slot level. Find more skills in Shop.</small>
    {Object.keys(game.known).map(Number).filter(move=>skillType(move)===slotType(selected)).map(move=><button className="row" key={move} disabled={game.loadout.includes(move)} onClick={()=>assign(game,selected,move)}><Icon id={skillIcon(game,move)}/><div className="grow"><b style={{color:colors[game.known[move]]}}>{skillName(game,move)}</b><small>{rarities[game.known[move]]} · {skill(game,move,selected).desc}</small></div>{game.loadout.includes(move)?'Equipped':'Equip'}</button>)}</>}</>
}
function Debug(){
  const {game,go,save}=useGame()
  const [text,type]=useState('The trail looks clear ahead!')
  const party=game.party
  const blocked=!!(game.refuge||game.encounter||game.offline||game.settlement||game.battleReport||busy(game))
  return <><small>Demo data · Changes affect this local save.</small>
    <RestartDemo/>
    <h3>Journey</h3><div className="debugActions">
      <button disabled={game.journey.guide==='done'||busy(game)} onClick={()=>{skipGuide(game);go(1)}}>Skip tutorial</button>
      <button disabled={blocked||ready(game)||game.journey.guide!=='done'} onClick={()=>{game.total+=gate(game.stage)-game.miles;game.miles=gate(game.stage);go(1)}}>Boss ready</button>
      <button onClick={()=>{grant(game,{xp:1000,gold:800,essence:30});notice(game,'Growth granted')}}>Grant growth</button>
    </div>
    <small>Guide: {game.journey.guide} · Walk {game.journey.autoWalk?'on':'off'} · Battle {game.journey.autoBattle?'on':'off'}</small>
    <div className="twos">{[controls.walk,controls.battle].map(level=><button key={level} disabled={game.level>=level||game.journey.guide!=='done'} onClick={()=>{while(game.level<level)grant(game,{xp:xpNeeded(game.level)-game.wallet.xp})}}>Reach Lv. {level}</button>)}
      <button disabled={blocked||game.journey.guide!=='done'} onClick={()=>{game.stage=1;game.miles=gate(1);game.failed=false;go(1)}}>Second boss</button>
      <button onClick={()=>{if(visit(game))go(1)}} disabled={!canVisit(game)}>Open tavern</button></div>
    <h3>Force encounter</h3><div className="twos">{roadEvents.map(kind=><button key={kind} disabled={blocked||game.journey.guide!=='done'||kind===5&&game.roaming} onClick={()=>{if(encounter(game,kind))go(1)}}>{events[kind]}</button>)}</div>
    <small>Refreshes: {tavernBalance(game).free} free · {game.journey.paid} extra</small>
    <div className="twos"><button onClick={()=>game.journey.used=tavernBalance(game).limit}>Exhaust free</button><button onClick={()=>game.journey.used=0}>Refill free</button>
      <button onClick={()=>game.journey.paid+=tavernRules.pack}>+{tavernRules.pack} extra</button><button onClick={()=>game.pass=game.pass>game.now?0:game.now+604800000}>Pass: {game.pass>game.now?'on':'off'}</button>
      <button onClick={()=>{game.journey.replies=!game.journey.replies;game.journey.queue=[]}}>Replies: {game.journey.replies?'on':'off'}</button>
      <button disabled={!party} onClick={()=>{if(party){party.lastTopic=game.now-46000;party.topics=0;startTopic(game,'win')}}}>Victory topic</button>
      {party&&<button disabled={bond(game).full} onClick={()=>{party.talk+=bondStep;party.unlockedLevel=bond(game).level}}>Bond +1 level</button>}
    </div>
    <h3>Companion simulator</h3>
    {game.invitations.map(({who,accepted})=><div className="row" key={who}><b className="grow">{profiles[who].name}</b>{accepted?<span className="green">Matched</span>:<><button onClick={()=>respond(game,who,'Accept')}>Accept</button><button onClick={()=>respond(game,who,'Decline')}>Decline</button></>}</div>)}
    {party&&<><form className="row" onSubmit={event=>{event.preventDefault();incoming(game,party.who,text)}}><input aria-label="Simulated reply" maxLength={300} value={text} onChange={event=>type(event.target.value)}/><button disabled={!text.trim()}>Reply</button></form><div className="twos"><button disabled={left(game)<=15} onClick={()=>party.end=game.now+15000}>15s left</button><button onClick={()=>{settle(game);go(1)}}>Partner leaves</button></div></>}
    <details className="debugDetails"><summary>Invitation &amp; friend replies</summary>
      {profiles.map((person,who)=><div className="row" key={who}><b className="grow">{person.name}</b><select aria-label={person.name} value={game.responses[who]} onChange={event=>{game.responses[who]=event.target.value as Response;save()}}>{['Accept','Decline','Pending'].map(label=><option key={label}>{label}</option>)}</select></div>)}
    </details>
    <details className="debugDetails"><summary>Gift receipts</summary><small>Demo gifts · No cash value</small>{game.chats.map((chat,index)=><small key={index}>{profiles[index].name} · {chat.filter(message=>message.gift).map(message=>message.text).join(', ')||'None'}</small>)}</details>
    <h3>Force drop</h3><div className="twos">{rarities.map((label,quality)=><button key={label} style={{color:colors[quality]}} onClick={()=>receive(game,createItem(game,'weapon',0,quality))}>{label}</button>)}<button onClick={()=>{for(const slot of setSlots)receive(game,createItem(game,'chest',slot,2,0));notice(game,'Guardian set added')}}>Guardian × 6</button></div>
  </>
}
function RestartDemo(){
  const {confirm,reset}=useGame()
  return <button className="restartDemo" onClick={()=>confirm(
    'Erases this local hero, all progress, inventory, relationships and voice notes. Simulated purchases reset. Start again from onboarding with the current configuration?',
    reset,
    'Start over',
  )}>
    <RotateCcw/><span><b>Start over from onboarding</b><small>Clears this browser’s progress and voice notes</small></span>
  </button>
}
export function DebugDock(){
  const {game,save}=useGame()
  const {party,stage,combat}=game
  const {level,progress,full,points}=bond(game)
  const site=game.refuge??game.encounter
  const activity=site?events[site.kind]:combat?foes[combat.index]:'Traveling'
  return <aside className="debugDock" aria-label="Debug panel" onClick={save} onSubmit={save}>
    <header><div className="row"><FlaskConical/><h2 className="grow">Debug panel</h2><small>{activity}</small></div>
      <div className="row"><b className="grow">T{stage+1} · {zones[stage%zones.length]}</b>Lv. {game.level}<span>{game.miles.toFixed(2)} / {gate(stage)} mi</span></div>
      {party&&<><div className="row pink"><b className="grow">{profiles[party.who].name} · Demo</b>Bond Lv. {level} · {full?'MAX':`${progress}/${bondStep}`}<span>{time(left(game))}</span></div>
        <div className="row"><span className="grow">{points} pts total</span>{bondPerks(level)}</div></>}
    </header>
    <div className="stack"><Debug/></div>
  </aside>
}
function Preferences(){
  const {game,open,reset,confirm}=useGame()
  const labels={sound:'Sound effects',music:'Music',messages:'Message tones',reduced:'Reduce Motion'}
  return <>{(Object.keys(labels) as (keyof typeof labels)[]).map(key=><button className="row" key={key} aria-pressed={game.settings[key]} onClick={()=>game.settings[key]=!game.settings[key]}><span className="grow">{labels[key]}</span>{game.settings[key]?'On':'Off'}</button>)}
    <h3>Demo</h3><button onClick={()=>open('Debug',()=> <Debug/>)}>Debug</button><button className="redText" onClick={()=>confirm('Erase this local hero and start a new journey?',reset,'Reset demo')}>Reset demo</button></>
}
export function Records(){
  const ui=useGame(),{game,open}=ui
  const {values,pieces}=stats(game)
  const inventory=(initial=-1)=>open('Inventory',()=> <Inventory initial={initial}/>)
  return <section className="page stack"><div className="row"><h1 className="grow">Records</h1><button aria-label="Settings" onClick={()=>open('Settings',()=> <Preferences/>)}><Settings/></button></div>
    <div className={`card row personal ${game.worn[0]||game.pass>game.now?'sun':''} ${game.worn[1]?'ember':''}`}><Portrait avatar={game.avatar}/><div><small>Personal Card</small><h3>{game.name}</h3>{classes[game.role].name} · Lv. {game.level}</div></div>
    <button className="row rankEntry" aria-label="Leaderboards" onClick={()=>open('Leaderboards',()=> <Leaderboards/>,'fullscreen')}>
      <Trophy/><span className="grow">Leaderboards</span><span><small>Combat Power</small><b>{number(combatPower(game,values))}</b></span><ChevronRight/>
    </button>
    <div className="row"><h3 className="grow">Hero Stats</h3><span className="gold">{game.wallet.gold} G</span></div>
    <button className="row" onClick={()=>open('Hero Stats',()=> <>{stats(game).values.map((value,index)=><div className="row" key={index}><span className="grow">{statNames[index]}</span>{value}{index>2?'%':''}</div>)}</>)}>{values.slice(0,3).map((value,index)=><b className="grow" key={index}>{statNames[index]} {value}</b>)}<ChevronRight/></button>
    <div className="twos"><button className="gold" onClick={()=>inventory()}><Icon id={14} size={32}/>Inventory · {game.bag.length}</button><button className="gold" onClick={()=>open('Skills',()=> <Skills/>)}><Icon id={20} size={32}/>Skills</button></div>
    <div className="equipment"><img className="model" src={art('hero',game.avatar)} alt={classes[game.role].name}/>{game.gear.map((id,index)=><Tile label={slots[index]} key={index} item={findItem(game,id)} action={()=>id?inspect(ui,id):inventory(index)}/>)}</div>
    <h3>Equipment sets</h3>{sets.map((series,index)=><div className="row" key={index}><b className={pieces[index]>=3?'green':'grow'}>{series.name} {pieces[index]}/6</b><small className="grow">{series.perks.map((perk,step)=>`${pieces[index]>=(step+1)*3?'✓ ':''}${formatBonus(perk)}`).join(' · ')}</small></div>)}
  </section>
}
