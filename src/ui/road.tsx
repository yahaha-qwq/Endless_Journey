import {useEffect,useRef} from 'react'
import {sceneTiming,training,travelSpeed} from '../config.ts'
import {art,useGame} from './common.tsx'
import {landmarks,loadLandmark} from './landmarks.ts'

const span=48,skyline=.315,eye=1.3,follow=5,pace=2.15,stopAhead=2.15
const track=(forward:number)=>2*Math.sin(forward*Math.PI*2/span)+.56*Math.sin(forward*Math.PI*4/span)
const wrap=(value:number,period=span)=>(value%period+period)%period
const clamp=(value:number)=>Math.min(1,Math.max(0,value))
const landscapes=[
  {center:523,horizon:303,edge:251,fog:'#63879a',bank:'#1b2624'},
  {center:516,horizon:293,edge:269,fog:'#ac7562',bank:'#3a2823'},
  {center:517,horizon:300,edge:258,fog:'#567f80',bank:'#232d2a'},
]

function paving(panorama:HTMLImageElement,zone:number){
  const {edge,center,bank}=landscapes[zone]
  const surface=document.createElement('canvas')
  surface.width=1024
  surface.height=768
  const brush=surface.getContext('2d')!
  const near=panorama.height-6-edge,far=368-edge
  for(let row=0;row<surface.height;row++){
    const fraction=1-row/surface.height
    const source=1/(1/near+fraction*(1/far-1/near))
    const breadth=surface.width*128/source
    const left=surface.width/2-center*breadth/panorama.width
    brush.fillStyle=bank
    brush.fillRect(0,row,surface.width,1)
    brush.drawImage(panorama,0,edge+source,panorama.width,1,left,row,breadth,1)
  }
  const strip=document.createElement('canvas')
  strip.width=surface.width
  strip.height=surface.height-120
  const layer=strip.getContext('2d')!
  layer.drawImage(surface,0,-120)
  for(let row=0;row<120;row++){
    layer.globalAlpha=row/120
    layer.drawImage(surface,0,row,strip.width,1,0,strip.height-120+row,strip.width,1)
  }
  layer.globalAlpha=1
  const shoulders=layer.createLinearGradient(0,0,strip.width,0)
  for(const at of [0,.06,.31,.69,.94,1])shoulders.addColorStop(at,bank+(at<.1||at>.9?'ff':'00'))
  layer.fillStyle=shoulders
  layer.fillRect(0,0,strip.width,strip.height)
  return strip
}

type Prop={image:HTMLImageElement|HTMLCanvasElement,forward:number,offset:number,size:number,feet:number,side:number,site?:number}

function pool(context:CanvasRenderingContext2D,across:number,down:number,color:string){
  context.save()
  context.scale(across,down)
  const shadow=context.createRadialGradient(0,0,0,0,0,1)
  shadow.addColorStop(0,color)
  shadow.addColorStop(1,color.slice(0,7)+'00')
  context.fillStyle=shadow
  context.fillRect(-1,-1,2,2)
  context.restore()
}

function drawProp(context:CanvasRenderingContext2D,prop:Prop,pixels:number){
  const {image,feet,side,site}=prop
  const height=pixels*image.height/image.width
  context.scale(side,1)
  pool(context,pixels*.64,pixels*.13,'#060506ef')
  if(site!==undefined){
    const {light,source}=landmarks[site]
    context.save()
    context.translate(pixels*source,pixels*.04)
    context.globalCompositeOperation='screen'
    pool(context,pixels*.51,pixels*.18,light+(site===2?'91':'51'))
    pool(context,pixels*.19,pixels*.09,light+'6b')
    context.restore()
  }
  context.drawImage(image,-pixels/2,-height*feet,pixels,height)
}

