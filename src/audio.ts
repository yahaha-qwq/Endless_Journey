import type {Game} from './engine/model.ts'

let audio:AudioContext|undefined
let output:GainNode|undefined
const activeVoices=new Set<object>()
export function duck(source:object,on:boolean){
  if(on)activeVoices.add(source)
  else activeVoices.delete(source)
  if(output&&audio)output.gain.setTargetAtTime(activeVoices.size?.12:1,audio.currentTime,.04)
}
export function enable(){
  if(!window.AudioContext)return
  if(!audio){
    audio=new AudioContext()
    output=audio.createGain()
    output.gain.value=activeVoices.size?.12:1
    output.connect(audio.destination)
  }
  if(audio.state==='suspended')void audio.resume()
}
export function phrase(notes:number[],duration=.13,volume=.035){
  if(!audio||audio.state!=='running')return
  const context=audio
  notes.forEach((frequency,index)=>{
    const oscillator=context.createOscillator(),gain=context.createGain()
    const start=context.currentTime+index*duration*.65
    oscillator.type='triangle'
    oscillator.frequency.value=frequency
    gain.gain.setValueAtTime(.0001,start)
    gain.gain.linearRampToValueAtTime(volume,start+duration*.13)
    gain.gain.exponentialRampToValueAtTime(.0001,start+duration)
    oscillator.connect(gain).connect(output!)
    oscillator.start(start)
    oscillator.stop(start+duration)
  })
}
let lastHit=0,lastHurt=0,lastGold=0,lastNotice:Game['notice'],bar=-1
export function sound(game:Game){
  if(game.settings.music&&bar!==Math.floor(game.clock/6)){
    bar=Math.floor(game.clock/6)
    phrase(bar%2?[110,165,220,261]:[98,147,196,220],2.2,.017)
  }
  if(game.settings.sound&&game.hit&&lastHit!==game.hit.id)phrase([145,68],.08)
  if(game.settings.sound&&game.hurt&&lastHurt!==game.hurt.at&&game.now-game.hurt.at<500){
    if(game.hurt.damage)phrase([180,95,46],.12,.07)
    else phrase([392,660],.085,.018)
  }
  if(game.settings.sound&&game.wallet.gold>lastGold&&lastGold)phrase([880,1318],.12,.02)
  if(game.notice&&lastNotice!==game.notice&&game.notice.until>game.now){
    const tone=game.notice.tone
    if(tone==='message'&&game.settings.messages)phrase([587,784])
    if(game.settings.sound){
      if(tone==='level')phrase([330,440,554,660],.3)
      if(tone==='danger')phrase([110,82,65],.45,.08)
      if(tone==='loot')phrase([660,988,1318,1568],.36)
    }
  }
  lastNotice=game.notice
  lastHit=game.hit?.id||0
  lastHurt=game.hurt?.at||0
  lastGold=game.wallet.gold
}
