export const classes = [
  {name:'Barbarian', motto:'Unleash brute strength.', core:'Cleave', weapon:'Greataxe', delay:1.24, power:1.28, tint:'#ff7742', moves:['Whirlwind','Quake','Iron Rush','Rend','War Cry','Hide','Frenzy','Blood Oath']},
  {name:'Paladin', motto:'Stand against the darkness.', core:'Holy Strike', weapon:'Warhammer', delay:1.1, power:1.12, tint:'#ffdb72', moves:['Sunfall','Judgment','Sacred Fire','Radiance','Oath','Sanctum','Glory','Conviction']},
  {name:'Mage', motto:'Command arcane forces.', core:'Arcane Bolt', weapon:'Star Staff', delay:1, power:1, tint:'#a990ff', moves:['Tempest','Ice Lance','Wildfire','Void Rift','Clear Mind','Runic Veil','Frost Armor','Starlight']},
  {name:'Ranger', motto:'Strike from a distance.', core:'Quick Shot', weapon:'Longbow', delay:0.74, power:0.76, tint:'#b6d479', moves:['Volley','Pinpoint','Windshot','Barrage','Keen Eye','Wild Step','Ambush','Precision']},
  {name:'Necromancer', motto:'Wield the power of souls.', core:'Bone Spear', weapon:'Bone Staff', delay:1.14, power:1.18, tint:'#74ffca', moves:['Soul Storm','Grave Chill','Decay','Bone Fang','Pale Pact','Dark Shroud','Hunger','Death Mark']},
]

