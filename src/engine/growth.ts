import {allowed,classes,loot,powerScale,progression,range,sets,setSlots,shared,skillOdds,slots,statNames,statWeights,training,type Bonus} from '../config.ts'
import {choose,count,grant,notice,record,spend,weighted,type Game,type Item} from './model.ts'

export const findItem=(game:Game,id:number)=>game.bag.find(item=>item.id===id)
export const formatBonus=([stat,value]:Bonus)=>`${value>0?'+':''}${value}${stat>=3?'%':''} ${statNames[stat]}`
export const price=(item:Item)=>12+item.itemLevel*4+item.rarity*18
export const movable=(game:Game,item:Item)=>!item.locked&&!game.gear.includes(item.id)
export const score=(item?:Item)=>item?[item.baseStats,...item.affixes].reduce((sum,[stat,value])=>sum+value*statWeights[stat],0):0

export function createItem(game:Game,source:keyof typeof loot,slot=source==='weapon'?0:Math.floor(Math.random()*8),rarity=weighted(loot[source].weights),series?:number):Item {
  const [low,high]=range(game.stage)
  const itemLevel=low+Math.floor(Math.random()*(high-low+1))
  const weapon=slot===0
  const baseId=weapon?(game.role<2&&Math.random()<.3?5:game.role):slot+5
  const base=weapon?(baseId===5?'Longsword':classes[game.role].weapon):slots[slot]
  const stat=[0,1,1,0,2,2,2,0][slot]
  const power=Math.ceil((itemLevel+1+rarity*1.6)*(weapon?1.75:stat===2?5:1)*progression.itemPower)
  const setId=setSlots.includes(slot)?series??(Math.random()<.32?Math.floor(Math.random()*6):undefined):undefined
  const pool=[...allowed[slot]]
  const affixes:Bonus[]=Array.from({length:Math.min(3,rarity)},()=>{
    const key=choose(pool)
    pool.splice(pool.indexOf(key),1)
    return [key,choose([2,4,7])*(key===2?5:1)]
  })
  const title=rarity===4?['Last Oath','Winterthorn','Sorrow’s End','Black Ash','Pale Star','Hearthbane','Last Light','Nightfall'][slot]:['Iron','Shrouded','Sunforged','Hellfire'][rarity]+' '+base
  return {id:++game.seq,baseId,name:title,slot,weaponClass:weapon?game.role:undefined,rarity,itemLevel,baseStats:[stat,power],affixes,setId,locked:false,fresh:true}
}
export function trainingWeapon(game:Game):Item{
  return {id:++game.seq,baseId:game.role,name:`Shrouded ${classes[game.role].weapon}`,slot:0,weaponClass:game.role,
    rarity:1,itemLevel:1,baseStats:[0,training.weaponPower],affixes:[[3,2]],locked:false,fresh:true}
}
export function recommend(game:Game,item:Item){
  if(score(item)<=score(findItem(game,game.gear[item.slot])))return
  const same=game.quick.map(id=>findItem(game,id)).find(other=>other?.slot===item.slot)
  if(same&&score(same)>=score(item))return
  game.quick=[item.id,...game.quick.filter(id=>id!==same?.id)]
}
export function receive(game:Game,item:Item){
  if(findItem(game,item.id))return
  game.bag.push(item)
  recommend(game,item)
  if(item.rarity===4)game.uniques.push(item.id)
  if(item.rarity>=3)notice(game,`${item.rarity===4?'Unique':'Legendary'} found!  ${item.name}`,'loot')
  record(game,item.name,item.baseId,item.rarity,item.id)
}
export function remove(game:Game,items:Item[]){
  const ids=new Set(items.map(item=>item.id))
  if(!items.length||items.some(item=>!movable(game,item)||!findItem(game,item.id))||ids.size!==items.length)return false
  game.bag=game.bag.filter(item=>!ids.has(item.id))
  game.quick=game.quick.filter(id=>!ids.has(id))
  game.uniques=game.uniques.filter(id=>!ids.has(id))
  if(ids.has(game.journey.weaponId))syncLoadoutLesson(game)
  return true
}
export function sell(game:Game,items:Item[]){
  if(!remove(game,items))return
  const gold=items.reduce((sum,item)=>sum+price(item),0)
  grant(game,{gold})
  notice(game,`Sold ${items.length} · +${gold} Gold`,'gold')
}

