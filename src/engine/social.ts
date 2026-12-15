import {bondCap,bondRates,bondStep,giftBond,gifts,profiles,sceneTiming,tavernRules,tuning} from '../config.ts'
import {checkDate,choose,grant,notice,record,spend,type Clip,type Game,type Item,type Response} from './model.ts'
import {greeting,queueReply,startTopic} from './dialogue.ts'
import {remove} from './growth.ts'

export const left=(game:Game)=>game.party?Math.max(0,Math.ceil((game.party.end-game.now)/1000)):0
export function bond(game:Game){
  const party=game.party
  const elapsed=party?Math.floor((Math.min(game.now,party.end)-party.start)/1000):0
  const earned=party?party.talk+Math.min(party.gifts,giftBond.limit):0
  const unlocked=((party?.unlockedLevel??1)-1)*bondStep
  const points=Math.min(bondCap,Math.max(earned,unlocked))
  const level=1+Math.floor(points/bondStep),full=points===bondCap
  const progress=full?bondStep:points%bondStep
  return {elapsed,level,points,progress,full,rates:bondRates[level-1]}
}
export function bondPerks(level:number){
  const [experience,gold,drop]=bondRates[level-1]
  return `EXP +${experience}% · Gold +${gold}% · Loot +${drop}%`
}
export function tavernBalance(game:Game){
  const limit=game.pass>game.now?tavernRules.pass:tavernRules.daily
  return {limit,free:Math.max(0,limit-game.journey.used),extra:game.journey.paid}
}
function roster(previous:number[]=[]){
  const pool=profiles.map((_,index)=>index).filter(who=>!previous.includes(who))
  const people:number[]=[]
  while(pool.length&&people.length<tavernRules.size){
    const distinct=pool.filter(who=>people.every(other=>profiles[other].avatar!==profiles[who].avatar))
    const who=choose(distinct.length?distinct:pool)
    people.push(who)
    pool.splice(pool.indexOf(who),1)
  }
  return people
}
function seat(game:Game,people:number[]){
  game.lastTavern=people
  game.refuge={kind:4,people,stock:[],id:++game.seq,approach:0}
  for(const who of people){game.status[who]='';if(!game.met.includes(who))game.met.push(who)}
  game.notice=undefined
}
export function canVisit(game:Game){
  return game.journey.guide==='done'&&!game.refuge&&!game.party&&!game.settlement&&!game.invitations.length&&!game.battleReport&&!game.offline&&(!game.combat||game.combat.kind==='normal')
}
export function visit(game:Game){
  if(!canVisit(game))return false
  seat(game,game.lastTavern?.length?game.lastTavern:roster())
  return true
}
function clearInvites(game:Game){
  for(const entry of game.invitations)game.status[entry.who]=''
  game.invitations=[]
}
export function refreshTavern(game:Game,expected:number){
  if(!game.refuge||game.refuge.id!==expected)return false
  checkDate(game)
  const {free,extra}=tavernBalance(game)
  const next=roster(game.refuge.people)
  if(!next.length||!free&&!extra)return false
  if(free)game.journey.used++
  else game.journey.paid--
  clearInvites(game)
  seat(game,next)
  return true
}
function addBond(game:Game,who:number,source:'talk'|'gifts',amount:number){
  if(game.party?.who!==who||!amount)return
  const before=bond(game)
  game.party[source]+=Math.min(amount,bondCap-before.points)
  const {level,full}=bond(game)
  if(level===before.level)return
  game.party.unlockedLevel=level
  const unlock=full&&!game.friends.includes(who)?' · Friend request at journey’s end':''
  const message=`Bond Lv. ${level} unlocked · ${bondPerks(level)}${unlock}`
  notice(game,message,'level')
  record(game,message,23,2)
}
export function incoming(game:Game,who:number,text:string){
  if(!text.trim()||game.party?.who!==who&&!game.friends.includes(who))return
  game.chats[who].push({mine:false,text,time:game.now})
  game.unread[who]++
  notice(game,`Demo message · ${profiles[who].name}`,'message')
}
function travelTogether(game:Game,who:number){
  game.party={who,start:game.now,end:game.now+tuning.duration*1000,miles:game.total,talk:0,gifts:0,unlockedLevel:1}
  if(game.encounter&&[3,4].includes(game.encounter.kind))game.encounter=undefined
  game.status[who]='Traveling together'
  incoming(game,who,greeting(game,who))
  record(game,`${profiles[who].name} joined your journey · Demo companion`)
}
export const invitation=(game:Game,who:number)=>game.invitations.find(entry=>entry.who===who)
export function leaveRefuge(game:Game,partner?:number){
  if(!game.refuge)return false
  if(partner!==undefined&&(!invitation(game,partner)?.accepted||!game.refuge.people.includes(partner)))return false
  clearInvites(game)
  game.refuge=undefined
  if(partner!==undefined)travelTogether(game,partner)
  return true
}
export function respond(game:Game,who:number,reply:Response){
  const entry=invitation(game,who)
  if(!entry||entry.accepted||game.party||game.settlement)return
  const name=profiles[who].name
  entry.replyAt=undefined
  if(reply==='Pending')game.status[who]='Invitation pending'
  else if(reply==='Accept'&&game.refuge){
    entry.accepted=true
    game.status[who]='It’s a match! Ready to travel together.'
  }else{
    game.invitations=game.invitations.filter(other=>other!==entry)
    if(reply==='Accept')travelTogether(game,who)
    else game.status[who]='Invitation declined'
  }
  notice(game,reply==='Accept'?`It’s a match! ${name} accepted your invitation.`:`${name} · ${game.status[who]}`,'message')
}
export function canInvite(game:Game,who:number){
  if(game.party||game.settlement||invitation(game,who)||game.journey.guide!=='done')return false
  if(game.refuge)return game.refuge.people.includes(who)
  return game.friends.includes(who)&&!game.invitations.length
}
export function invite(game:Game,who:number){
  if(!canInvite(game,who))return
  game.status[who]='Invitation sent · Waiting for a reply…'
  const {replyMin,replyMax}=sceneTiming
  game.invitations.push({who,replyAt:game.now+1000*(replyMin+Math.random()*(replyMax-replyMin))})
}
export function withdraw(game:Game,who:number){
  const entry=invitation(game,who)
  if(!entry||entry.accepted)return
  game.invitations=game.invitations.filter(other=>other!==entry)
  game.status[who]='Invitation withdrawn'
}
export const chatPrice=(game:Game,who:number,voice=false)=>game.free[who]?0:voice?tuning.voice:tuning.text
export const canChat=(game:Game,who:number)=>game.friends.includes(who)||game.party?.who===who
export function send(game:Game,who:number,text:string,clip?:Clip){
  if(!canChat(game,who)||!text.trim()||!spend(game,{gold:chatPrice(game,who,!!clip)}))return false
  if(game.free[who])game.free[who]--
  game.chats[who].push({mine:true,text:text.trim(),time:game.now,voice:!!clip,clip})
  addBond(game,who,'talk',tuning.chatBond)
  queueReply(game,who,clip?'voice':undefined)
  return true
}
export function deliverReplies(game:Game){
  const journey=game.journey
  if(!journey.replies){journey.queue=[];return}
  journey.queue=journey.queue.filter(entry=>{
    if(!canChat(game,entry.who))return false
    if(entry.due>game.now)return true
    incoming(game,entry.who,entry.answer)
    return false
  })
  if(!game.party||game.combat||game.battleReport)return
  if(left(game)<=tuning.ending)startTopic(game,'end')
  else if(game.now-(game.party.lastTopic??game.party.start)>=90000)startTopic(game,'trail')
}
export function giftGain(game:Game,who:number){
  if(game.party?.who!==who)return 0
  return Math.max(0,Math.min(giftBond.perGift,giftBond.limit-game.party.gifts,bondCap-bond(game).points))
}
export function gift(game:Game,who:number,asset:Item|number){
  if(!canChat(game,who))return false
  let name:string
  if(typeof asset==='number'){
    if(!game.gifts[asset])return false
    name=gifts[asset].name
    game.gifts[asset]--
  }else{
    if(!remove(game,[asset]))return false
    name=asset.name+' keepsake'
  }
  const gain=giftGain(game,who)
  game.chats[who].push({mine:true,text:`Gift · ${name} · +${gain} Bond`,gift:true,time:game.now})
  notice(game,`Delivered to ${profiles[who].name} · +${gain} Bond`,'message')
  addBond(game,who,'gifts',gain)
  queueReply(game,who,'gift')
  return true
}
export function settle(game:Game){
  const party=game.party
  if(!party)return
  const {elapsed,level,points}=bond(game)
  const totals=game.settledBondByPartner
  if(points>0)totals[party.who]=(totals[party.who]??0)+points
  const reward={gold:level*25,xp:level*12,essence:level,skills:level>2?2:1}
  game.settlement={who:party.who,seconds:elapsed,miles:game.total-party.miles,level,points,reward,bondBonus:party.bondBonus,extraDrops:party.extraDrops??0}
  if(!game.friends.includes(party.who))game.journey.queue=game.journey.queue.filter(entry=>entry.who!==party.who)
  game.status[party.who]='Journey complete'
  game.unread[party.who]=0
  game.party=undefined
  grant(game,reward)
  record(game,`Journey complete · Bond Lv. ${level}`,21,2)
  notice(game,'Journey complete · System rewards received','gold')
}
export function request(game:Game,reply?:Response){
  const summary=game.settlement
  if(!summary||summary.level!==bondRates.length||game.friends.includes(summary.who)||summary.request&&summary.request!=='Pending')return
  summary.request=reply??game.responses[summary.who]
  if(summary.request==='Accept')game.friends.push(summary.who)
}
