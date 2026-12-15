import {combatTiming,demoReplies,events,foes,gate,loot,profiles,progression,range,sceneTiming,script,slots,travelSpeed,tuning,zones} from '../config.ts'
import {checkDate,choose,count,day,describe,grant,notice,record,spend,type Encounter,type Fight,type Game,type Item} from './model.ts'
import {createItem,price,receive,skill,skillName,stats} from './growth.ts'
import {bond,left,respond,settle} from './social.ts'

export function start(name:string,avatar:number,now=Date.now()):Game {
  const game:Game={version:1,name,avatar,role:avatar%5,now,seq:0,clock:0,level:1,hp:100,
    wallet:{gold:300,xp:0,essence:5,weapons:10,skills:10},stage:0,miles:0,total:0,walk:1.5,failed:false,
    cooldowns:[0,2,0,0],bag:[],gear:slots.map(()=>0),quick:[],uniques:[],levels:Array(7).fill(1),loadout:[0,9,-1,-1,5,-1,-1],known:{0:0,9:1,5:1},
    nextEvent:script[0],intro:0,skipped:false,log:[],counts:{},daily:{},date:day(now),claimed:[],
    friends:[],invitations:[],met:[],chats:profiles.map(()=>[]),free:profiles.map(()=>tuning.free),unread:profiles.map(()=>0),responses:[...demoReplies],status:[],
    pass:0,dailyPass:'',gifts:[0,0],owned:[false,false,false],worn:[false,false,false],settings:{sound:true,reduced:false,music:false,messages:true}}
  const starter=createItem(game,'normal',0,0)
  starter.baseStats=[0,2]
  starter.itemLevel=1
  starter.fresh=false
  game.gear[0]=starter.id
  game.bag.push(starter)
  record(game,`Entered ${zones[0]}. The road awaits.`,21)
  return game
}
export function resume(game:Game){
  const previous=game as Game&{invite?:number,replyAt?:number,readyWith?:number,events?:Encounter[]}
  if(!game.invitations){
    const who=previous.readyWith??previous.invite
    game.invitations=who===undefined?[]:[{who,replyAt:previous.replyAt,accepted:previous.readyWith===who}]
    if(!game.refuge&&!game.combat&&!game.battleReport&&previous.events?.length){
      game.encounter={...previous.events[0],approach:sceneTiming.approach}
    }
    delete previous.events
    delete previous.invite
    delete previous.replyAt
    delete previous.readyWith
  }
  if(game.encounter?.kind===5){
    game.encounter=undefined
    game.roaming=true
  }
  if(game.refuge?.kind===4)game.lastTavern=game.refuge.people
  if(game.refuge?.kind===3)game.lastCamp=game.refuge.people[0]
  profiles.forEach((_,who)=>{
    game.chats[who]??=[]
    game.free[who]??=tuning.free
    game.unread[who]??=0
    game.responses[who]??=demoReplies[who]
  })
}
export const ready=(game:Game)=>game.miles>=gate(game.stage)
export const busy=(game:Game)=>!!game.combat&&game.combat.kind!=='normal'
export function enemy(game:Game,kind:Fight['kind']):Fight {
  const stage=game.stage
  const boss=kind==='boss', roaming=kind==='roaming', elite=kind==='elite'
  const index=boss?6+stage%3:roaming?6+(stage+1)%3:elite?3+stage%3:Math.floor(Math.random()*6)
  const max=boss?370+stage*430:roaming?245+stage*230:elite?140+stage*120:60+stage*56+index*2
  const next=kind==='normal'?combatTiming.normalFirstHit:combatTiming.challengeFirstHit
  return {kind,index,max,hp:max,attack:boss?22+stage*9:roaming?17+stage*6:elite?12+stage*5:7+stage*3,next}
}
function startChallenge(game:Game,kind:Exclude<Fight['kind'],'normal'>){
  if(game.refuge||game.battleReport||busy(game))return false
  game.combat=enemy(game,kind)
  game.combat.intro=kind==='elite'?sceneTiming.eliteIntro:sceneTiming.bossIntro
  game.combat.opening=true
  game.hit=game.hurt=game.notice=undefined
  game.castWait=0
  game.hp=stats(game).values[2]
  game.cooldowns.fill(0)
  return true
}
export function challengeMilestone(game:Game){
  return !game.encounter&&ready(game)&&startChallenge(game,'boss')
}
export function challengeRoaming(game:Game){
  if(!game.roaming||game.encounter||!startChallenge(game,'roaming'))return false
  game.roaming=false
  return true
}
export function selectSkill(game:Game,slot:number){
  if(game.refuge||game.encounter||slot<1||slot>3||!(game.loadout[slot]>0))return
  game.priority=slot
}
export function enterRefuge(game:Game,id:number){
  const event=game.encounter
  if(!event||event.approach||event.id!==id||![3,4].includes(event.kind)||busy(game)||game.battleReport||game.refuge||game.party||game.settlement||game.invitations.length)return false
  const travelers=profiles.map((_,index)=>index)
  if(event.kind===3){
    const candidates=travelers.filter(who=>profiles[who].avatar!==profiles[game.lastCamp??-1]?.avatar)
    game.lastCamp=game.lastCamp===undefined?0:choose(candidates)
    event.people=[game.lastCamp]
  }else{
    const available=travelers.filter(who=>!game.lastTavern?.includes(who))
    const lineup:number[]=[]
    while(lineup.length<3){
      const options=available.filter(who=>!lineup.some(other=>profiles[other].avatar===profiles[who].avatar))
      const willing=options.filter(who=>demoReplies[who]==='Accept')
      const who=choose(lineup.length<2&&willing.length?willing:options)
      lineup.push(who)
    }
    game.lastTavern=event.people=lineup
  }
  for(const who of event.people){
    game.status[who]=''
    if(!game.met.includes(who))game.met.push(who)
  }
  game.refuge=event
  game.passedSite={kind:event.kind,at:game.total}
  game.encounter=undefined
  game.notice=undefined
  return true
}
export function encounter(game:Game,kind:number){
  const social=kind===3||kind===4
  if(game.encounter||game.refuge||busy(game)||game.battleReport)return false
  if(kind===5){
    if(game.roaming)return false
    game.roaming=true
    record(game,`${events[kind]} sighted`,22,2)
    notice(game,'Wandering Boss spotted · Challenge when ready','danger')
    return true
  }
  if(social&&(game.party||game.settlement||game.invitations.length))return false
  game.combat=undefined
  game.hit=game.hurt=game.notice=undefined
  game.walk=tuning.walkSeconds
  game.passedSite=undefined
  game.encounter={id:++game.seq,kind,approach:sceneTiming.approach,stock:kind===1?Array.from({length:3},()=>createItem(game,'merchant')):[],people:[]}
  record(game,`${events[kind]} ahead`,kind===0?14:21,2)
  return true
}
export function finishEvent(game:Game,id:number,skip=false){
  const active=game.encounter
  if(active?.id!==id||active.approach)return false
  if(!skip){
    if(active.kind===0){
      const item=createItem(game,'chest')
      grant(game,{gold:100,essence:2})
      receive(game,item)
      notice(game,`+100 Gold · +2 Essence · ${item.name}`,'loot')
      count(game,'event')
    }
    if(active.kind===2&&!startChallenge(game,'elite'))return false
  }
  if([1,3,4].includes(active.kind))game.passedSite={kind:active.kind,at:game.total}
  game.encounter=undefined
  return true
}
export function buyItem(game:Game,item:Item){
  const event=game.encounter
  if(!event?.stock.includes(item)||event.approach||!spend(game,{gold:price(item)*3}))return
  event.stock=event.stock.filter(option=>option.id!==item.id)
  receive(game,item)
  count(game,'event')
  notice(game,`${item.name} added to inventory`,'gold')
}
function battleEarnings(game:Game,xp:number,gold:number,pass:number,bondShare=1){
  const [xpRate,goldRate]=bond(game).rates
  const amount=(base:number,rate:number)=>Math.round(base*(100+pass+rate*bondShare)/100)
  const reward={xp:amount(xp,xpRate),gold:amount(gold,goldRate)}
  const bondBonus={xp:reward.xp-amount(xp,0),gold:reward.gold-amount(gold,0)}
  if(!game.party||!bondBonus.xp&&!bondBonus.gold)return {reward}
  const total=game.party.bondBonus??={xp:0,gold:0}
  total.xp+=bondBonus.xp
  total.gold+=bondBonus.gold
  return {reward,bondBonus}
}
function victory(game:Game,foe:Fight){
  const stage=game.stage
  const boss=foe.kind==='boss',normal=foe.kind==='normal'
  const scale=(1+game.stage*progression.rewardGrowth)*(normal?1:boss?10:4)
  const pass=game.pass>game.now?tuning.passBonus:0
  const {reward:earnings,bondBonus}=battleEarnings(game,scale*progression.xp,scale*progression.gold,pass)
  const reward={...earnings,...(!normal&&{essence:boss?8:4,skills:boss?3:1})}
  grant(game,reward)
  count(game,'kills')
  if(boss){
    game.roaming=false
    game.passedSite=undefined
    game.stage++
    count(game,'boss')
    game.failed=false
    notice(game,`Boss slain! ${zones[game.stage%3]} · Gear Lv. ${range(game.stage).join('–')}`,'level')
  }else if(!normal)count(game,'event')
  record(game,`${foes[foe.index]} slain  ·  ${describe(reward)}${bondBonus?` (incl. Bond ${describe(bondBonus)})`:''}`,13)
  const drops:Item[]=[]
  if(game.counts.kills===3)drops.push(createItem(game,'normal',0,2))
  if((!normal||game.counts.kills>3)&&Math.random()<loot[foe.kind].chance)drops.push(createItem(game,foe.kind))
  for(const item of drops)receive(game,item)
  if(foe.round)game.battleReport={...foe.round,stage,index:foe.index,kind:foe.kind,won:true,reward,drops,bondBonus}
  game.walk=tuning.walkSeconds
  game.combat=undefined
}
function battle(game:Game,foe:Fight,step:number){
  if(foe.kind!=='normal')foe.round??={seconds:0,dealt:0,healed:0,taken:0}
  const round=foe.round
  if(round)round.seconds+=step
  const [attack,defense,max,crit,extra,speed,drain,dodge,reduction,bonus]=stats(game).values
  const boss=foe.kind==='boss'||foe.kind==='roaming'
  const selected=game.priority
  const manual=selected!==undefined&&game.cooldowns[selected]<=0&&game.loadout[selected]>0
  const active=[1,2,3].find(index=>game.loadout[index]>0&&game.cooldowns[index]<=(foe.opening?0:-sceneTiming.autoDelay))
  const slot=manual?selected:game.castWait?undefined:active??(game.cooldowns[0]<=0?0:undefined)
  if(slot!==undefined){
    const id=game.loadout[slot]
    const {cooldown,power}=skill(game,id,slot)
    const critical=Math.random()*100<crit
    const damage=Math.max(1,Math.round(attack*power*(critical?1+extra/100:1)*(boss?1+bonus/100:1)*55/(55+game.stage*3+(boss?7:0))))
    game.hit={id:++game.seq,at:game.now,damage,critical,skill:skillName(game,id),slot,manual,opening:foe.opening}
    foe.opening=false
    if(manual)game.priority=undefined
    game.castWait=sceneTiming.castGap
    const dealt=Math.min(foe.hp,damage)
    if(round)round.dealt+=dealt
    foe.hp-=damage
    const before=game.hp
    game.hp=Math.min(max,game.hp+Math.round(dealt*drain/100))
    if(round)round.healed+=Math.max(0,game.hp-before)
    game.cooldowns[slot]=slot?cooldown:cooldown/(1+speed/100)
    if(foe.hp<=0){victory(game,foe);return}
  }
  foe.next-=step
  if(foe.next>0)return
  foe.next+=combatTiming.attackInterval
  const damage=Math.random()*100<dodge?0:Math.max(1,Math.round(foe.attack*45/(45+defense)*(1-reduction/100)))
  if(round)round.taken+=Math.min(game.hp,damage)
  game.hp-=damage
  game.hurt={at:game.now,damage}
  if(game.hp<=0){
    if(round)game.battleReport={...round,stage:game.stage,index:foe.index,kind:foe.kind,won:false,reward:{},drops:[]}
    if(foe.kind==='boss')game.failed=true
    game.hp=max
    game.combat=undefined
    game.walk=4
    const text=`${foes[foe.index]} defeated you. Keep adventuring to grow stronger.`
    record(game,text,22)
    notice(game,text,'danger')
  }
}
function tick(game:Game,seconds:number){
  for(const entry of game.invitations){
    if(entry.replyAt!==undefined&&game.now>=entry.replyAt)respond(game,entry.who,game.responses[entry.who])
  }
  if(game.refuge)return
  if(game.encounter){
    const travel=Math.min(seconds,game.encounter.approach)
    game.encounter.approach-=travel
    if(travel>0)walk(game,travel)
    return
  }
  if(game.combat?.intro){
    game.combat.intro=Math.max(0,game.combat.intro-seconds)
    return
  }
  game.clock+=seconds
  if(!game.combat&&!game.battleReport&&!game.offline&&!game.settlement&&game.clock>=game.nextEvent){
    const possible=game.party||game.invitations.length?[0,1,2,5]:[0,1,2,3,4,5]
    const kind=game.intro<script.length?game.intro++:choose(possible.filter(option=>option!==5||!game.roaming))
    game.nextEvent=script[game.intro]??game.clock+progression.eventMin+Math.random()*(progression.eventMax-progression.eventMin)
    if(encounter(game,kind)&&game.encounter)return
  }
  game.castWait=Math.max(0,(game.castWait??0)-seconds)
  game.cooldowns.forEach((time,index)=>game.cooldowns[index]=Math.max(-sceneTiming.autoDelay,time-seconds))
  if(game.combat){battle(game,game.combat,seconds);return}
  walk(game,seconds)
  game.walk-=seconds
  if(game.walk<=0)game.combat=enemy(game,'normal')
}
function walk(game:Game,seconds:number){
  const distance=travelSpeed(game.stage)*seconds
  game.total+=distance
  if(game.passedSite&&game.total-game.passedSite.at>travelSpeed(game.stage)*3)game.passedSite=undefined
  if(!ready(game)){
    game.miles=Math.min(gate(game.stage),game.miles+distance)
    if(ready(game))notice(game,'Milestone reached · Boss ready','danger')
  }
  if(game.hurt?.damage&&game.now-game.hurt.at<combatTiming.recoveryDelay*1000)return
  const max=stats(game).values[2]
  game.hp=Math.min(max,game.hp+max*seconds*combatTiming.walkHealing)
}
export function advance(game:Game,now:number,away=false){
  const delta=now-game.now
  if(delta<=0)return
  if(away||delta>15000){
    const seconds=Math.min(tuning.offlineLimit,Math.floor(delta/1000))
    const blocks=Math.floor(seconds/10)
    if(blocks&&!game.refuge){
      const units=blocks*(1+game.stage*progression.rewardGrowth)
      const share=game.party?Math.min(1,Math.max(0,game.party.end-game.now)/(blocks*10000)):0
      const {reward,bondBonus}=battleEarnings(game,units*progression.offlineXP,units*progression.offlineGold,0,share)
      grant(game,reward)
      game.offline={seconds,reward,bondBonus}
      record(game,`Offline · ${describe(reward)}`,13)
    }
    game.now=now
    if(game.party&&!left(game))settle(game)
  }else while(now>game.now){
    const step=Math.min(now-game.now,125)
    game.now+=step
    if(game.party&&!left(game))settle(game)
    tick(game,step/1000)
  }
  checkDate(game)
}
