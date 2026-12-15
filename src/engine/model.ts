import {controls,currency,quests,xpCurve,type Bonus,type Reward} from '../config.ts'

export type Item = {
  id:number, baseId:number, name:string, slot:number, weaponClass?:number, rarity:number,
  itemLevel:number, baseStats:Bonus, affixes:Bonus[], setId?:number, locked:boolean, fresh:boolean
}
export type Encounter = {id:number,kind:number,stock:Item[],people:number[],approach:number}
export type Invitation = {who:number,replyAt?:number,accepted?:boolean}
type Round = {seconds:number,dealt:number,healed:number,taken:number}
export type Fight = {kind:'normal'|'elite'|'boss'|'roaming', index:number, max:number, hp:number, attack:number, next:number, intro?:number, opening?:boolean,round?:Round}
type BondBonus = {xp:number,gold:number}
export type BattleReport = Round & Pick<Fight,'kind'|'index'> & {stage:number,won:boolean,reward:Reward,drops:Item[],bondBonus?:BondBonus}
export type Response = 'Accept'|'Decline'|'Pending'
export type Clip = {id:string,seconds:number,mime:string}
export type Message = {mine:boolean, text:string, time:number, voice?:boolean, clip?:Clip, gift?:boolean}
export type Party = {who:number, start:number, end:number, miles:number, talk:number, gifts:number, unlockedLevel?:number, bondBonus?:BondBonus,extraDrops?:number,topics?:number,lastTopic?:number}
export type Guide='story'|'core'|'move'|'attack'|'hunt'|'upgrade'|'gear'|'chest'|'road'|'challenge'|'duel'|'report'|'done'
export const newJourney=()=>({guide:'story' as Guide,scene:0,sceneTime:0,hunts:0,weaponId:0,autoWalk:false,autoBattle:false,lane:0,used:0,paid:0,replies:true,queue:[] as {who:number,due:number,answer:string}[]})
export type Game = {
  version:1, name:string, role:number, avatar:number, now:number, seq:number, clock:number,
  level:number, hp:number, wallet:Required<Reward>, stage:number, miles:number, total:number,
  combat?:Fight, battleReport?:BattleReport, walk:number, failed:boolean, cooldowns:number[],
  hit?:{id:number,skill:string,damage:number,critical:boolean,at:number,slot?:number,manual?:boolean,opening?:boolean}, hurt?:{damage:number,at:number},
  curveVersion?:number, recoveryLeft?:number, castWait?:number,
  bag:Item[], gear:number[], quick:number[], uniques:number[],
  levels:number[], loadout:number[], known:Record<number,number>,
  encounter?:Encounter, passedSite?:{kind:number,at:number}, roaming?:boolean, nextEvent:number,
  roamingAt?:number, milestoneAt?:number,
  journey:ReturnType<typeof newJourney>, unlock?:string,
  log:{id:number,text:string,icon:number,quality?:number,item?:number,time:number}[],
  counts:Record<string,number>, daily:Record<string,number>, date:string, claimed:number[],
  party?:Party, friends:number[], invitations:Invitation[], met:number[],
  settledBondByPartner:Record<number,number>,
  refuge?:Encounter, lastTavern?:number[],
  chats:Message[][], free:number[], unread:number[], responses:Response[], status:string[],
  settlement?:{who:number,seconds:number,miles:number,level:number,points?:number,reward:Reward,bondBonus?:BondBonus,extraDrops?:number,request?:Response},
  pass:number, dailyPass:string, gifts:number[], owned:boolean[], worn:boolean[],
  settings:{sound:boolean,music:boolean,reduced:boolean,messages:boolean},
  offline?:{seconds:number,reward:Reward,bondBonus?:BondBonus}, notice?:{text:string,until:number,tone:string},
}
export const choose = <Value,>(pool:Value[]) => pool[Math.floor(Math.random()*pool.length)]
export const weighted = (weights:number[]) => {
  let roll = Math.random()*weights.reduce((sum,value)=>sum+value,0)
  return weights.findIndex(weight=>(roll-=weight)<0)
}
export const day = (now:number)=>new Date(now).toDateString()
export function xpNeeded(level:number){
  let end=1
  while(end<xpCurve.length-1&&level>xpCurve[end][0])end++
  const [startLevel,startXP]=xpCurve[end-1], [endLevel,endXP]=xpCurve[end]
  return Math.round(startXP+(level-startLevel)*(endXP-startXP)/(endLevel-startLevel))
}
export function notice(game:Game,text:string,tone='info') {
  game.notice={text,until:game.now+2900,tone}
}
export function record(game:Game,text:string,icon=21,quality?:number,item?:number) {
  game.log.unshift({id:++game.seq,text,icon,quality,item,time:game.now})
  if(game.log.length>45)game.log.pop()
}
export const describe = (reward:Reward)=>Object.entries(reward).map(([key,value])=>`+${value} ${currency[key as keyof Reward]}`).join(' · ')
export function grant(game:Game,reward:Reward){
  for(const key of Object.keys(reward) as (keyof Reward)[]) game.wallet[key]+=reward[key]!
  const previous=game.level
  while(game.wallet.xp>=xpNeeded(game.level)){
    game.wallet.xp-=xpNeeded(game.level++)
    if(!game.combat)game.hp+=13
  }
  if(previous!==game.level){
    const unlocked=[previous<controls.walk&&game.level>=controls.walk?'Auto Walk':'',previous<controls.battle&&game.level>=controls.battle?'Auto Battle':''].filter(Boolean)
    if(unlocked.length)game.unlock=unlocked.join(' & ')
    notice(game,`Level up!  Lv. ${game.level} · +2 ATK · +1 DEF · +13 HP`,'level')
    record(game,`Reached level ${game.level}`,16,2)
  }
}
export function spend(game:Game,cost:Reward){
  const keys=Object.keys(cost) as (keyof Reward)[]
  for(const key of keys) if(game.wallet[key]<cost[key]!){notice(game,`Not enough ${currency[key]}. Check the shop.`);return false}
  for(const key of keys)game.wallet[key]-=cost[key]!
  return true
}
export function count(game:Game,key:string){
  for(const counts of [game.counts,game.daily])counts[key]=(counts[key]||0)+1
}
export function checkDate(game:Game){
  if(game.date===day(game.now))return
  game.date=day(game.now)
  game.journey.used=0
  game.daily={}
  game.claimed=game.claimed.filter(index=>quests[index].group!==1)
}
export function progress(game:Game,index:number){
  const quest=quests[index]
  const done=quest.key==='miles'?Math.floor(game.total):(quest.group===1?game.daily:game.counts)[quest.key]||0
  return {value:Math.min(done,quest.goal),ready:done>=quest.goal&&!game.claimed.includes(index)}
}
export function claim(game:Game,index:number){
  if(!progress(game,index).ready)return
  game.claimed.push(index)
  grant(game,quests[index].reward)
  notice(game,describe(quests[index].reward),'gold')
}