export const heroNames = ['Rowan','Kael','Eira','Alden','Raven','Elowen','Thane','Soren','Briar','Ember','Vesper','Orin','Arden','Bryn','Liora','Wren','Kestrel','Cassian','Maev','Finn','Dorian','Mira','Hollis','Lark','Nyx','Galen','Beck','Aster','Faye','Ash','Freya','Ellis','Reed','Leif','Wynn','Silas','Noor','Rory','Elian','Skye','Vale','Quinn','Maren','Calla','Oren','Iris','Juno','Rhys']
export const classNotes = [
  'A frontline fighter. Slow, heavy cleaves hit hard. Weave in Whirlwind between swings.',
  'A knight of the last fire. Follow steady hammer strikes with a burst of sunlight.',
  'A spellcaster with a steady rhythm. Chain arcane bolts and call down a tempest.',
  'A swift archer. Land quick shots in succession, then unleash a volley.',
  'A keeper of lost souls. Alternate heavy bone spears with a spectral storm.',
]
export const prologue = [
  {scene:'land',image:0,title:'The last fire',body:'One by one, the lights of the valley went out. Tonight, only your camp still burns.'},
  {scene:'land',image:3,title:'The sealed road',body:'The Grave Warden holds the pass. Break his curse and carry the flame to the next town.'},
  {scene:'story',image:3,title:'A seat by the hearth',body:'Others still walk these roads. Find them at the tavern, or go alone. The first steps are yours.'},
]
export const controls={walk:5,battle:10,storySeconds:3,sideSpeed:1.75}
export const training={weaponKill:3,weaponPower:5,walkSeconds:3,roadSeconds:22,approach:1.5,attack:5}
export const tavernRules={size:5,daily:5,pass:10,pack:5,usd:.99}
export const conversation={delayMin:2,delayMax:5,interval:45,maxTopics:3,minVoice:1,maxVoice:60,ringSeconds:3}
export const slots = ['Weapon','Helmet','Bracers','Gloves','Boots','Belt','Amulet','Ring']
export const rarities = ['Common','Magic','Rare','Legendary','Unique']
export const colors = ['#bfc0bc','#86abff','#e2ce69','#ef9d4e','#c9aa70']
export const statNames = ['ATK','DEF','HP','Crit Chance','Crit Damage','Attack Speed','Life Steal','Dodge','Damage Reduction','Boss Damage']
export const statWeights = [2,1,.13,1,1,1,1,1,1,1]
export const powerScale = {stats:10,skills:100}
export type Bonus = [number,number]
export const sets: {name:string, perks:Bonus[]}[] = [
  {name:'Guardian',perks:[[1,9],[2,80]]},{name:'Slayer',perks:[[0,9],[9,10]]},
  {name:'Wanderer',perks:[[5,6],[3,10]]},{name:'Bloodbound',perks:[[6,5],[0,12]]},
  {name:'Ashen',perks:[[8,6],[4,10]]},{name:'Nightwatch',perks:[[7,5],[2,90]]},
]
export const setSlots = [1,2,3,4,5,7]
export const allowed = [[0,3,4,5,6,9],[1,2,3,8],[0,1,5,8],[0,3,4,5],[1,2,5,7],[1,2,6,8],[0,2,6,9],[0,3,4,7,9]]
export const loot = {
  normal:{chance:.20,weights:[63,30,7,0,0]}, elite:{chance:.75,weights:[5,35,48,12,0]},
  boss:{chance:1,weights:[0,0,62,33,5]}, roaming:{chance:1,weights:[0,10,60,27,3]},
  chest:{chance:.50,weights:[16,44,34,5.8,.2]}, merchant:{chance:1,weights:[0,48,46,5.8,.2]},
  weapon:{chance:1,weights:[0,61,30,8,1]},
}
export const skillOdds = [0,65,28,7,0]
export const shared = ['Flashfire','Lightfall','Stormcall','Phantom Dart','Fortitude','Swift Hands','Resilience','Focus']
export const zones = ['Darkwood','Ashen Reach','Hollow Abbey']
export const foes = ['Lost Sentinel','Dire Wolf','Cinder Imp','Night Wraith','Ghoul','Thorn Boar','Grave Warden','The Hollow King','Ember Tyrant']
export const gate = (stage:number) => 2.5*(stage+1)*(stage+2)
export const range = (stage:number) => [stage*2+1,[3,6][stage] ?? stage*3+4]
export const events = ['Treasure Chest','Merchant','Elite','Campfire','Tavern','Wandering Boss']
export const roadEvents = [0,1,2,5]
export const milestones = [{hp:180,attack:13},{hp:1220,attack:35}]
export const monsterHealth=[60,116,295,650,1340]
export const sceneTiming = {replyMin:6,replyMax:10,eliteIntro:1.9,bossIntro:2.6,castGap:.45,approach:3.2,windup:.38}
export const combatTiming = {normalFirstHit:.5,challengeFirstHit:1.05,attackInterval:1.4,recoveryDelay:1.5,recoveryRate:.02}
export const profiles = [
  {name:'Ashley',age:32,avatar:8,bio:'Trail runner and amateur stargazer. I’ll bring the coffee.',
    job:'Physical therapist',school:'University of Washington',location:'Seattle, WA',miles:2.4,
    album:'ashley',focus:'100% 25%',zoom:1.25,photos:['Sunday drive','Coffee after a run','Morning miles']},
  {name:'Maya',age:30,avatar:7,bio:'Sunday jazz, old bookstores and long walks without a map.',
    job:'Book editor',school:'Seattle University',location:'Bellevue, WA',miles:6.7,
    album:'maya',focus:'48% 35%',zoom:1,photos:['Working from home','Breakfast with a book','Sunday vinyl']},
  {name:'June',age:34,avatar:6,bio:'Weekend photographer. Always chasing the first light.',
    job:'Art director',school:'Cornish College of the Arts',location:'Kirkland, WA',miles:8.3,
    album:'june',focus:'17% 22%',zoom:1.32,photos:['Autumn shoot','First cup of the day','Editing by the window']},
  {name:'Nora',age:31,avatar:5,bio:'I draw the mountains I hike. Pick our next summit.',
    job:'Landscape architect',school:'University of Oregon',location:'Redmond, WA',miles:12.5,
    album:'nora',focus:'50% 19%',zoom:1,photos:['Weekend sketchbook','A quiet afternoon','Mixing watercolors']},
  {name:'Iris',age:29,avatar:9,bio:'I know a ghost story for every campfire.',
    job:'Podcast producer',school:'Western Washington University',location:'Shoreline, WA',miles:10.1,
    album:'iris',focus:'0% 15%',zoom:1.72,photos:['My recording corner','A good mystery','Coffee and notes']},
  {name:'Faye',age:33,avatar:8,bio:'Ask me about the lighthouse at the end of the trail.',
    job:'Marine biologist',school:'Oregon State University',location:'Edmonds, WA',miles:14.8,
    album:'faye',focus:'52% 34%',zoom:1.6,photos:['Yoga by the water','Fresh coconut','A stretch with a friend']},
  {name:'Lena',age:27,avatar:7,bio:'I travel with a notebook full of songs.',
    job:'Music teacher',school:'Berklee College of Music',location:'Renton, WA',miles:11.2,
    album:'lena',focus:'57% 6%',zoom:1.25,photos:['Practicing chords','Music room','A slow morning']},
  {name:'Sage',age:35,avatar:6,bio:'Sunrise walks and a good cup of tea keep me going.',
    job:'Ceramic artist',school:'University of Puget Sound',location:'Tacoma, WA',miles:26.9,
    album:'sage',focus:'54% 32%',zoom:1.06,photos:['A walk downtown','Tea with company','Fresh flowers']},
]
export const demoReplies=['Accept','Decline','Pending','Accept','Accept','Accept','Accept','Accept'] as const
export const gifts = [{name:'Wild Rose',usd:.99,icon:23},{name:'Moon Crystal',usd:1.99,icon:24}]
export const giftBond = {perGift:10,limit:20}
export const cosmetics = ['Sunsteel card','Ember portrait','Twilight chat']
export const bondRates = [[0,0,0],[3,3,3],[6,6,5],[10,10,8],[15,15,10]]
export const bondStep = 100
export const bondCap = (bondRates.length-1)*bondStep
export const demoRankings = [
  {id:101,name:'Vesper',avatar:9,level:36,power:6830,who:3,bond:860},
  {id:102,name:'Thorne',avatar:1,level:34,power:6420,who:0,bond:1740},
  {id:103,name:'Sylva',avatar:8,level:33,power:6150,who:5,bond:510},
  {id:104,name:'Aldric',avatar:0,level:30,power:5390,who:2,bond:1280},
  {id:105,name:'Cinder',avatar:7,level:26,power:4870,who:7,bond:390},
  {id:106,name:'Orin',avatar:4,level:25,power:4590,who:1,bond:640},
  {id:107,name:'Rook',avatar:3,level:22,power:4180,who:6,bond:210},
  {id:108,name:'Solenne',avatar:6,level:20,power:3870,who:4,bond:1040},
  {id:109,name:'Corvin',avatar:2,level:18,power:3540,who:0,bond:300},
  {id:110,name:'Freya',avatar:5,level:16,power:3280,who:7,bond:420},
  {id:111,name:'Elowen',avatar:7,level:15,power:3090,who:1,bond:150},
  {id:112,name:'Briar',avatar:8,level:13,power:2870,who:6,bond:240},
  {id:113,name:'Lark',avatar:3,level:11,power:2640,who:3,bond:80},
  {id:114,name:'Silas',avatar:0,level:10,power:2390,who:4,bond:300},
  {id:115,name:'Ember',avatar:5,level:8,power:2130,who:5,bond:100},
  {id:116,name:'Lucien',avatar:4,level:7,power:1910,who:2,bond:40},
  {id:117,name:'Aster',avatar:2,level:5,power:1720,who:1,bond:170},
  {id:118,name:'Isolde',avatar:6,level:4,power:1520,who:6,bond:60},
  {id:119,name:'Nyx',avatar:9,level:3,power:1360,who:7,bond:20},
  {id:120,name:'Edric',avatar:1,level:2,power:1210,who:0,bond:10},
]
export const tuning = {travel:.029, walkSeconds:7.3, offlineLimit:28800, duration:300, ending:45, chatBond:10, free:2, text:8, voice:20, passDays:7, passBonus:10, dailyTickets:3, passGold:1000,passWeapons:10}
export const progression = {travelGrowth:.10,rewardGrowth:.45,xp:12,gold:19,offlineXP:3,offlineGold:10,itemPower:.78,eventMin:38,eventMax:55,xpStart:70,xpStep:34,firstUpgrade:.18,laterUpgrade:.09}
export const xpCurve=[[1,70],[2,104],[3,122],[4,136],[5,204],[9,315],[10,430],[15,1070],[20,2450],[25,4520],[30,6900]] as const
export const travelSpeed=(stage:number,teaching=false)=>teaching&&stage===0?gate(0)/training.roadSeconds:tuning.travel*(1+stage*progression.travelGrowth)
export type Reward = Partial<Record<'gold'|'xp'|'essence'|'weapons'|'skills',number>>
export const currency = {gold:'Gold',xp:'EXP',essence:'Essence',weapons:'Weapon Tickets',skills:'Skill Tickets'}
export const quests: {group:number,title:string,key:string,goal:number,reward:Reward}[] = [
  {group:0,title:'Win your first battle',key:'kills',goal:1,reward:{essence:4,skills:3}},
  {group:0,title:'Equip a Rare or better',key:'rare',goal:1,reward:{gold:160,xp:40}},
  {group:0,title:'Defeat a milestone boss',key:'boss',goal:1,reward:{weapons:5,skills:5}},
  {group:1,title:'Slay 15 enemies',key:'kills',goal:15,reward:{xp:60,gold:120}},
  {group:1,title:'Complete an encounter',key:'event',goal:1,reward:{essence:6,skills:2}},
  {group:2,title:'Travel 10 miles',key:'miles',goal:10,reward:{weapons:3,skills:3}},
  {group:2,title:'Slay 100 enemies',key:'kills',goal:100,reward:{gold:600,essence:10}},
  {group:2,title:'Upgrade a skill slot',key:'upgrade',goal:1,reward:{skills:5}},
]