export function Road(){
  const {game}=useGame()
  const canvas=useRef<HTMLCanvasElement>(null)
  const zone=(game.battleReport?.stage??game.stage)%3
  useEffect(()=>{
    const surface=canvas.current!,scene=surface.parentElement!
    const context=surface.getContext('2d')!
    const {width:wide,height:high}=surface
    const {center,horizon,fog,bank}=landscapes[zone]
    const reduced=matchMedia('(prefers-reduced-motion: reduce)')
    let dirty=true
    const load=(url:string)=>{
      const image=new Image()
      image.onload=()=>{dirty=true}
      image.src=url
      return image
    }
    const panorama=load(art('road',zone))
    const verge=load(art('land',zone+1))
    const siteImage=loadLandmark(zone,load)
    const props=[0,1,2].map(index=>load(art('verge',zone*3+index)))
    const scenery:Prop[]=Array.from({length:40},(_,index)=>{
      const side=index%2===0?1:-1
      const type=[2,0,1,2,0,1,2,2,1,0,2,1][index%12]
      const variation=Math.sin(index*51.7)
      return {image:props[type],side:-side,forward:index*span/40+.38*variation,
        offset:side*([3.77,2.29,2.05][type]+.26*variation),size:[4.67,1.95,1.34][type]*(1+.2*variation),feet:[.91,.96,.80][type]}
    })
    const mist=context.createLinearGradient(0,high*.18,0,high*.52)
    mist.addColorStop(0,fog+'00')
    mist.addColorStop(.5,fog+'87')
    mist.addColorStop(1,fog+'00')
    let texture:HTMLCanvasElement|undefined,frame=0
    const units=()=>pace/travelSpeed(game.stage,game.journey.guide!=='done')
    let from=game.total*units(),target=from,started=game.now,previous=NaN,lastKind:number|undefined,lastLane=0
    const paint=()=>{
      frame=requestAnimationFrame(paint)
      if(!panorama.naturalWidth||!verge.naturalWidth)return
      const still=game.settings.reduced||reduced.matches
      const current=game.total*units()
      if(current!==target){
        from=Math.abs(current-target)>1?current:target
        target=current
        started=game.now
      }
      const distance=still?0:from+(target-from)*clamp((Date.now()-started)/125)
      const event=game.encounter,kind=event?.kind??game.passedSite?.kind
      const lane=still?0:game.journey.lane
      if(!dirty&&previous===distance&&lastKind===kind&&lastLane===lane)return
      lastLane=lane
      previous=distance
      lastKind=kind
      dirty=false
      texture??=paving(panorama,zone)
      const camera=distance-follow
      const heading=(track(distance+3)-track(distance-3))/6
      const cameraSide=track(distance)-heading*follow+lane*.22
      const project=(depth:number,offset=0)=>wide*(.5-heading+(track(camera+depth)+offset-cameraSide)/depth)
      const far=30
      const seam=skyline+eye/far
      const zoom=high*seam/horizon
      context.drawImage(panorama,project(far)-center*zoom,0,panorama.width*zoom,panorama.height*zoom)
      for(let row=Math.floor(high*seam);row<high;row+=2){
        const depth=eye/(row/high-skyline)
        const breadth=wide*10/depth
        const left=project(depth)-breadth*.5
        const sample=wrap(-(camera+depth)*texture.height/5,texture.height)
        const thickness=Math.max(1,2*depth*depth*texture.height/(high*eye*5))
        context.globalAlpha=clamp((row/high-seam)*18)
        context.fillStyle=bank
        context.fillRect(0,row,wide,2)
        const radius=breadth*.5
        const edge=left+radius
        if(depth>4){
          context.globalAlpha*=.68
          context.drawImage(verge,0,verge.height*(.79+.14*sample/texture.height),verge.width,1,edge-1.6*breadth,row,3.2*breadth,2)
        }
        context.globalAlpha=clamp((row/high-seam)*34)
        context.drawImage(texture,0,Math.min(sample,texture.height-thickness),texture.width,thickness,left,row,breadth,2)
      }
      context.globalAlpha=1
      context.fillStyle=mist
      context.fillRect(0,high*.18,wide,high*.34)
      const visible=scenery.map(prop=>({...prop,forward:camera+wrap(prop.forward-camera)}))
      if(kind!==undefined&&(!still||event)){
        const arrival=event?target+event.approach*pace:game.passedSite!.at*units()
        const forward=(still?0:arrival)+stopAhead
        const image=siteImage(kind)
        const {offset,size,feet}=landmarks[kind]
        if(image)visible.push({image,side:1,site:kind,forward,offset,size,feet})
      }
      const landmark=visible.find(prop=>prop.site!==undefined)
      for(const prop of visible.sort((first,last)=>last.forward-first.forward)){
        const depth=prop.forward-camera
        if(depth<1.7||depth>far||!prop.image.width)continue
        if(landmark&&prop!==landmark&&prop.offset>0&&Math.abs(landmark.forward-prop.forward)<2.2)continue
        const across=wide*prop.size/depth
        const horizontal=project(depth,prop.offset)
        if(horizontal+across*.5<0||horizontal-across*.5>wide)continue
        context.save()
        context.globalAlpha=clamp((far-depth)/17)*clamp((depth-1.7)/.95)
        if(prop.site!==undefined){
          const approach=game.journey.guide==='chest'?training.approach:sceneTiming.approach
          context.globalAlpha*=clamp((follow+stopAhead+pace*approach-depth)/Math.min(2.8,pace*approach*.65))
        }
        context.translate(horizontal,high*(skyline+eye/depth))
        drawProp(context,prop,across)
        context.restore()
      }
      scene.style.setProperty('--behind',`${project(follow-.85,-.86)/wide*100}%`)
      const pass=landmark?clamp((follow+stopAhead+3-(landmark.forward-camera))/3)*clamp((landmark.forward-camera-1.9)/2.2):0
      scene.style.setProperty('--detour',`${pass*12}%`)
    }
    frame=requestAnimationFrame(paint)
    return ()=>cancelAnimationFrame(frame)
  },[game,zone])
  return <canvas ref={canvas} className="road" width={690} height={1380} aria-hidden="true" style={{backgroundImage:`url(${art('road',zone)})`}}/>
}
