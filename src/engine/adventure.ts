import {combatTiming,controls,demoReplies,events,foes,gate,loot,milestones,monsterHealth,profiles,progression,prologue,range,roadEvents,sceneTiming,slots,training,travelSpeed,tuning,zones} from '../config.ts'
import {checkDate,choose,count,day,describe,grant,newJourney,notice,record,spend,xpNeeded,type Encounter,type Fight,type Game,type Item} from './model.ts'
import {createItem,findItem,price,receive,recommend,skill,skillName,stats,syncLoadoutLesson,trainingWeapon} from './growth.ts'
import {bond,deliverReplies,left,respond,settle} from './social.ts'
import {startTopic} from './dialogue.ts'

const inputs=new WeakMap<Game,{forward:number,side:number,held:boolean,tap:boolean}>()
export function input(game:Game){
  const state=inputs.get(game)??{forward:0,side:0,held:false,tap:false}
  inputs.set(game,state)
  return state
}
export function release(game:Game){
  const keys=input(game)
  keys.side=keys.forward=0
  keys.held=keys.tap=false
}
export function pace(game:Game){
  return game.journey.autoWalk&&game.level>=controls.walk?1:input(game).forward
}
export function nextScene(game:Game){
  const journey=game.journey
  if(journey.guide!=='story')return
  journey.sceneTime=0
  if(journey.scene<prologue.length-1)journey.scene++
  else {
    journey.guide='core'
    syncLoadoutLesson(game)
  }
}
export function skipGuide(game:Game){
  game.journey.guide='done'
  game.loadout[0]=0
  if(!game.gear[0])game.gear[0]=game.bag.find(item=>item.slot===0)?.id??0
  game.nextEvent=game.clock+progression.eventMin
  release(game)
}
export function finishReport(game:Game){
  game.battleReport=undefined
  if(game.journey.guide==='report'){
    game.journey.guide='done'
    game.nextEvent=game.clock+progression.eventMin
    notice(game,'First journey complete · Find companions in Friends','level')
  }
}

