import {art} from './common.tsx'

type Brush=CanvasRenderingContext2D
type Texture=HTMLImageElement|HTMLCanvasElement
type Area=[number,number,number,number]

export const landmarks=[
  {offset:.96,size:2.06,feet:.87,light:'#ffac38',source:0},
  {offset:1.61,size:3.62,feet:.91,light:'#ef9339',source:.04},
  {offset:.81,size:2.56,feet:.95,light:'#d9411c',source:0},
  {offset:1.61,size:3.84,feet:.86,light:'#ff831e',source:-.18},
  {offset:1.63,size:3.85,feet:.92,light:'#ffa23a',source:-.11},
]

function layer(width:number,height:number){
  const surface=document.createElement('canvas')
  surface.width=width
  surface.height=height
  return surface.getContext('2d')!
}

function paint(brush:Brush,color:string,path:string){
  brush.fillStyle=color
  brush.fill(new Path2D(path))
}

function material(brush:Brush,image:Texture,area:Area,target:Area,path:string,tint?:string){
  brush.save()
  brush.clip(new Path2D(path))
  brush.drawImage(image,...area,...target)
  if(tint){
    brush.fillStyle=tint
    brush.fillRect(...target)
  }
  brush.restore()
}

function glow(brush:Brush,left:number,top:number,radius:number,color:string){
  const light=brush.createRadialGradient(left,top,0,left,top,radius)
  light.addColorStop(0,color)
  light.addColorStop(1,color.slice(0,7)+'00')
  brush.fillStyle=light
  brush.fillRect(left-radius,top-radius,radius*2,radius*2)
}

function chest(treasure:Texture){
  const brush=layer(400,285)
  brush.translate(-39,-130)
  material(brush,treasure,[42,236,385,183],[42,236,385,183],
    'M90 255L182 248 387 261 388 364 399 372 383 378 360 379 354 388 335 384 306 392 292 383 250 382 200 394 175 382 154 389 136 372 95 365Z')
  material(brush,treasure,[80,123,283,139],[83,157,312,109],
    'M90 260Q77 216 113 175Q131 152 158 164L320 184Q372 188 393 258L183 246Z')
  paint(brush,'#ffdc81','M96 257L183 244 386 257 183 251Z')
  glow(brush,222,250,104,'#ffa12c89')
  glow(brush,221,248,24,'#fff4c3eb')
  return brush.canvas
}

function camp(clearing:Texture,stones:Texture){
  const brush=layer(420,363)
  brush.translate(418,-84)
  brush.scale(-1,1)
  const ground:Area=[0,84,418,363]
  material(brush,clearing,ground,ground,
    'M18 261L33 240 67 214 72 190 44 183 46 178 76 182 88 110 123 119 116 202 106 201 100 219Q148 235 177 221L191 214 182 226 244 336 251 371 323 378 365 397 373 408 348 412 335 424 306 421 284 429 260 421 213 425 190 414 150 420 145 407 100 402 90 388 42 394 37 377 55 352 51 272Z')
  material(brush,clearing,ground,ground,
    'M211 390L243 386Q230 371 246 348L248 365 257 343 250 321 273 330 289 302 284 273Q309 300 282 329L306 311 297 339 312 329 301 363 319 349 314 375 333 393 307 410 216 406Z')
  brush.drawImage(stones,9,305,119,115)
  glow(brush,277,361,109,'#ff5e0040')
  glow(brush,272,379,42,'#ffdf7690')
  glow(brush,90,245,44,'#ffa2335e')
  return brush.canvas
}

function merchant(goods:Texture,trader:Texture,post:Texture){
  const brush=layer(660,500)
  brush.drawImage(post,4,30,310,380)
  brush.save()
  brush.translate(99,39)
  brush.scale(1,.82)
  material(brush,goods,[0,0,512,512],[0,0,512,512],
    'M32 59L115 8 224 6 455 66 490 59 489 160 458 169 448 248 491 241 508 343 496 383 505 460 478 475 470 505 426 498 412 508 356 507 349 495 316 504 271 498 250 480 193 492 183 506 100 505 65 492 26 501 18 363 40 337 31 258 53 154Z')
  material(brush,goods,[158,0,351,164],[43,-24,492,185],
    'M34 63L128 11 199 -22 399 11 513 53 536 132 502 151 490 138 442 133 420 128 400 141 394 125Q285 99 185 52L110 67 95 85Z')
  material(brush,goods,[55,0,70,200],[-27,-23,235,146],
    'M-23 95Q81 16 196 -23L184 48 103 78 93 101 54 90 17 113Z','#48121e50')
  brush.restore()
  brush.drawImage(post,3,81,243,326)
  glow(brush,153,225,70,'#ff994d53')
  glow(brush,299,133,64,'#ffaf4150')
  const height=323
  brush.drawImage(trader,19,147,height*trader.width/trader.height,height)
  return brush.canvas
}

