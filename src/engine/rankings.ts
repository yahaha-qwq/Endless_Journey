import {demoRankings,profiles} from '../config.ts'
import {combatPower} from './growth.ts'
import type {Game} from './model.ts'
import {bond} from './social.ts'

type Entry={id:number,name:string,avatar:number,level:number,who?:number,score:number,mine:boolean}

export function rankings(game:Game,board:'power'|'bond'){
  const pairs=board==='bond'
  const entries:Entry[]=demoRankings.map(({id,name,avatar,level,power,who,bond})=>({
    id,name,avatar,level,who:pairs?who:undefined,score:pairs?bond:power,mine:false,
  }))
  const player={name:game.name,avatar:game.avatar,level:game.level,mine:true}
  if(pairs){
    const current=bond(game).points
    profiles.forEach((_,who)=>{
      const score=(game.settledBondByPartner[who]??0)+(game.party?.who===who?current:0)
      if(score>0)entries.push({...player,id:who,who,score})
    })
  }else entries.push({...player,id:0,score:combatPower(game)})

  entries.sort((first,second)=>second.score-first.score||first.id-second.id)
  let rank=0
  return entries.map((entry,index)=>{
    if(index===0||entry.score!==entries[index-1].score)rank=index+1
    return {...entry,rank}
  })
}
