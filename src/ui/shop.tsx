import {useState} from 'react'
import {classes,colors,cosmetics,currency,loot,range,rarities,skillOdds,tavernRules,tuning} from '../config.ts'
import {tavernBalance} from '../engine/social.ts'
import {draw} from '../engine/growth.ts'
import {day,grant,notice} from '../engine/model.ts'
import {Icon,number,Options,Portrait,useGame} from './common.tsx'
import {Gifts} from './social.tsx'
import {inspect} from './records.tsx'

const balances=[['gold',13],['weapons',22],['skills',21],['essence',24]] as const

export function Shop({initial=0}:{initial?:number}){
  const ui=useGame(),{game,open,close,confirm}=ui
  const [section,pick]=useState(initial),[special,select]=useState(0)
  const active=game.pass>game.now,claimed=game.dailyPass===day(game.now)
  const pool=section===1?0:1+special
  const tickets=pool?'skills':'weapons'
  function buy(label:string,action:()=>void){
    confirm(`Demo purchase · ${label} · No real charge`,()=>{action();notice(game,`${label} added`,'gold')},'Simulate')
  }
  function summon(amount:1|10){
    const results=draw(game,pool,amount)
    if(!results.length)return
    open('Summon results',()=> <><small>{pool?'Skills saved · Equip in Records':'Weapons added to inventory'}</small>{results.map((result,index)=>{
      const details=<><Icon id={result.icon}/><div className="grow"><b style={{color:colors[result.quality]}}>{result.name}</b><small>{rarities[result.quality]}</small></div>{result.result}</>
      return result.id?<button className="row" key={index} onClick={()=>inspect(ui,result.id!)}>{details}</button>:<div key={index} className="card row">{details}</div>
    })}<button onClick={()=>close()}>Done</button></>)
  }
  return <><small>Demo purchase · USD · No real charge</small>
    <div className="wallet" role="group" aria-label="Your balances">
      {balances.map(([key,icon])=><div key={key} className={`balance ${key}`}><Icon id={icon} size={32}/>
        <div><small>{key==='essence'?'Skill Essence':currency[key]}</small><b>{number(game.wallet[key])}</b></div>
      </div>)}
    </div>
    <Options labels={['Weekly Pass','Weapons','Skills','Gold','Gifts','Cosmetics']} active={section} select={pick}/>
    {section===0&&<><div className="card row sun"><Icon id={22} size={80}/><div><h2>Weekly Pass</h2><small>{active?'Active until '+new Date(game.pass).toLocaleString():game.pass?'Expired':'7 days · No renewal'}</small></div></div>
      <p>Immediately receive {tuning.passGold} Gold and {tuning.passWeapons} Weapon Tickets. Collect {tuning.dailyTickets} Skill Tickets daily.</p><p>+{tuning.passBonus}% battle EXP and Gold · Sunsteel card frame during pass.</p>
      <p className="gold">{tavernRules.pass} daily Tavern refreshes instead of {tavernRules.daily}. Today: {tavernBalance(game).free} free left · {game.journey.paid} extra.</p>
      {active?<button disabled={claimed} className="primary" onClick={()=>{if(game.pass<=game.now||game.dailyPass===day(game.now))return;game.dailyPass=day(game.now);grant(game,{skills:tuning.dailyTickets});notice(game,'Daily tickets added')}}>{claimed?'Claimed today':'Claim daily tickets'}</button>:<button className="primary" onClick={()=>buy(`Weekly Pass · $4.99 · ${tavernRules.pass} Tavern refreshes per day`,()=>{if(game.pass>game.now)return;game.pass=game.now+tuning.passDays*86400000;grant(game,{weapons:tuning.passWeapons,gold:tuning.passGold})})}>Activate · $4.99</button>}</>}
    {(section===1||section===2)&&<>{!!pool&&<Options labels={['General','Class']} active={special} select={select}/>}
      <div className="card row"><Icon id={pool?20:game.role} size={80}/><div><h3>{pool===1?'General':classes[game.role].name} {pool?'Skills':'Weapons'}</h3><small>{pool?'Duplicates → Essence':`Item Level ${range(game.stage).join('–')}`}</small></div></div>
      <button onClick={()=>open('Probabilities',()=> <>{(pool?skillOdds:loot.weapon.weights).map((rate,index)=>rate>0&&<div key={index} style={{color:colors[index]}}>{rarities[index]} · {rate}%</div>)}<small>Independent draws. No pity guarantee. {pool?'Eight skills with equal chances.':''}</small></>)}>View probabilities</button>
      <div className="twos">{([1,10] as const).map(amount=><button className="primary" key={amount} disabled={game.wallet[tickets]<amount} onClick={()=>summon(amount)}>Draw {amount} · {amount} {amount===1?'ticket':'tickets'}</button>)}</div>
      <button onClick={()=>buy('10 tickets',()=>grant(game,{[tickets]:10}))}>Buy 10 {pool?'Skill':'Weapon'} Tickets · $1.99</button></>}
    {section===3&&<button onClick={()=>buy('1,000 Gold',()=>grant(game,{gold:1000}))}><Icon id={13}/>1,000 Gold · $0.99</button>}
    {section===4&&<Gifts/>}
    {section===5&&cosmetics.map((label,index)=><div className={'card row '+['sun','ember','twilight'][index]} key={index}><Portrait avatar={game.avatar}/><div className="grow">{label}<small>Preview</small></div>{game.owned[index]?<button onClick={()=>game.worn[index]=!game.worn[index]}>{game.worn[index]?'Remove':'Equip'}</button>:<button onClick={()=>buy(label,()=>game.owned[index]=true)}>Buy · $0.99</button>}</div>)}
  </>
}
