import {useEffect,useRef,useState} from 'react'
import {BriefcaseBusiness,ChevronLeft,Expand,Gift,GraduationCap,Heart,MapPin,Mic,Send,ChevronDown,ChevronRight,ChevronUp,Play} from 'lucide-react'
import {bondRates,bondStep,events,giftBond,gifts,profiles,rarities,colors,tuning} from '../config.ts'
import {phrase} from '../audio.ts'
import {movable} from '../engine/growth.ts'
import {describe,notice,type Item} from '../engine/model.ts'
import {bond,bondPerks,canChat,canInvite,chatPrice,gift,giftGain,invitation,invite,leaveRefuge,left,request,send,settle,withdraw} from '../engine/social.ts'
import {art,dateTime,Icon,Meter,Options,time,useGame} from './common.tsx'

function ProfilePhoto({who,index=0,full=false}:{who:number,index?:number,full?:boolean}){
  const person=profiles[who]
  const crop=!full&&index===0?{objectPosition:person.focus,transformOrigin:person.focus,transform:`scale(${person.zoom})`}:undefined
  return <img className="profilePhoto" src={`./profiles/${person.album}-${index}.jpg`} style={crop} draggable={false}
    alt={index===0?`${person.name}’s profile photo`:person.photos[index-1]}/>
}
function Face({who}:{who:number}){
  return <span className="face" aria-hidden="true"><ProfilePhoto who={who}/></span>
}
function PhotoViewer({who,initial}:{who:number,initial:number}){
  const [index,show]=useState(initial)
  const start=useRef<Touch|null>(null)
  const person=profiles[who],count=person.photos.length+1
  const move=(step:number)=>show(current=>(current+step+count)%count)
  return <section className="photoViewer" onKeyDown={event=>{
    if(event.key==='ArrowLeft')move(-1)
    if(event.key==='ArrowRight')move(1)
  }}>
    <div className="photoSlide" onTouchStart={event=>{start.current=event.touches.length===1?event.nativeEvent.touches[0]:null}}
      onTouchEnd={event=>{
        if(!start.current)return
        const end=event.changedTouches[0],delta=end.clientX-start.current.clientX
        if(Math.abs(delta)>Math.max(40,Math.abs(end.clientY-start.current.clientY)))move(delta>0?-1:1)
        start.current=null
      }}>
      <ProfilePhoto who={who} index={index} full/>
    </div>
    <div className="row">
      <button autoFocus aria-label="Previous photo" onClick={()=>move(-1)}><ChevronLeft/></button>
      <div className="grow" aria-live="polite"><b>{person.name} · {index+1} / {count}</b><small>{index===0?'Profile photo':person.photos[index-1]} · Demo</small></div>
      <button aria-label="Next photo" onClick={()=>move(1)}><ChevronRight/></button>
    </div>
  </section>
}
function ProfileDetails({who}:{who:number}){
  const {open}=useGame()
  const person=profiles[who]
  const viewPhoto=(index:number)=>open('Photos',()=> <PhotoViewer who={who} initial={index}/>)
  return <div className="profileDetails">
    <button className="plain profileCover" aria-label={`Open ${person.name}’s profile photo`} onClick={()=>viewPhoto(0)}>
      <ProfilePhoto who={who}/>
      <span className="profileCaption">
        <span className="row"><strong>{person.name}, {person.age}</strong><span className="demoTag">Demo companion</span></span>
        <span className="row"><MapPin size={16}/>{person.location} · {person.miles} mi away</span>
      </span>
      <Expand/>
    </button>
    <dl className="profileFacts">
      <dt><BriefcaseBusiness/>Work</dt><dd>{person.job}</dd>
      <dt><GraduationCap/>School</dt><dd>{person.school}</dd>
    </dl>
    <h3>About me</h3><p>{person.bio}</p>
    <h3>Photos</h3>
    <div className="photoWall">{person.photos.map((caption,index)=><button className="plain" key={caption} aria-label={`Open photo ${index+1} · ${caption}`} onClick={()=>viewPhoto(index+1)}>
      <ProfilePhoto who={who} index={index+1}/>
    </button>)}</div>
  </div>
}
export function Refuge(){
  const {game}=useGame()
  const refuge=game.refuge!
  const camp=refuge.kind===3
  const {people}=refuge
  const matches=game.invitations.filter(entry=>entry.accepted)
  const [current,select]=useState(matches[0]?.who??people[0])
  const ready=invitation(game,current)?.accepted
  return <section className="refuge" aria-label={events[refuge.kind]}>
    <div className="hearth" style={{backgroundImage:`url(${camp?art('land',0):art('story',3)})`}}>
      <div className="ornament">Adventure paused</div>
      <h1>{events[refuge.kind]}</h1>
      {!camp&&<small className="chooseParty" role="status">{matches.length?`${matches.length} matched · Select one to travel with`:'Invite multiple travelers · Choose one companion'}</small>}
      <div className="embers">{Array.from({length:12},(_,index)=><i key={index} style={{left:`${10+index*3}%`,animationDelay:`-${index*.33}s`}}/>)}</div>
      <div className="lineup">
        {people.length===1&&<div className="figure"><img src={art('hero',game.avatar)} alt=""/><span>You</span></div>}
        {people.map(who=>{
          const entry=invitation(game,who)
          const label=entry?.accepted?'Matched':entry?'Pending':game.status[who]==='Invitation declined'?'Declined':''
          return <button key={who} className="plain figure" aria-label={profiles[who].name} aria-pressed={current===who} onClick={()=>select(who)}>
            <img src={art('hero',profiles[who].avatar)} alt=""/><span>{profiles[who].name}</span>
            {label&&<b className={entry?.accepted?'matched':''}>{label}</b>}
          </button>
        })}
      </div>
    </div>
    <div className="travelers stack">
      <Traveler who={current}/>
    </div>
    <footer>{!!game.invitations.length&&<small>{camp&&!ready?'Leave now and the invitation stays open.':`Leaving ends ${ready?'other ':''}invitations.`}</small>}
      <div className="row">
        <button className={`grow ${game.invitations.length?'':'primary'}`} onClick={()=>leaveRefuge(game)}>Leave {events[refuge.kind]}</button>
        {ready&&<button className="primary grow" onClick={()=>leaveRefuge(game,current)}>Set out with {profiles[current].name}</button>}
      </div>
    </footer>
  </section>
}
export function Traveler({who,profile=false}:{who:number,profile?:boolean}){
  const {game,open,close}=useGame()
  const person=profiles[who],entry=invitation(game,who),accepted=entry?.accepted
  const active=game.party?.who===who,pending=entry&&!accepted
  const viewProfile=()=>open('Profile',()=> <Traveler who={who} profile/>)
  const actions=<>
    {game.status[who]&&<b role="status" className={accepted?'green':pending?'waiting gold':''}>{game.status[who]}</b>}
    <div className="row">
      {!profile&&<button className={accepted?'grow':''} onClick={viewProfile}>View Profile</button>}
      {profile&&accepted&&game.refuge&&<button className="grow" onClick={()=>close()}>Back to {events[game.refuge.kind]}</button>}
      {!accepted&&<button className="primary grow" disabled={!canInvite(game,who)} onClick={()=>{invite(game,who);if(profile&&game.refuge)close()}}>{active?'Together':pending?'Pending':'Invite to Journey'}</button>}
      {pending&&<button onClick={()=>withdraw(game,who)}>Withdraw invite</button>}
    </div>
    {game.party&&!active&&<small>Finish your current journey first.</small>}
  </>
  if(profile)return <section className="travelerProfile">
    <ProfileDetails who={who}/>
    <div className="profileActions stack">{actions}</div>
  </section>
  return <section className="card stack warm">
    {game.refuge?<div className="row travelerPreview">
      <button className="plain previewPhoto" onClick={viewProfile} aria-label={`View ${person.name}’s profile`}><ProfilePhoto who={who}/><Expand size={16}/></button>
      <div className="grow">
        <div className="row"><h3>{person.name}, {person.age}</h3><span className="demoTag">Demo</span></div>
        <small className="row"><MapPin size={14}/>{person.location} · {person.miles} mi away</small>
        <p>{person.bio}</p>
      </div>
    </div>:<div className="row"><Face who={who}/><div className="grow"><h3>{person.name}, {person.age}</h3><small>Demo companion</small></div></div>}
    {actions}
  </section>
}
function GiftBenefit({target}:{target?:number}){
  const {game}=useGame()
  const gain=target===undefined?giftBond.perGift:giftGain(game,target)
  const reason=target===undefined?'while traveling':game.party?.who!==target?'not traveling together':gain?'':bond(game).full?'Bond full':'gift limit reached'
  return <span className="giftBenefit"><Heart size={14} fill="currentColor"/>+{gain} Bond{reason&&` · ${reason}`}</span>
}
export function Gifts({who}:{who?:number}){
  const {game,confirm,close}=useGame()
  const [section,pick]=useState(0)
  const target=who??game.party?.who
  const deliver=(asset:Item|number)=>{
    if(target===undefined)return
    const item=typeof asset!=='number'
    const label=item?`${rarities[asset.rarity]} ${asset.name}${asset.setId!==undefined?' (set item)':''}. This removes the equipment permanently`:gifts[asset].name+' × 1 from inventory'
    confirm(<>Send {profiles[target].name} a {label}? Gifts never guarantee a reply.<GiftBenefit target={target}/></>,()=>{
      if(gift(game,target,asset)){if(who!==undefined)close()}
      else notice(game,'Unavailable · No gift sent')
    },'Send gift')
  }
  return <>{who!==undefined&&<small>Demo purchase · USD · No real charge</small>}
    {target!==undefined&&<><h3>For {profiles[target].name} · Demo</h3><Options labels={['Gifts','Equipment']} active={section} select={pick}/></>}
    {!section?gifts.map((product,index)=>{
      const price=`$${product.usd.toFixed(2)}`
      const buy=()=>confirm(<>Demo purchase · {product.name} × 1 for {price} USD. No real charge. Send from your inventory to earn Bond.<GiftBenefit target={target}/></>,()=>{
        game.gifts[index]++
        notice(game,`${product.name} added · Owned ${game.gifts[index]}`,'gold')
      },'Simulate')
      return <section className="card giftProduct" key={index}>
        <div className="row"><Icon id={product.icon} size={52}/><div className="grow"><h3>{product.name}</h3><GiftBenefit target={target}/></div><small>Owned {game.gifts[index]}</small></div>
        <div className="row"><button className="grow primary" onClick={buy}>Buy · {price}</button>
          {target!==undefined&&<button className="grow" disabled={!game.gifts[index]} onClick={()=>deliver(index)}>Send</button>}</div>
      </section>
    }):<><small>Unequip and unlock gear first. Sent items become keepsakes.<GiftBenefit target={target}/></small>
      {game.bag.map(item=><button className="row" key={item.id} disabled={!movable(game,item)} onClick={()=>deliver(item)}><Icon id={item.baseId}/><div className="grow" style={{color:colors[item.rarity]}}>{item.name} · Lv. {item.itemLevel}</div>{movable(game,item)?'Send':item.locked?'Locked':'Equipped'}</button>)}</>}
    <small>Gifts add up to {giftBond.limit} Bond per journey. No cash value.</small></>
}
function BondBenefits({who}:{who:number}){
  const {game,go}=useGame()
  if(game.party?.who!==who)return <button onClick={()=>go(1)}>View journey summary</button>
  const {level,points,progress,full}=bond(game)
  const bonus=game.party.bondBonus
  return <>
    <div className="row"><h3 className="grow">{profiles[who].name} · Demo</h3><b className="pink">{points} Bond</b></div>
    <div className="bondLevels">{bondRates.map(([xp,gold],index)=><div className="row" key={index} aria-current={level===index+1?'step':undefined}>
      <b>Lv. {index+1}</b><span className="grow">{index*bondStep} pts</span><span>EXP +{xp}%</span><span>Gold +{gold}%</span>
    </div>)}</div>
    <b className="gold">{full?'Max Bond':`${bondStep-progress} more Bond to Lv. ${level+1}`}</b>
    <div className="card"><small>Extra rewards already credited this journey</small>{describe(bonus??{xp:0,gold:0})}</div>
    <small>Each message you send adds {tuning.chatBond} Bond. Gifts add up to {giftBond.limit} per journey. Battle bonuses end when you part ways.</small>
    {!game.friends.includes(who)&&<small>Reach Lv. {bondRates.length} to send a friend request at journey’s end.</small>}
  </>
}
export function Chat({who,compact=false,reading=true}:{who:number,compact?:boolean,reading?:boolean}){
  const {game,open,go,confirm,save}=useGame()
  const [text,type]=useState('')
  const [expanded,expand]=useState(false)
  const box=useRef<HTMLDivElement>(null)
  const person=profiles[who],chat=game.chats[who],active=game.party?.who===who
  const {level,progress,full}=bond(game)
  const bonus=game.party?.bondBonus
  useEffect(()=>{
    const messages=box.current
    if(!reading||!messages?.getClientRects().length)return
    const latest=()=>{messages.scrollTop=messages.scrollHeight}
    latest()
    const resize=new ResizeObserver(latest)
    resize.observe(messages)
    if(game.unread[who]){game.unread[who]=0;save()}
    return ()=>resize.disconnect()
  },[reading,chat.length,who])
  const sample=()=>phrase([392,494,587,494,392,330],.32)
  if(!canChat(game,who))return <button onClick={()=>go(1)}>View journey summary</button>
  return <section className={`chat ${compact?'compact':''} ${expanded?'expanded':''} ${game.worn[2]?'twilight':''}`}>
    <div className="row"><button className="plain row grow" onClick={()=>open('Profile',()=> <Traveler who={who} profile/>)}><Face who={who}/><div className="grow"><b>{person.name}, {person.age}</b><small>Demo companion</small></div></button>
      {active?<><b className="pink">{time(left(game))}</b><button onClick={()=>confirm(`End your journey with ${person.name}?`,()=>{settle(game);go(1)},'Leave')}>Leave</button></>:<button onClick={()=>open('Profile',()=> <Traveler who={who} profile/>)}>Invite</button>}
      {compact&&<button type="button" className="plain gold" aria-expanded={expanded} aria-label={expanded?'Collapse chat':'Expand chat'} onClick={()=>expand(!expanded)}>{expanded?<ChevronDown/>:<ChevronUp/>}</button>}</div>
    {active&&<button className="plain bond" aria-label="Bond benefits" aria-haspopup="dialog" onClick={()=>open('Bond benefits',()=> <BondBenefits who={who}/>)}>
      <span className="bondLine"><Heart fill="currentColor"/><b>Bond Lv. {level}</b><span>{full?'MAX':`${progress}/${bondStep}`}</span>
        <strong className={level>1?'gold':''}>{level===1?'Next · ':''}{bondPerks(Math.max(2,level))}</strong><ChevronRight/></span>
      <Meter kind="pink" value={progress} max={bondStep}/>
    </button>}
    {active&&expanded&&<small className="bondHint">{bonus?`Bond earned you ${describe(bonus)} this journey`:full?'Max Bond reached':`Send a message (+${tuning.chatBond}) or a gift to grow your Bond.`}</small>}
    <div className="messages" ref={box}>{chat.map((message,index)=><div key={index} className={message.mine?'mine':''}>{message.voice?<button className="plain" onClick={sample}><Play size={16}/>Demo voice · 1s</button>:message.text}<small>{dateTime(message.time)} {message.mine?'· Delivered':'· Demo'}</small></div>)}</div>
    <small>{game.wallet.gold} G · {game.free[who]?`${game.free[who]} free · then `:''}{tuning.text} G text · {tuning.voice} G voice</small>
    <form className="row" onSubmit={event=>{event.preventDefault();if(send(game,who,text))type('')}}>
      <input placeholder="Message…" aria-label="Message" maxLength={300} value={text} onFocus={()=>{if(compact)expand(true)}} onChange={event=>type(event.target.value)}/>
      <button type="button" aria-label="Voice message" onClick={()=>open('Demo voice message',()=> <><p>Simulated audio clip · No microphone or call</p><button onClick={sample}>Play sample</button><button className="primary" onClick={()=>{if(send(game,who,'Demo voice message',true))go(1)}}>Send · {chatPrice(game,who,true)} G</button></>)}><Mic/></button>
      <button type="button" aria-label="Gift" onClick={()=>open('Send a gift',()=> <Gifts who={who}/>)}><Gift/></button><button aria-label="Send" className="primary" disabled={!text.trim()}><Send/></button>
    </form>
  </section>
}
export function Settlement(){
  const {game}=useGame(),report=game.settlement!
  return <><div className="banner" style={{backgroundImage:`url(${art('land',0)})`}}/><h3>{profiles[report.who].name} · Demo companion</h3><div>{report.miles.toFixed(1)} mi · {time(report.seconds)} · Bond Lv. {report.level}{report.points!==undefined&&` · ${report.points} pts`}</div>
    {report.bondBonus&&<div className="pink"><small>Bond bonus already earned in battle</small>{describe(report.bondBonus)}</div>}
    <section className="card gold"><small>System rewards credited</small>{describe(report.reward)}</section>
    {report.request?<p>{report.request==='Accept'?'Friend request accepted':report.request==='Decline'?'Friend request declined':'Friend request pending'}</p>:report.level<bondRates.length?<p>Reach Bond Lv. {bondRates.length} to request friendship.</p>:!game.friends.includes(report.who)&&<button className="primary" onClick={()=>request(game)}>Send Friend Request</button>}
    {report.request==='Pending'&&<><small>Test data · Simulate their response</small><div className="twos"><button onClick={()=>request(game,'Accept')}>Accept</button><button onClick={()=>request(game,'Decline')}>Decline</button></div></>}
    <button onClick={()=>game.settlement=undefined}>Continue Adventure</button></>
}
export function Friends(){
  const {game,open}=useGame()
  const entry=(who:number,current=false)=>{
    const last=game.chats[who].at(-1),person=profiles[who]
    return <button className="card row" key={who} onClick={()=>open('Messages',()=> <Chat who={who}/>)}><Face who={who}/><div className="grow"><b>{person.name}, {person.age} · Demo</b><small className="ellipsis">{current?'Traveling together':last?.text}</small></div>{current?time(left(game)):last&&dateTime(last.time)}{!!game.unread[who]&&<b className="pink">{game.unread[who]}</b>}<ChevronRight/></button>
  }
  return <section className="page stack"><h1>Friends</h1><h3>Current companion</h3>{game.party?entry(game.party.who,true):game.invitations.length?<Traveler who={game.invitations[0].who}/>:<div className="banner" style={{backgroundImage:`url(${art('story',3)})`}}><div>Meet fellow travelers along the way.</div></div>}
    <h3>My Friends · {game.friends.length}</h3>{game.friends.map(who=>entry(who))}{!game.friends.length&&<p>Reach Bond Lv. {bondRates.length} and exchange a friend request after a journey.</p>}
    <small>All profiles and conversations use Demo data.</small></section>
}
