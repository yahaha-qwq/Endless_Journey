import {useRef,useState} from 'react'
import {Heart,LocateFixed} from 'lucide-react'
import {classes,profiles} from '../config.ts'
import {rankings} from '../engine/rankings.ts'
import {number,Options,Portrait,useGame} from './common.tsx'
import {Face} from './social.tsx'

export function Leaderboards(){
  const {game}=useGame()
  const [active,select]=useState(0)
  const target=useRef<HTMLLIElement>(null)
  const pairs=active===1
  const rows=rankings(game,pairs?'bond':'power')
  const best=rows.find(entry=>entry.mine)
  function locate(){
    target.current?.focus({preventScroll:true})
    target.current?.scrollIntoView({block:'center'})
  }
  return <>
    <div className="rankIntro">
      <small className="ornament">Demo · Local rankings</small>
      <Options labels={['Combat Power','Companion Bond']} active={active} select={select}/>
    </div>
    <div className="rankColumns"><span>Rank</span><span>{pairs?'Pair':'Hero'}</span><span>{pairs?'Total bond':'Power'}</span></div>
    <ol className="rankList" key={active} tabIndex={0} aria-label={pairs?'Companion Bond':'Combat Power'}>
      {rows.map(entry=><li key={entry.id} ref={entry===best?target:null} tabIndex={entry===best?-1:undefined}
        data-rank={entry.rank} data-mine={entry.mine||undefined} value={entry.rank}>
        <b className="rankPlace">{entry.rank}</b>
        <span className="rankFaces"><Portrait avatar={entry.avatar} size={38}/>{entry.who!==undefined&&<Face who={entry.who}/>}</span>
        <div className="rankNames"><div><b>{entry.name}</b>{entry.mine&&<small>You</small>}</div>
          {entry.who===undefined?<small>{classes[entry.avatar%classes.length].name} · Lv. {entry.level}</small>
            :<small><Heart aria-hidden="true"/>{profiles[entry.who].name}</small>}
        </div>
        <strong>{number(entry.score)}</strong>
      </li>)}
    </ol>
    {best?<button className="rankJump" onClick={locate}>
      <b>#{best.rank}</b><span className="grow">{best.who===undefined?'Your rank':`Best pair · ${profiles[best.who].name}`}</span>
      <strong>{number(best.score)}</strong><LocateFixed aria-hidden="true"/>
    </button>:<p className="rankEmpty">Send a message or gift to your travel companion to earn Bond and join the rankings.</p>}
  </>
}
