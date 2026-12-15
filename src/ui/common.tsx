import {createContext,useContext,type ReactNode} from 'react'
import {LockKeyhole,Check,Plus} from 'lucide-react'
import {colors,rarities,slots} from '../config.ts'
import type {Clip,Game,Item} from '../engine/model.ts'

export type Panel={title:string,body:()=>ReactNode,screen?:'shop'|'merchant'|'encounter'|'fullscreen'}
export type DemoCall={who:number,connectAt:number,trip?:number,mini:boolean,muted:boolean,speaker:boolean}
export type UI={game:Game,call?:DemoCall,setCall:(call?:DemoCall)=>void,open:(title:string,body:Panel['body'],screen?:Panel['screen'])=>void,close:(steps?:number)=>void,go:(tab:number)=>void,save:()=>void,reset:()=>void,postVoice:(who:number,clip:Clip)=>boolean,confirm:(text:ReactNode,action:()=>void,label?:string)=>void}
export const Context=createContext<UI|null>(null)
export const useGame=()=>useContext(Context)!
export const art=(kind:string,id:number)=>`./art/${kind}${id}.webp`
export const time=(seconds:number)=>[Math.floor(seconds/60),seconds%60].map(value=>String(value).padStart(2,'0')).join(':')
export const dateTime=(date:number)=>new Date(date).toLocaleTimeString('en-US',{hour:'2-digit',minute:'2-digit',hour12:false})
export const number=(value:number)=>value.toLocaleString('en-US')
export function Icon({id,size=38}:{id:number,size?:number}){
  return <img className="art" src={art('icon',id)} width={size} height={size} alt=""/>
}
export function Portrait({avatar,size=52}:{avatar:number,size?:number}){
  return <span className="portrait" style={{width:size,height:size}}><img src={art('hero',avatar)} alt="" style={{left:`${50-[63,60,55,58,54][avatar%5]*1.95}%`,top:avatar<5?'-6%':'-9%'}}/></span>
}
export function Meter({value,max=100,kind=''}:{value:number,max?:number,kind?:string}){
  return <div className={'meter '+kind}><i style={{width:`${Math.min(100,100*value/max)}%`}}/></div>
}
export function Options({labels,active,select}:{labels:string[],active:number,select:(index:number)=>void}){
  return <div className="options">{labels.map((label,index)=><button key={label} aria-pressed={active===index} onClick={()=>select(index)}>{label}</button>)}</div>
}
export function Tile({item,action,label}:{item?:Item,action:()=>void,label?:string}){
  const {game}=useGame()
  return <button className="tile" aria-label={item?`${rarities[item.rarity]} ${item.name} ${slots[item.slot]}`:label} onClick={action} style={{borderColor:item?colors[item.rarity]:undefined}}>
    {item?<><Icon id={item.baseId}/>{item.setId!==undefined&&<b className="setmark">S</b>}{item.locked?<LockKeyhole size={14}/>:game.gear.includes(item.id)?<Check size={15}/>:item.fresh&&<small>NEW</small>}</>:<Plus/>}
    {label&&<span>{label}</span>}
  </button>
}
