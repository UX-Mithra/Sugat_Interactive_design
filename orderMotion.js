import {useLayoutEffect} from 'react'
import gsap from 'gsap'
import {ScrollTrigger} from 'gsap/ScrollTrigger'

gsap.registerPlugin(ScrollTrigger)
const clamp=gsap.utils.clamp(0,1)
const smooth=t=>{const x=clamp(t);return x*x*(3-2*x)}

// The catalogue's lift already places the image in its final preview.
// Apply a second, independent translation from that preview to the order slot.
export function useOrderMotion(root,grid,source,product){
 useLayoutEffect(()=>{
  const section=root.current,list=grid.current
  const card=list.querySelector('[data-id="'+source.id+'"]')
  const lift=card.querySelector('.catLift'),image=lift.querySelector('img')
  const preview=list.nextElementSibling,links=preview.nextElementSibling,from=preview.querySelector('.catLanding')
  const target=section.querySelector('.orderAnchor'),panel=section.querySelector('.orderLayout')
  const media=gsap.matchMedia()
  media.add({motion:'(prefers-reduced-motion: no-preference)',reduced:'(prefers-reduced-motion: reduce)'},ctx=>{
   const reduce=ctx.conditions.reduced
   const timeline=gsap.timeline({paused:true,defaults:{ease:'power2.out'}})
   if(!reduce){
    timeline.from('.orderIntro h2 i',{yPercent:110,stagger:.07,duration:.31},.31)
     .from('.orderIntro .craftKicker',{opacity:0,y:14,duration:.27},.29)
     .from('.orderIntro p,.orderNote',{opacity:0,y:14,stagger:.05,duration:.24},.45)
     .from('.orderPanel',{opacity:0,y:35,duration:.32},.46)
     .from('.orderPanel > *',{opacity:0,y:12,stagger:.035,duration:.21},.51)
     .from('.orderRule',{scaleX:0,duration:.4},.48)
     .from('.orderCaption',{opacity:0,duration:.2},.8)
   }
   let frame,following=false
   function render(){
    frame=0
    const r=section.getBoundingClientRect(),bar=document.querySelector('.siteHeader').offsetHeight
    const t=clamp((innerHeight-r.top)/(innerHeight-bar))
    const compact=innerWidth<=1120
    // Leave room for the travelling product before the stacked heading appears.
    timeline.progress(compact?clamp((t-.29)/.71):t)
    const exit=clamp((innerHeight-r.bottom+section.offsetHeight-panel.offsetHeight)/Math.max(1,section.offsetHeight-panel.offsetHeight))
    section.style.setProperty('--line',reduce?1:smooth(exit))
    links.style.opacity=compact&&t?1-smooth(t/.27):''
    links.inert=compact&&t>.26
    preview.lastElementChild.inert=t>(compact?.28:.5)
    const move=reduce?Number(t>.7):compact?smooth((t-.15)/.53):smooth((t-.06)/.79)
    const grouped=reduce?Number(t>.7):smooth((t-.72)/.26)
    section.style.setProperty('--group',grouped)
    section.style.setProperty('--surface',reduce?1:smooth((t-.18)/.6))
    preview.lastElementChild.style.opacity=t?1-smooth(t/(compact?.28:.52)):''
    if(!move){
     lift.style.translate=lift.style.scale=image.style.clipPath=''
     return
    }
    const a=from.getBoundingClientRect(),b=target.getBoundingClientRect()
    const src=lift.parentElement.getBoundingClientRect()
    const fit=Math.min(a.width/src.width,a.height/src.height)
    const dx=b.left+b.width/2-a.left-a.width/2,dy=b.top+b.height/2-a.top-a.height/2
    lift.style.scale=1+(b.width/src.width/fit-1)*move
    // Scale around the original image centre without scaling its existing translation.
    lift.style.transformOrigin='center'
    const k=Number(lift.style.scale)
    lift.style.translate=(dx*move+(1-k)*(a.left+a.width/2-src.left-src.width/2))+'px '+(dy*move+(1-k)*(a.top+a.height/2-src.top-src.height/2)-Math.sin(move*Math.PI)*innerHeight*.09)+'px'
    image.style.clipPath=source===product?'':'inset(0 0 '+grouped*100+'% 0)'
   }
   function queue(){if(!frame)frame=requestAnimationFrame(render)}
   const trigger=ScrollTrigger.create({trigger:section,start:'top bottom',end:'bottom top',onUpdate:render,onRefresh:render})
   const observer=new ResizeObserver(()=>{trigger.refresh();queue()})
   ;[list,panel,target,section.querySelector('.orderVisual'),document.querySelector('.journey')].forEach(el=>observer.observe(el))
   function follow(e){
    if(e.propertyName!=='transform'||following)return
    following=true
    function step(){
     render()
     following=target.getAnimations().length>0
     if(following)tracking=requestAnimationFrame(step)
    }
    step()
   }
   let tracking
   target.addEventListener('transitionrun',follow)
   render()
   return ()=>{
    trigger.kill();observer.disconnect();cancelAnimationFrame(frame);cancelAnimationFrame(tracking)
    links.inert=preview.lastElementChild.inert=false;links.style.opacity=''
    target.removeEventListener('transitionrun',follow)
    lift.style.translate=lift.style.scale=lift.style.transformOrigin=image.style.clipPath=preview.lastElementChild.style.opacity=''
   }
  },section)
  return ()=>media.revert()
 },[source,product])
}
