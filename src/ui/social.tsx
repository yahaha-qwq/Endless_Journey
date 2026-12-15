import {useEffect,useRef,useState} from 'react'
import {BriefcaseBusiness,ChevronLeft,Expand,Gift,GraduationCap,Heart,MapPin,Mic,MicOff,Phone,PhoneOff,Send,ChevronDown,ChevronRight,ChevronUp,RefreshCw,Volume2,VolumeX} from 'lucide-react'
import {bondRates,bondStep,conversation,events,giftBond,gifts,profiles,rarities,colors,tavernRules,tuning} from '../config.ts'
import {release} from '../engine/adventure.ts'
import {movable} from '../engine/growth.ts'
import {describe,notice,type Item} from '../engine/model.ts'
import {bond,bondPerks,canChat,canInvite,canVisit,gift,giftGain,invitation,invite,leaveRefuge,left,refreshTavern,request,send,settle,tavernBalance,visit,withdraw} from '../engine/social.ts'
import {art,dateTime,Icon,Meter,Options,time,useGame,type DemoCall} from './common.tsx'
import {Recorder,VoicePlayer} from './voice.tsx'

function ProfilePhoto({who,index=0,full=false}:{who:number,index?:number,full?:boolean}){
  const person=profiles[who]
  const crop=!full&&index===0?{objectPosition:person.focus,transformOrigin:person.focus,transform:`scale(${person.zoom})`}:undefined
  return <img className="profilePhoto" src={`./profiles/${person.album}-${index}.jpg`} style={crop} draggable={false}
    alt={index===0?`${person.name}’s profile photo`:person.photos[index-1]}/>
}
export function Face({who}:{who:number}){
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
  const {game,confirm}=useGame()
  const refuge=game.refuge!
  const {free,limit,extra}=tavernBalance(game)
  const {pack,usd}=tavernRules
  const refresh=()=>{
    const run=()=>refreshTavern(game,refuge.id)
    if(game.invitations.length)confirm('Refresh the tavern? This ends all invitations and matches in this room.',run,'Refresh')
    else run()
  }
  const buy=()=>confirm(`Demo purchase · ${pack} extra refreshes for $${usd.toFixed(2)} USD. No real charge. Extras carry over and are used after daily refreshes.`,()=>{game.journey.paid+=pack},'Simulate')
  const {people}=refuge
  const matches=game.invitations.filter(entry=>entry.accepted)
  const [current,select]=useState(matches[0]?.who??people[0])
  const ready=invitation(game,current)?.accepted
  return <section className="refuge" aria-label={events[refuge.kind]}>
    <div className="hearth" style={{backgroundImage:`url(${art('story',3)})`}}>
      <div className="ornament">Adventure paused</div>
      <h1>{events[refuge.kind]}</h1>
      <small className="chooseParty" role="status">{matches.length?`${matches.length} matched · Select one to travel with`:'Invite multiple travelers · Choose one companion'}</small>
      <div className="embers">{Array.from({length:12},(_,index)=><i key={index} style={{left:`${10+index*3}%`,animationDelay:`-${index*.33}s`}}/>)}</div>
      <div className="lineup">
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
      <div className="row tavernRefresh">
        <button className="grow" disabled={!free&&!extra} onClick={refresh}><RefreshCw size={16}/>Refresh <span>{free}/{limit} daily · {extra} extra</span></button>
        <button className="gold" onClick={buy}>+{pack} · ${usd.toFixed(2)}</button>
      </div>
      <Traveler who={current}/>
    </div>
    <footer><small>{game.invitations.length?`Leaving ends ${ready?'other ':''}invitations.`:'Daily refreshes reset at midnight · Demo purchases'}</small>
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
    <div className="bondLevels">{bondRates.map(([xp,gold,loot],index)=><div className="row" key={index} aria-current={level===index+1?'step':undefined}>
      <b>Lv. {index+1}</b><span className="grow">{index*bondStep} pts</span><span>EXP +{xp}%</span><span>Gold +{gold}%</span><span>Loot +{loot}%</span>
    </div>)}</div>
    <b className="gold">{full?'Max Bond':`${bondStep-progress} more Bond to Lv. ${level+1}`}</b>
    <div className="card"><small>Extra rewards already credited this journey</small>{describe(bonus??{xp:0,gold:0})} · +{game.party.extraDrops??0} gear</div>
    <small>Loot multiplies battle drop chances. At max Bond, a 20% chance becomes 22%.</small>
    <small>Each message you send adds {tuning.chatBond} Bond. Gifts add up to {giftBond.limit} per journey. Battle bonuses end when you part ways.</small>
    {!game.friends.includes(who)&&<small>Reach Lv. {bondRates.length} to send a friend request at journey’s end.</small>}
  </>
}
export function CallScreen({call}:{call:DemoCall}){
  const {game,setCall}=useGame()
  const {who,muted,speaker,mini}=call
  const person=profiles[who]
  const elapsed=Math.floor((game.now-call.connectAt)/1000)
  const ringing=elapsed<0
  const status=ringing?'Calling…':time(elapsed)
  const end=<button className="plain endCall" aria-label={ringing?'Cancel call':'Hang up'} onClick={()=>setCall()}><PhoneOff/>{!mini&&(ringing?'Cancel':'End')}</button>
  if(mini)return <div className="callDock">
    <button className="plain grow" aria-label="Restore call" aria-describedby="callPartner callTimer" onClick={()=>{release(game);setCall({...call,mini:false})}}>
      <Face who={who}/>
      <span id="callPartner" className="dockIdentity"><b className="ellipsis">{person.name}</b><small>{muted?'Demo · Muted':'Demo call'}</small></span>
      <span id="callTimer" className="dockTimer" data-muted={muted}>{muted?<MicOff/>:<Phone/>}{status}</span>
      <Expand/>
    </button>{end}
  </div>
  return <section className="callScreen" role="dialog" aria-modal="true" aria-label="Demo voice call" style={{backgroundImage:`linear-gradient(#110e0bba,#0d100feb 75%),url(${art('land',0)})`}}>
    <button autoFocus className="plain foldCall" aria-label="Minimize call" onClick={()=>setCall({...call,mini:true})}><ChevronDown/></button>
    <div className="callIdentity">
      <div className="callPortrait"><ProfilePhoto who={who}/></div>
      <div><small className="ornament">Demo voice call</small><h1>{person.name}</h1>
        <div className="callStatus">{ringing?status:`Connected · ${status}`}</div></div>
    </div>
    <div className="wave" aria-hidden="true" data-quiet={muted||ringing}>{Array.from({length:21},(_,index)=><i key={index} style={{animationDelay:`-${index*.13}s`,height:4+(index*7%23)}}/>)}</div>
    <small>Simulated call · No microphone or charges</small>
    <div className="callButtons">
      <button disabled={ringing} aria-label="Mute" aria-pressed={muted} onClick={()=>setCall({...call,muted:!muted})}>{muted?<MicOff/>:<Mic/>}{muted?'Muted':'Mute'}</button>
      {end}
      <button disabled={ringing} aria-label="Speaker" aria-pressed={speaker} onClick={()=>setCall({...call,speaker:!speaker})}>{speaker?<Volume2/>:<VolumeX/>}Speaker</button>
    </div>
  </section>
}
export function ChatPreview({who,open}:{who:number,open:()=>void}){
  const {game}=useGame()
  const last=game.chats[who].at(-1)
  const summary=last?.voice||last?.clip?'Voice message':last?.text
  return <button className="plain chatPreview" aria-label="Open companion chat" onClick={open}>
    <Face who={who}/><span className="grow"><b>{profiles[who].name} <small>· Demo</small></b>
      <span className="ellipsis">{summary||'Scroll down to chat'}</span></span>
    {!!game.unread[who]&&<strong>{game.unread[who]}</strong>}
    <span className="pink">{time(left(game))}</span><ChevronDown/>
  </button>
}
export function Chat({who,backToBattle,reading=true}:{who:number,backToBattle?:()=>void,reading?:boolean}){
  const {game,open,go,confirm,save,call,setCall}=useGame()
  const [text,type]=useState('')
  const [recording,record]=useState(false)
  const typing=game.journey.queue.some(entry=>entry.who===who)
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
  },[reading,chat.length,who,typing,recording])
  useEffect(()=>{record(false)},[reading,who,active,!!call])
  if(!canChat(game,who))return <button onClick={()=>go(1)}>View journey summary</button>
  return <section className={`chat ${backToBattle?'trailChat':''} ${game.worn[2]?'twilight':''}`}>
    {backToBattle&&<button className="plain backToBattle" onClick={backToBattle}><ChevronUp/>Back to battle</button>}
    <div className="row chatHeader"><button className="plain row grow" onClick={()=>open('Profile',()=> <Traveler who={who} profile/>)}><Face who={who}/><div className="grow"><b>{person.name}, {person.age}</b><small>Demo companion</small></div></button>
      {active?<><b className="pink">{time(left(game))}</b><button onClick={()=>confirm(`End your journey with ${person.name}?`,()=>{settle(game);go(1)},'Leave')}>Leave</button></>:<button onClick={()=>open('Profile',()=> <Traveler who={who} profile/>)}>Invite</button>}
    </div>
    {active&&<button className="plain bond" aria-label="Bond benefits" aria-haspopup="dialog" onClick={()=>open('Bond benefits',()=> <BondBenefits who={who}/>)}>
      <span className="bondLine"><Heart fill="currentColor"/><b>Bond Lv. {level}</b><span>{full?'MAX':`${progress}/${bondStep}`}</span>
        <strong className={level>1?'gold':''}>{level===1?'Next · ':''}{bondPerks(Math.max(2,level))}</strong><ChevronRight/></span>
      <Meter kind="pink" value={progress} max={bondStep}/>
    </button>}
    {active&&backToBattle&&<small className="bondHint">{bonus?`Bond earned you ${describe(bonus)} this journey`:full?'Max Bond reached':`Send a message (+${tuning.chatBond}) or a gift to grow your Bond.`}</small>}
    <div className="messages" ref={box}>{chat.map((message,index)=><div key={message.clip?.id??index} className={message.mine?'mine':''}>{message.clip?<VoicePlayer {...message.clip}/>:message.voice?'Legacy Demo voice · Unavailable':message.text}<small>{dateTime(message.time)} {message.mine?'· Delivered':'· Demo'}</small></div>)}{typing&&<div className="typing" role="status">{person.name} · Typing…</div>}</div>
    <small className="chatCost">{game.wallet.gold} G · {game.free[who]?`${game.free[who]} free · then `:''}{tuning.text} G text · {tuning.voice} G voice</small>
    {recording&&reading?<Recorder who={who} close={()=>record(false)}/>:<form className="row" onSubmit={event=>{event.preventDefault();if(send(game,who,text))type('')}}>
      <div className="grow messageField">
        <input placeholder="Message…" aria-label="Message" maxLength={300} value={text} onChange={event=>type(event.target.value)}/>
        <button type="button" className="plain micTrigger" aria-label="Voice message" disabled={!!call} onClick={()=>record(true)}><Mic/></button>
      </div>
      <button type="button" disabled={!!call} aria-label="Demo voice call" onClick={()=>{
        release(game)
        setCall({who,connectAt:game.now+conversation.ringSeconds*1000,trip:active?game.party?.start:undefined,mini:false,muted:false,speaker:false})
      }}><Phone/></button>
      <button type="button" aria-label="Gift" onClick={()=>open('Send a gift',()=> <Gifts who={who}/>)}><Gift/></button><button aria-label="Send" className="primary" disabled={!text.trim()}><Send/></button>
    </form>}
  </section>
}
export function Settlement(){
  const {game}=useGame(),report=game.settlement!
  return <><div className="banner" style={{backgroundImage:`url(${art('land',0)})`}}/><h3>{profiles[report.who].name} · Demo companion</h3><div>{report.miles.toFixed(1)} mi · {time(report.seconds)} · Bond Lv. {report.level}{report.points!==undefined&&` · ${report.points} pts`}</div>
    <div className="pink"><small>Bond bonus already earned in battle · {bondPerks(report.level)}</small>{describe(report.bondBonus??{xp:0,gold:0})} · +{report.extraDrops??0} gear</div>
    <section className="card gold"><small>System rewards credited</small>{describe(report.reward)}</section>
    {report.request?<p>{report.request==='Accept'?'Friend request accepted':report.request==='Decline'?'Friend request declined':'Friend request pending'}</p>:report.level<bondRates.length?<p>Reach Bond Lv. {bondRates.length} to request friendship.</p>:!game.friends.includes(report.who)&&<button className="primary" onClick={()=>request(game)}>Send Friend Request</button>}
    {report.request==='Pending'&&<><small>Test data · Simulate their response</small><div className="twos"><button onClick={()=>request(game,'Accept')}>Accept</button><button onClick={()=>request(game,'Decline')}>Decline</button></div></>}
    <button onClick={()=>game.settlement=undefined}>Continue Adventure</button></>
}
export function Friends(){
  const {game,open,go}=useGame()
  const {free,limit,extra}=tavernBalance(game)
  const available=canVisit(game)
  const entry=(who:number,current=false)=>{
    const last=game.chats[who].at(-1),person=profiles[who]
    return <button className="card row" key={who} onClick={()=>open('Messages',()=> <Chat who={who}/>)}><Face who={who}/><div className="grow"><b>{person.name}, {person.age} · Demo</b><small className="ellipsis">{current?'Traveling together':last?.text}</small></div>{current?time(left(game)):last&&dateTime(last.time)}{!!game.unread[who]&&<b className="pink">{game.unread[who]}</b>}<ChevronRight/></button>
  }
  return <section className="page stack"><h1>Friends</h1>
    <button className="banner tavernDoor" aria-label="Visit Tavern" disabled={!available} style={{backgroundImage:`url(${art('story',3)})`}} onClick={()=>{if(visit(game))go(1)}}>
      <div><h2>Tavern <ChevronRight size={18}/></h2><span>{available?'Invite a companion · Demo':game.party?'Finish your current journey first':game.invitations.length?'Resolve your invitation first':'Finish the challenge first'}</span><small>Refreshes · {free}/{limit} daily · {extra} extra</small></div>
    </button>
    <h3>Current companion</h3>{game.party?entry(game.party.who,true):game.invitations.length?<Traveler who={game.invitations[0].who}/>:<p>Travel solo or visit the tavern to find company. Grow your Bond through messages and gifts to earn more EXP, Gold and loot.</p>}
    <h3>My Friends · {game.friends.length}</h3>{game.friends.map(who=>entry(who))}{!game.friends.length&&<p>Reach Bond Lv. {bondRates.length} and exchange a friend request after a journey.</p>}
    <small>All profiles and conversations use Demo data.</small></section>
}
