import {useLayoutEffect} from 'react'
import gsap from 'gsap'
import {ScrollTrigger} from 'gsap/ScrollTrigger'
import {MotionPathPlugin} from 'gsap/MotionPathPlugin'
gsap.registerPlugin(ScrollTrigger,MotionPathPlugin)
const clamp=gsap.utils.clamp(0,1)
const ease=gsap.parseEase('power1.inOut')
const phase=(t,a,b)=>ease(clamp((t-a)/(b-a)))
const mix=(a,b,t)=>a+(b-a)*t
// Layout coordinates ignore both the hero's outgoing transforms and the current scroll frame.
function box(el){
 let x=0,y=0
 for(let n=el;n;n=n.offsetParent){x+=n.offsetLeft;y+=n.offsetTop}
 return {x:x+el.offsetWidth/2,y:y+el.offsetHeight/2,w:el.offsetWidth,h:el.offsetHeight}
}
function blend(a,b,t){
 return {x:mix(a.x,b.x,t),y:mix(a.y,b.y,t),w:mix(a.w,b.w,t)}
}
function move(el,from,to){
 el.style.setProperty('translate',(to.x-from.x)+'px '+(to.y-from.y)+'px','important')
 el.style.setProperty('scale',String(to.w/from.w),'important')
}
export function useFinaleMotion(root){
 useLayoutEffect(()=>{
  const node=root.current,origin=node.previousElementSibling
  const q=gsap.utils.selector(node),spice=q('.spiceShow')[0],end=q('.finalInquiry')[0]
  const tray=origin.querySelector('.storyTray'),orbit=q('.finalOrbit')[0]
  const bowls=[...origin.querySelectorAll('.storySpice'),...q('.spiceSeat img')]
  const seats=q('.spiceSeat'),pieces=q('.reunion')
  const mm=gsap.matchMedia()
  mm.add({mobile:'(max-width: 850px)',wide:'(min-width: 851px)',reduce:'(prefers-reduced-motion: reduce)'},ctx=>{
   const {reduce,mobile}=ctx.conditions
   const intro=gsap.timeline({paused:true}),close=gsap.timeline({paused:true})
   if(!reduce){
    intro.from('.spiceIntro b',{yPercent:115,stagger:.05,duration:.21},.71)
     .from('.spiceIntro .finalEyebrow',{opacity:0,duration:.15},.66)
     .from('.spiceLabel',{clipPath:'inset(100% 0 0 0)',y:10,stagger:.014,duration:.17},.69)
     .from('.spiceChoice,.spiceLinks',{opacity:0,y:15,duration:.26},.74)
    close.from('.finalInquiry',{'--wipe':100,duration:.47,ease:'power1.inOut'},.19)
     .from('.finalIntro b',{yPercent:112,stagger:.035,duration:.18},.74)
     .from('.finalIntro .finalEyebrow,.finalIntro p,.finalLink',{opacity:0,y:12,stagger:.035,duration:.16},.72)
     .from('.finalForm',{opacity:0,y:36,duration:.26},.69)
     .from('.finalIntro h2',{'--rule':0,duration:.28},.72)
    const path=q('.finalOrbit path')[0]
    close.fromTo('.finalOrbit',{opacity:0},{opacity:1,duration:.08},.36)
     .fromTo(path,{attr:{'stroke-dashoffset':.23}},{attr:{'stroke-dashoffset':-.98},ease:'none',duration:.37},.36)
     .to('.finalOrbit circle',{motionPath:{path,align:path,alignOrigin:[.5,.5]},duration:.37,ease:'none'},.36)
     .to('.finalOrbit',{opacity:0,duration:.06},.71)
   }
   let start,finish,base,dest,last,slots,sources,sides,bar,ring
   function measure(){
    bar=document.querySelector('.siteHeader').offsetHeight
    start=box(spice).y-spice.offsetHeight/2
    finish=box(end).y-end.offsetHeight/2
    base=box(tray);dest=box(q('.traySeat')[0]);last=box(pieces[1])
    ring=box(orbit.parentElement);sources=bowls.map(box);slots=seats.map(box);sides=pieces.map(box)
    draw()
   }
   function draw(){
    if(!base||!base.w)return
    const h=innerHeight-bar
    const a=clamp((scrollY+innerHeight-start)/h)
    const b=clamp((scrollY+innerHeight-finish)/h)
    const first=reduce?Number(a>.5):phase(a,0,mobile?.63:.84)
    const next=reduce?Number(b>.5):phase(b,mobile?.24:.02,mobile?.69:.86)
    intro.progress(mobile?clamp(a*1.22):a)
    close.progress(mobile?clamp(b*1.16):b)
    const landing=blend(base,dest,first)
    const center={x:innerWidth*.5,y:scrollY+bar+h*.49,w:Math.min(innerWidth*.38,h*.73)}
    const fly=mobile||reduce?blend(landing,last,next):blend(blend(landing,center,phase(b,.03,.38)),last,phase(b,.48,.85))
    if(mobile&&!reduce&&b>0){
     // On stacked layouts the tray has already scrolled past the header.
     // Bring it back through the centre as the last spice row clears.
     const mid={...center,w:Math.min(innerWidth*.73,h*.51)}
     Object.assign(fly,blend(blend(landing,mid,phase(b,.07,.45)),last,phase(b,.45,.74)))
    }
    if(!reduce)fly.w*=1+.32*Math.sin(first*Math.PI)
    if(a>0)move(tray,base,fly)
    else{tray.style.removeProperty('translate');tray.style.removeProperty('scale')}
    if(!mobile&&!reduce)move(orbit,ring,blend({...center,w:Math.min(innerWidth*.96,h*1.62)},ring,phase(b,.48,.85)))
    const lit=pieces[1].dataset.lit
    tray.dataset.lit=b>=.87?lit:'normal'
    bowls.forEach((img,i)=>{
     const src=sources[i],slot=slots[i],ratio=img.naturalWidth/img.naturalHeight||1.5
     const fit={...slot,w:Math.min(slot.w,slot.h*ratio)}
     const outward=reduce?first:phase(a,i<2?0:.21+i*.019,.83+i*.018)
     const gather=reduce?next:phase(b,mobile?.09:.01,mobile?.45:.37)
     const begin=i<2?src:{...landing,w:fit.w*.38}
     const placed=blend(begin,fit,outward)
     const target=blend(placed,{x:fly.x+(i%3-1)*fly.w*.18,y:fly.y+fly.w*.06,w:fit.w*.5},gather)
     if(!reduce)target.y-=Math.sin(outward*Math.PI)*35
     if(a>0)move(img,src,target)
     else{img.style.removeProperty('translate');img.style.removeProperty('scale')}
     img.style.opacity=(i<2?1:phase(outward,0,.42))*(1-phase(gather,.58,1))
    })
    for(const i of [0,2]){
     const side=sides[i],enter=reduce?next:phase(b,mobile?.44:.19,mobile?.72:.53)
     const reunite={x:center.x+(i-1)*Math.min(innerWidth*.305,h*.55),y:center.y,w:Math.min(innerWidth*.29,h*.48)}
     const point=mobile||reduce?{...side,x:side.x+(i-1)*(1-enter)*side.w}:blend(reunite,side,phase(b,.48,.85))
     if(!mobile&&!reduce)point.x+=(i-1)*(1-enter)*innerWidth*.4
     move(pieces[i],side,point);pieces[i].style.opacity=enter
    }
    node.style.setProperty('--leave',1-(mobile?phase(b,.11,.32):phase(b,.04,.36)))
   }
   const trigger=ScrollTrigger.create({trigger:node,start:'top bottom',end:'bottom top',onRefresh:measure,onUpdate:draw})
   const observer=new ResizeObserver(()=>{trigger.refresh();measure()})
   ;[origin,node,spice,end,...bowls,tray,...seats,document.querySelector('.journey'),document.querySelector('.catGrid'),document.querySelector('.buyers')].forEach(el=>observer.observe(el))
   const state=new MutationObserver(draw)
   state.observe(pieces[1],{attributes:true,attributeFilter:['data-lit']})
   measure()
   return ()=>{
    observer.disconnect();state.disconnect();trigger.kill()
    for(const el of [tray,...bowls,...pieces,orbit]){
     el.style.removeProperty('translate');el.style.removeProperty('scale');el.style.removeProperty('opacity')
    }
   }
  },node)
  return ()=>mm.revert()
 },[])
}