function tavern(hall:Texture,bridge:Texture,post:Texture,rocks:Texture){
  const brush=layer(660,580)
  const stone:Area=[1,318,153,103],wood:Area=[211,0,228,49]
  const masonry=(target:Area,path:string,tint?:string)=>material(brush,bridge,stone,target,path,tint)
  const timber=(target:Area,path:string,tint?:string)=>material(brush,hall,wood,target,path,tint)
  masonry([435,33,62,138],'M446 161L440 42 491 37 494 170Z','#11172947')
  masonry([425,24,82,33],'M431 51L427 31 496 24 505 46Z')
  masonry([74,178,347,366],'M86 262L240 179 413 232 412 540 91 512Z','#47200b3a')
  masonry([402,193,222,347],'M405 240L609 200 605 483 410 540Z','#0a111e7a')
  timber([79,34,341,257],'M82 249L235 38 411 267 415 294 83 278Z','#7f54304c')
  const roof='M233 44L474 88Q521 175 638 238L407 279Z'
  material(brush,bridge,[281,393,410,113],[218,32,429,253],roof,'#0e172686')
  brush.save()
  brush.clip(new Path2D(roof))
  for(let row=0;row<16;row++){
    const top=49+row*15
    paint(brush,'#08090c8c',`M220 ${top}l430 ${36-row*5}v4l-430 ${row*5-36}Z`)
  }
  brush.restore()
  timber([46,14,407,288],'M47 268Q161 140 236 16Q324 148 449 277L425 287 235 71 75 279Z')
  paint(brush,'#a4917c91','M43 267Q160 133 236 14L392 213 236 25 84 233Z')
  timber([395,223,259,87],'M404 265L652 226 628 253 409 299Z','#0d0c0f88')
  timber([53,241,383,84],'M67 252L429 270 412 313 77 294Z')
  paint(brush,'#180d0bd9','M103 240L191 151 110 266H88ZM301 151L397 249 383 276Z M216 73H250L260 269H225Z M393 259L429 258 424 532 387 537Z M96 278L122 284 128 514 106 510Z M506 279L526 277 523 505 501 511Z M581 252L607 246 606 480 581 487Z')
  function windowAt(left:number,top:number,width:number,height:number){
    brush.save()
    brush.translate(left,top)
    brush.scale(width/72,height/113)
    paint(brush,'#140e0d','M-6 120V40Q-6 12 36 -10Q78 9 78 40V118Z')
    const arch='M0 110V41Q0 16 36 0Q72 16 72 41V110Z'
    material(brush,hall,[139,231,84,120],[0,0,72,113],arch,'#ffb03b52')
    glow(brush,36,60,78,'#ffab3b71')
    paint(brush,'#301a10','M33 0H40V114H33ZM0 49H72V55H0ZM0 72H72V76H0ZM-10 108H83V119H-10Z')
    brush.restore()
  }
  windowAt(198,113,80,117)
  windowAt(119,337,52,100)
  windowAt(324,345,50,99)
  windowAt(451,316,37,105)
  windowAt(542,304,29,94)
  paint(brush,'#140e0d','M175 517V362Q188 311 245 299Q316 325 317 366V519Z')
  material(brush,hall,[63,96,292,381],[191,316,112,206],'M191 522V371Q202 335 245 318Q292 336 303 372V522Z')
  glow(brush,247,454,114,'#ff891e59')
  masonry([151,504,193,55],'M153 547L185 504 308 509 344 557Z')
  paint(brush,'#100e10ad','M163 528L324 532 330 544 159 539Z M175 514L309 517 318 523 171 520Z')
  brush.drawImage(post,-23,231,265,296)
  glow(brush,141,363,49,'#ff903d71')
  material(brush,hall,[34,24,77,181],[62,241,67,154],'M65 241L126 245 123 356 96 394 67 351Z')
  material(brush,hall,[0,240,75,159],[408,391,88,142],'M414 534L408 420Q435 384 480 402L496 450 484 524Z')
  brush.drawImage(rocks,472,386,185,169)
  return brush.canvas
}

export function loadLandmark(zone:number,load:(url:string)=>HTMLImageElement){
  const textures=new Map<string,HTMLImageElement>()
  const prepared:Texture[]=[]
  const scenes=[
    {draw:chest,parts:[art('story',5)]},
    {draw:merchant,parts:[art('story',4),art('hero',4),art('verge',1)]},
    {draw:(foe:Texture)=>foe,parts:[art('foe',3+zone)]},
    {draw:camp,parts:[art('land',0),art('verge',2)]},
    {draw:tavern,parts:[art('story',3),art('road',1),art('verge',1),art('verge',2)]},
  ]
  return (kind:number)=>{
    if(prepared[kind])return prepared[kind]
    const scene=scenes[kind]
    const parts=scene.parts.map(url=>{
      if(!textures.has(url))textures.set(url,load(url))
      return textures.get(url)!
    })
    if(parts.some(part=>!part.naturalWidth))return
    prepared[kind]=scene.draw(parts[0],parts[1],parts[2],parts[3])
    return prepared[kind]
  }
}
