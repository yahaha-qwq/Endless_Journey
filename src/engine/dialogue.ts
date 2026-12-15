import {conversation,profiles} from '../config.ts'
import {choose,type Game} from './model.ts'

const voices=[
  ['Race you to the next bend?','A short trail run and a very long coffee. You?','I found a new running trail near Seattle. Do you run?','I’m all ears. What happened next?'],
  ['Glad you saved me a place.','I hunt for old books and listen to jazz. What’s on your shelf?','If this trip were a novel, what would we call it?','I’d read another chapter of that story.'],
  ['That light is perfect. Ready?','Photography. I get up before sunrise just to chase the light.','I wish I had my camera here. What would you photograph?','I can almost picture it. Tell me more?'],
  ['Let’s take the scenic route.','Give me a sketchbook and a quiet mountain. How about you?','I’d paint those trees in ink and gold. What color would you choose?','That’s a lovely detail. What else?'],
  ['Did you hear that? Just the wind… probably.','Ghost stories. I’m always looking for my next podcast mystery.','Would you spend a night in that ruined tower?','Now I need to know how that ends.'],
  ['I’ll take the night watch.','I study the ocean. Off duty I like yoga by the water.','The sky is clearing. Ever seen the stars from a boat?','You’ve got me curious. Go on.'],
  ['I’ve got a song for this road.','I teach guitar and write songs on the road. What do you listen to?','The footsteps are keeping time. What song should we play?','That sounds like the start of a song.'],
  ['I brought tea for the road.','I make pottery. A quiet morning walk helps me think.','I’m planning a new tea set. Would you pick moss green or blue?','I’m glad you told me. How did that feel?'],
]
const lines={
  win:['That last hit! I thought we were done for.','We made it! What did you get?','Best part of the road so far. Ready for the next stretch?'],
  lose:['That was close. Try a different skill?','We can get stronger and try again.','How about checking our gear before another run?'],
  loot:['That golden glint! What did you find?','Now that’s a rare sight. Are you keeping it?','Lucky find! Try it on?'],
  voice:['Thanks for the voice note. I can only reply in text here.','A voice note! Want to send me a few words too?','I can’t make out voice notes in this demo. Tell me in text?'],
  end:['Our five minutes flew by. Thanks for the company!','The next turn is mine. I’m glad we met.'],
  gift:['Thank you for thinking of me!','What a sweet surprise. Thank you.'],
}
export type Topic=keyof typeof lines|'trail'
function fresh(game:Game,who:number,options:string[]){
  const recent=game.chats[who].slice(-12).filter(message=>!message.mine).map(message=>message.text).slice(-3)
  const unused=options.filter(option=>!recent.includes(option))
  const alternatives=options.filter(option=>option!==recent.at(-1))
  return choose(unused.length?unused:alternatives.length?alternatives:options)
}
export function greeting(game:Game,who:number){
  return fresh(game,who,[voices[who][0],`Hey ${game.name}! Ready to head out?`])
}
function answer(game:Game,who:number,text:string){
  const person=profiles[who],voice=voices[who]
  const pick=(...options:string[])=>fresh(game,who,options)
  if(/hobb|interest|what do you (like|do)|weekend|free time|喜欢|爱好/i.test(text))return pick(voice[1],person.bio)
  if(/where|city|live in|哪[里儿]|住哪/i.test(text))return pick(`I’m based in ${person.location}. How about you?`,`Home is ${person.location}. Have you been?`)
  if(/job|work|career|职业|工作/i.test(text))return pick(`I work as a ${person.job.toLowerCase()}. What about you?`,`${person.job} by day, traveler by night.`)
  if(/how are|how's|how is|还好|怎么样/i.test(text))return pick('Doing well! How’s your day going?',voice[0])
  if(/boss|首领|打不过/i.test(text))return fresh(game,who,game.failed?lines.lose:['I’ll cheer you on. Did you upgrade your skills?','Are you ready for the next boss?'])
  if(/thank|谢谢/i.test(text))return pick('Anytime!','Glad to be here.','Of course!')
  if(/\b(hi|hey|hello)\b|你好|嗨/i.test(text))return pick(`Hi ${game.name}! How’s the road treating you?`,voice[0],voice[2])
  if(/\?|？/.test(text))return pick('I’m not quite sure. What do you think?',voice[3],'Tell me a bit more about that?')
  return pick(voice[3],voice[2],game.party?.who===who&&game.party.talk>=100?'You’re easy to talk to. What’s on your mind?':'What brought you out here today?')
}
export function queueReply(game:Game,who:number,topic?:Topic){
  const journey=game.journey
  if(!journey.replies)return
  const previous=journey.queue.find(entry=>entry.who===who)
  const recent=game.chats[who].slice(-4).reverse()
  const boundary=recent.findIndex(message=>!message.mine)
  const prompt=recent.slice(0,previous&&boundary!==0?(boundary<0?recent.length:boundary):1)
  const text=prompt.filter(message=>!message.voice&&!message.gift).map(message=>message.text).join(' ')
  const response=topic==='trail'?fresh(game,who,[voices[who][2],'Do you usually travel alone?']):topic?fresh(game,who,lines[topic]):answer(game,who,text)
  const due=game.now+1000*(conversation.delayMin+Math.random()*(conversation.delayMax-conversation.delayMin))
  journey.queue=journey.queue.filter(entry=>entry.who!==who)
  journey.queue.push({who,due,answer:response})
}
export function startTopic(game:Game,topic:Topic){
  const party=game.party
  if(!party||!game.journey.replies||(party.topics??0)>=conversation.maxTopics||game.journey.queue.some(entry=>entry.who===party.who))return
  if(game.now-(party.lastTopic??party.start)<conversation.interval*1000||party.end-game.now<6000)return
  party.lastTopic=game.now
  party.topics=(party.topics??0)+1
  queueReply(game,party.who,topic)
}