export function start(name:string,avatar:number,now=Date.now()):Game {
  const game:Game={version:1,curveVersion:2,name,avatar,role:avatar%5,now,seq:0,clock:0,level:1,hp:100,
    wallet:{gold:300,xp:0,essence:5,weapons:10,skills:10},stage:0,miles:0,total:0,walk:1.5,failed:false,
    cooldowns:[0,2,0,0],bag:[],gear:slots.map(()=>0),quick:[],uniques:[],levels:Array(7).fill(1),loadout:[-1,9,-1,-1,5,-1,-1],known:{0:0,9:1,5:1},
    nextEvent:progression.eventMin,journey:newJourney(),log:[],counts:{},daily:{},date:day(now),claimed:[],
    settledBondByPartner:{},friends:[],invitations:[],met:[],chats:profiles.map(()=>[]),free:profiles.map(()=>tuning.free),unread:profiles.map(()=>0),responses:[...demoReplies],status:[],
    pass:0,dailyPass:'',gifts:[0,0],owned:[false,false,false],worn:[false,false,false],settings:{sound:true,reduced:false,music:false,messages:true}}
  const starter=createItem(game,'normal',0,0)
  starter.baseStats=[0,2]
  starter.itemLevel=1
  starter.fresh=false
  game.bag.push(starter)
  record(game,`Entered ${zones[0]}. The road awaits.`,21)
  return game
}
export function resume(game:Game){
  if(!game.settledBondByPartner){
    const report=game.settlement
    game.settledBondByPartner=report?.points?{[report.who]:report.points}:{}
  }
  const previous=game as Game&{priority?:number,invite?:number,replyAt?:number,readyWith?:number,events?:Encounter[]}
  delete previous.priority
  if(!game.curveVersion){
    const oldLimit=progression.xpStart+progression.xpStep*(game.level-1)
    const limit=xpNeeded(game.level)
    game.wallet.xp=Math.min(limit-1,Math.round(game.wallet.xp*limit/oldLimit))
    game.curveVersion=2
  }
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
  if(!game.journey){
    game.journey={...newJourney(),guide:'done',autoWalk:game.level>=controls.walk,autoBattle:game.level>=controls.battle}
    if(game.encounter&&[3,4].includes(game.encounter.kind))game.encounter=undefined
    if(game.passedSite&&[3,4].includes(game.passedSite.kind))game.passedSite=undefined
    if(game.refuge){game.refuge.kind=4;game.lastTavern=game.refuge.people}
    else game.lastTavern=undefined
    game.nextEvent=game.clock+progression.eventMin
    const oldQuick=game.quick
    game.quick=[]
    for(const id of oldQuick.reverse()){
      const item=findItem(game,id)
      if(item)recommend(game,item)
    }
  }
  if(game.journey.hunts===undefined){
    const journey=game.journey
    journey.hunts=game.counts.kills??0
    journey.weaponId=0
    if(journey.guide==='hunt'&&journey.hunts>=training.weaponKill&&!game.combat)journey.guide='gear'
    if(journey.guide!=='done')game.walk=Math.min(game.walk,training.walkSeconds)
  }
  syncLoadoutLesson(game)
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
  const normalHP=monsterHealth[stage]??monsterHealth.at(-1)!+(stage-monsterHealth.length+1)*220
  const max=boss?(milestones[stage]?.hp??370+stage*430):roaming?245+stage*230:elite?140+stage*120:normalHP+index*2
  const next=kind==='normal'?combatTiming.normalFirstHit:combatTiming.challengeFirstHit
  const normalAttack=game.journey.guide==='done'?7+stage*3:training.attack
  return {kind,index,max,hp:max,attack:boss?(milestones[stage]?.attack??22+stage*9):roaming?17+stage*6:elite?12+stage*5:normalAttack,next}
}
function startChallenge(game:Game,kind:Exclude<Fight['kind'],'normal'>){
  if(game.refuge||game.battleReport||busy(game)||game.loadout[0]!==0)return false
  release(game)
  if(game.journey.guide==='challenge')game.journey.guide='duel'
  game.combat=enemy(game,kind)
  game.combat.round={seconds:0,dealt:0,healed:0,taken:0}
  game.combat.intro=kind==='elite'?sceneTiming.eliteIntro:sceneTiming.bossIntro
  game.combat.opening=true
  game.hit=game.hurt=game.notice=undefined
  game.castWait=0
  game.hp=stats(game).values[2]
  game.cooldowns.fill(0)
  return true
}
export function challengeMilestone(game:Game){
  return ['done','challenge'].includes(game.journey.guide)&&!game.encounter&&ready(game)&&startChallenge(game,'boss')
}
export function challengeRoaming(game:Game){
  if(!game.roaming||game.encounter||!startChallenge(game,'roaming'))return false
  game.roaming=false
  return true
}
export function canCast(game:Game,slot:number){
  return !!game.combat&&!game.combat.intro&&!game.refuge&&!game.encounter&&!game.battleReport&&!game.offline&&!game.settlement&&
    ['hunt','road','duel','done'].includes(game.journey.guide)&&slot>=1&&slot<=3&&game.loadout[slot]>0&&game.cooldowns[slot]<=0&&!game.castWait
}
export function selectSkill(game:Game,slot:number){
  if(!game.combat||!canCast(game,slot))return false
  cast(game,game.combat,slot,true)
  return true
}
export function encounter(game:Game,kind:number){
  if(!roadEvents.includes(kind))return false
  if(game.encounter||game.refuge||busy(game)||game.battleReport)return false
  if(kind===5){
    if(game.roaming)return false
    game.roaming=true
    game.roamingAt=game.now
    record(game,`${events[kind]} sighted`,22,2)
    notice(game,'Wandering Boss spotted · Challenge when ready','danger')
    return true
  }
  game.combat=undefined
  game.hit=game.hurt=game.notice=undefined
  game.walk=tuning.walkSeconds
  game.passedSite=undefined
  const approach=game.journey.guide==='chest'?training.approach:sceneTiming.approach
  game.encounter={id:++game.seq,kind,approach,stock:kind===1?Array.from({length:3},()=>createItem(game,'merchant')):[],people:[]}
  record(game,`${events[kind]} ahead`,kind===0?14:21,2)
  return true
}
export function finishEvent(game:Game,id:number,skip=false){
  const active=game.encounter
  if(active?.id!==id||active.approach||skip&&game.journey.guide==='chest')return false
  if(!skip){
    if(active.kind===0){
      const item=Math.random()<loot.chest.chance?createItem(game,'chest'):undefined
      grant(game,{gold:100,essence:2})
      if(item)receive(game,item)
      notice(game,`+100 Gold · +2 Essence${item?' · '+item.name:''}`,'loot')
      if(game.journey.guide==='chest')game.journey.guide='road'
      count(game,'event')
    }
    if(active.kind===2&&!startChallenge(game,'elite'))return false
  }
  if(active.kind===1)game.passedSite={kind:active.kind,at:game.total}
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
export function dropRate(game:Game,kind:Fight['kind']){
  return Math.min(1,loot[kind].chance*(1+bond(game).rates[2]/100))
}
function victory(game:Game,foe:Fight){
  input(game).tap=false
  game.combat=undefined
  game.recoveryLeft=combatTiming.recoveryDelay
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
  const journey=game.journey
  const teaching=normal&&journey.guide==='hunt'
  if(teaching)journey.hunts++
  const drops:Item[]=[]
  if(teaching&&journey.hunts===training.weaponKill){
    const weapon=trainingWeapon(game)
    journey.weaponId=weapon.id
    journey.guide='gear'
    drops.push(weapon)
  }else{
    const roll=Math.random()
    if(roll<dropRate(game,foe.kind)){
      drops.push(createItem(game,foe.kind))
      if(game.party&&roll>=loot[foe.kind].chance)game.party.extraDrops=(game.party.extraDrops??0)+1
    }
  }
  for(const item of drops)receive(game,item)
  if(!normal)startTopic(game,'win')
  else if(drops.some(item=>item.rarity>=2))startTopic(game,'loot')
  if(journey.guide==='hunt'&&journey.hunts>=training.weaponKill){
    if(!game.gear[0])journey.guide='gear'
    else if(game.level>=2)journey.guide='upgrade'
    syncLoadoutLesson(game)
  }
  if(game.journey.guide==='duel')game.journey.guide='report'
  if(foe.round)game.battleReport={...foe.round,stage,index:foe.index,kind:foe.kind,won:true,reward,drops,bondBonus}
  game.walk=teaching?training.walkSeconds:tuning.walkSeconds
}
function cast(game:Game,foe:Fight,slot:number,manual:boolean){
  const round=foe.round
  const [attack,,max,crit,extra,speed,drain,,,bonus]=stats(game).values
  const boss=foe.kind==='boss'||foe.kind==='roaming'
  const id=game.loadout[slot]
  const {cooldown,power}=skill(game,id,slot)
  const critical=Math.random()*100<crit
  const damage=Math.max(1,Math.round(attack*power*(critical?1+extra/100:1)*(boss?1+bonus/100:1)*55/(55+game.stage*3+(boss?7:0))))
  game.hit={id:++game.seq,at:game.now,damage,critical,skill:skillName(game,id),slot,manual,opening:foe.opening}
  foe.opening=false
  game.castWait=sceneTiming.castGap
  const dealt=Math.min(foe.hp,damage)
  if(round)round.dealt+=dealt
  foe.hp-=damage
  const before=game.hp
  game.hp=Math.min(max,game.hp+Math.round(dealt*drain/100))
  if(round)round.healed+=Math.max(0,game.hp-before)
  game.cooldowns[slot]=slot?cooldown:cooldown/(1+speed/100)
  if(foe.hp<=0)victory(game,foe)
}
function battle(game:Game,foe:Fight,step:number){
  if(foe.kind!=='normal')foe.round??={seconds:0,dealt:0,healed:0,taken:0}
  const round=foe.round
  if(round)round.seconds+=step
  if(!game.castWait){
    const auto=game.journey.autoBattle&&game.level>=controls.battle
    const keys=input(game)
    const active=auto?[1,2,3].find(index=>canCast(game,index)):undefined
    if(active!==undefined)cast(game,foe,active,false)
    else if((keys.held||keys.tap||auto)&&game.cooldowns[0]<=0&&game.loadout[0]===0){
      keys.tap=false
      cast(game,foe,0,false)
    }
    if(!game.combat)return
  }
  foe.next-=step
  if(foe.next>0)return
  foe.next+=combatTiming.attackInterval
  const [,defense,max,,,,,dodge,reduction]=stats(game).values
  const damage=Math.random()*100<dodge?0:Math.max(1,Math.round(foe.attack*45/(45+defense)*(1-reduction/100)))
  if(round)round.taken+=Math.min(game.hp,damage)
  game.hp-=damage
  game.hurt={at:game.now,damage}
  if(game.hp<=0){
    release(game)
    if(round)game.battleReport={...round,stage:game.stage,index:foe.index,kind:foe.kind,won:false,reward:{},drops:[]}
    if(foe.kind==='boss')game.failed=true
    if(round)startTopic(game,'lose')
    if(game.journey.guide==='duel')game.journey.guide='report'
    game.hp=max
    game.combat=undefined
    game.walk=game.journey.guide==='hunt'?training.walkSeconds:4
    const text=`${foes[foe.index]} defeated you. Keep adventuring to grow stronger.`
    record(game,text,22)
    notice(game,text,'danger')
  }
}
export function recovering(game:Game,max:number){
  return !game.combat&&!game.refuge&&!game.battleReport&&!game.offline&&!game.settlement&&!game.recoveryLeft&&game.hp<max
}
function tick(game:Game,seconds:number){
  for(const entry of game.invitations){
    if(entry.replyAt!==undefined&&game.now>=entry.replyAt)respond(game,entry.who,game.responses[entry.who])
  }
  deliverReplies(game)
  const journey=game.journey,keys=input(game)
  if(game.refuge||game.battleReport||game.offline||game.settlement)return
  if(!game.combat){
    const wait=game.recoveryLeft??0
    game.recoveryLeft=Math.max(0,wait-seconds)
    if(seconds>wait){
      const max=stats(game).values[2]
      if(recovering(game,max))game.hp=Math.min(max,game.hp+max*(seconds-wait)*combatTiming.recoveryRate)
    }
  }
  if(journey.guide==='story'){
    journey.sceneTime+=seconds
    if(journey.sceneTime>=controls.storySeconds)nextScene(game)
    return
  }
  if(['core','gear','upgrade','challenge','report'].includes(journey.guide))return
  if(journey.guide==='attack'){
    if(!keys.tap&&!keys.held)return
    journey.guide='hunt'
  }
  journey.lane=Math.max(-1,Math.min(1,journey.lane+keys.side*seconds*controls.sideSpeed))
  const movement=pace(game)*seconds
  if(game.encounter){
    const travel=Math.min(movement,game.encounter.approach)
    game.encounter.approach-=travel
    if(travel>0)walk(game,travel)
    return
  }
  if(game.combat?.intro){
    game.combat.intro=Math.max(0,game.combat.intro-seconds)
    return
  }
  game.clock+=game.combat?seconds:movement
  if(!game.combat&&(journey.guide==='chest'||journey.guide==='done'&&movement&&game.clock>=game.nextEvent)){
    const kind=journey.guide==='chest'?0:choose(roadEvents.filter(option=>option!==5||!game.roaming))
    game.nextEvent=game.clock+progression.eventMin+Math.random()*(progression.eventMax-progression.eventMin)
    if(encounter(game,kind)&&game.encounter)return
  }
  game.castWait=Math.max(0,(game.castWait??0)-seconds)
  game.cooldowns.forEach((time,index)=>game.cooldowns[index]=Math.max(0,time-seconds))
  if(game.combat){battle(game,game.combat,seconds);return}
  if(!movement)return
  walk(game,movement)
  if(journey.guide==='road'){
    if(ready(game))journey.guide='challenge'
    return
  }
  game.walk-=movement
  if(game.walk<=0){
    game.combat=enemy(game,'normal')
    if(journey.guide==='move'){journey.guide='attack';keys.tap=keys.held=false}
  }
}
function walk(game:Game,seconds:number){
  const distance=travelSpeed(game.stage,game.journey.guide!=='done')*seconds
  game.total+=distance
  if(game.passedSite&&game.total-game.passedSite.at>travelSpeed(game.stage)*3)game.passedSite=undefined
  if(!ready(game)){
    game.miles=Math.min(gate(game.stage),game.miles+distance)
    if(ready(game)){game.milestoneAt=game.now;notice(game,'Milestone reached · Boss ready','danger');startTopic(game,'trail')}
  }
}
export function advance(game:Game,now:number,away=false){
  const delta=now-game.now
  if(delta<=0)return
  if(away||delta>15000){
    const seconds=Math.min(tuning.offlineLimit,Math.floor(delta/1000))
    const blocks=Math.floor(seconds/10)
    release(game)
    if(blocks&&!game.refuge&&game.journey.guide==='done'){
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