export const skillType=(id:number)=>id===0?'Core':(id-1)%8<4?'Active':'Passive'
export const slotType=(index:number)=>index===0?'Core':index<4?'Active':'Passive'
export const skillName=(game:Game,id:number)=>id===0?classes[game.role].core:id<=8?shared[id-1]:classes[game.role].moves[id-9]
export const skillIcon=(game:Game,id:number)=>15+(id===0||id===9?game.role:(id-1)%5)
export function skill(game:Game,id:number,index:number){
  const level=game.levels[index], quality=game.known[id]||0
  const growth=level>1?progression.firstUpgrade+(level-2)*progression.laterUpgrade:0
  const mod=(1+growth)*(1+Math.max(0,quality-1)*.23)
  const cooldown=id===0?classes[game.role].delay:4+(id-1)%4
  const power=(id===0?classes[game.role].power:1.35+(id-1)%4*.26)*mod
  const stat=[1,5,2,3,0,8,6,9][id>=9?id-9:id+3]??0
  const perk:Bonus=[stat,Math.round((stat===2?20:3)*mod)]
  return {power,cooldown,perk,desc:skillType(id)==='Passive'?formatBonus(perk):`${Math.round(power*100)}% ATK · ${cooldown}s`}
}
export const cost=(level:number)=>({gold:60*level,essence:level+1})
export function syncLoadoutLesson(game:Game){
  const {journey}=game
  if(journey.guide==='core'&&game.loadout[0]===0)journey.guide='move'
  if(journey.guide==='upgrade'&&game.levels[0]>1)journey.guide=game.gear[0]?'chest':'gear'
  if(journey.guide!=='gear')return
  const weapon=findItem(game,journey.weaponId)??findItem(game,game.gear[0])??game.bag.find(item=>item.slot===0)
  if(!weapon)journey.guide='hunt'
  else if(weapon.id===game.gear[0])journey.guide=game.levels[0]>1?'chest':game.level>=2?'upgrade':'hunt'
  else journey.weaponId=weapon.id
}
export function upgrade(game:Game,index:number){
  if(game.levels[index]>=game.level||game.loadout[index]<0||!spend(game,cost(game.levels[index])))return
  game.levels[index]++
  if(index===0)syncLoadoutLesson(game)
  count(game,'upgrade')
  notice(game,`${slotType(index)} slot upgraded · Lv. ${game.levels[index]}`,'level')
}
export function assign(game:Game,index:number,id:number){
  if(index<0||index>=game.loadout.length||index===0&&id!==0||id!==-1&&(game.known[id]===undefined||skillType(id)!==slotType(index)||game.loadout.includes(id)))return
  game.loadout[index]=id
  if(index===0)syncLoadoutLesson(game)
  game.hp=Math.min(game.hp,stats(game).values[2])
}
export function stats(game:Game,next?:Item){
  const level=game.level-1
  const values=[10+level*2,5+level,100+level*13,5,50,0,0,0,0,0]
  const pieces=sets.map(()=>0)
  const add=([key,value]:Bonus)=>{values[key]+=value}
  game.gear.forEach((id,slot)=>{
    const item=next?.slot===slot?(next.id===id?undefined:next):findItem(game,id)
    if(!item)return
    add(item.baseStats)
    item.affixes.forEach(add)
    if(item.setId!==undefined)pieces[item.setId]++
  })
  pieces.forEach((amount,series)=>sets[series].perks.forEach((perk,index)=>{if(amount>=(index+1)*3)add(perk)}))
  game.loadout.forEach((id,index)=>{if(index>=4&&id>0)add(skill(game,id,index).perk)})
  return {values,pieces}
}
export function combatPower(game:Game,values=stats(game).values){
  const attributes=values.reduce((sum,value,index)=>sum+value*statWeights[index],0)
  const skills=game.loadout.reduce((sum,id,index)=>{
    if(id<0||slotType(index)==='Passive')return sum
    const {power,cooldown}=skill(game,id,index)
    return sum+power/cooldown
  },0)
  return Math.round(attributes*powerScale.stats+skills*powerScale.skills)
}
export function equipmentChange(game:Game,item:Item){
  const before=stats(game),after=stats(game,item)
  const losses=sets.filter((_,index)=>Math.floor(before.pieces[index]/3)>Math.floor(after.pieces[index]/3))
  const warning=losses.map(series=>`Lose ${series.name} set bonus`).join(' · ')
  return {before,after,warning}
}
export function equip(game:Game,item:Item){
  if(!findItem(game,item.id))return
  const on=game.gear[item.slot]===item.id
  game.gear[item.slot]=on?0:item.id
  if(!on&&item.slot===0&&game.journey.guide==='gear'){
    game.journey.weaponId=item.id
    syncLoadoutLesson(game)
  }
  item.fresh=false
  game.uniques=game.uniques.filter(id=>id!==item.id)
  if(!on&&item.rarity>=2)count(game,'rare')
  game.quick=game.quick.filter(id=>{
    const option=findItem(game,id)
    return option&&option.id!==item.id&&(option.slot!==item.slot||score(option)>score(item))
  })
  game.hp=Math.min(game.hp,stats(game).values[2])
  notice(game,`${on?'Removed':'Equipped'} · ${item.name}`)
}
export type Draw={name:string,quality:number,icon:number,result:string,id?:number}
export function draw(game:Game,pool:number,amount:1|10):Draw[]{
  if(!spend(game,pool?{skills:amount}:{weapons:amount}))return []
  const draws:Draw[]=[]
  for(let turn=0;turn<amount;turn++){
    if(!pool){
      const item=createItem(game,'weapon')
      receive(game,item)
      draws.push({name:item.name,icon:item.baseId,quality:item.rarity,result:`Lv. ${item.itemLevel}`,id:item.id})
    }else{
      const id=1+Math.floor(Math.random()*8)+(pool-1)*8
      const quality=weighted(skillOdds)
      const previous=game.known[id]||0
      const duplicate=previous>=quality
      if(duplicate)grant(game,{essence:quality*2})
      else game.known[id]=quality
      draws.push({name:skillName(game,id),icon:skillIcon(game,id),quality,result:duplicate?`+${quality*2} Essence`:previous?'Improved':'Unlocked'})
    }
  }
  return draws.sort((first,last)=>last.quality-first.quality)
}
