import Finale from './Finale'
import React,{useLayoutEffect,useRef,useState} from 'react'
import gsap from 'gsap'
import {ScrollTrigger} from 'gsap/ScrollTrigger'
import './story.css'

const values=['Natural materials','Thoughtful sourcing','Traditional craftsmanship']

function useStory(root){
 useLayoutEffect(()=>{
  const node=root.current
  const media=gsap.matchMedia()
  media.add({desktop:'(min-width: 901px)',mobile:'(max-width: 900px)',reduce:'(prefers-reduced-motion: reduce)'},ctx=>{
   const compact=ctx.conditions.mobile||ctx.conditions.reduce
   const q=gsap.utils.selector(node)
   const scene=q('.storyScene')[0],bridge=q('.buyerPhotography')[0]
   const pictures=[q('.buyerPhotoMain')[0],q('.buyerPhotoSmall')[0]]
   const slots=q('.storySlot')
   // Measure untransformed boxes so reversing and resizing have the same endpoints.
   function land(){
    if(compact)return
    pictures.forEach((photo,i)=>{
     const slot=slots[i]
     const x=slot.offsetParent.offsetLeft+slot.offsetLeft-bridge.offsetLeft-photo.offsetLeft
     const y=slot.offsetParent.offsetTop+slot.offsetTop-bridge.offsetTop-photo.offsetTop
     photo.style.setProperty('--dx',x+'px')
     photo.style.setProperty('--dy',y+'px')
     photo.style.setProperty('--fit',slot.offsetWidth/photo.offsetWidth)
    })
   }
   if(ctx.conditions.reduce)return
   const intro=gsap.timeline({paused:true,defaults:{ease:'power2.out'}})
   if(!compact){
    intro.to(scene,{'--land':1,duration:.62,ease:'power1.inOut'},0)
     .to(scene,{'--overlap':1,duration:.63,ease:'power1.inOut'},.09)
     .to(scene,{'--forest':1,duration:.48},0)
   }
   intro.from('.storyKicker',{opacity:0,y:12,duration:.21},compact?0:.34)
    .from('.storyHeading b',{yPercent:115,stagger:.065,duration:.27},compact?.04:.4)
    .from('.storyThread path',{attr:{'stroke-dashoffset':1},duration:.6,ease:'none'},.13)
    .from('.storyDetail',{clipPath:'inset(100% 0 0 0)',y:52,duration:.33},.42)
    .from('.storyWords p',{clipPath:'inset(0 0 100% 0)',y:14,stagger:.045,duration:.21},.54)
    .from('.storyValues',{scaleX:0,transformOrigin:'left',duration:.16},.65)
    .from('.storyValues li',{opacity:0,y:8,stagger:.04,duration:.15},.73)
    .from('.storyActions',{opacity:0,y:10,duration:.14},.86)
   const enter=ScrollTrigger.create({trigger:scene,start:compact?'top 90%':'top 35%',end:()=>compact?'top 15%':'+='+(innerHeight*.35+node.querySelector('.storyHold').offsetHeight-document.querySelector('.siteHeader').offsetHeight),animation:intro,scrub:true,onRefresh:land})
   const exit=gsap.timeline({scrollTrigger:{trigger:q('.storyReturn')[0],start:'top bottom',end:'bottom bottom',scrub:true}})
    .from('.storyReturn',{'--cream':0,duration:1,ease:'none'},0)
    .from('.storyTray',{clipPath:'circle(4% at 50% 52%)',scale:.72,y:35,duration:.84,ease:'power1.inOut'},0)
    .from('.storySpice',{scale:.7,y:48,x:i=>i?-50:50,clipPath:'inset(100% 0 0 0)',stagger:.08,duration:.44},.48)
   const observer=new ResizeObserver(()=>{land();enter.refresh();exit.scrollTrigger.refresh()})
   ;[scene,bridge,...pictures,node.parentElement,document.querySelector('.catGrid'),document.querySelector('.journey')].forEach(el=>observer.observe(el))
   land()
   return ()=>observer.disconnect()
  },node)
  return ()=>media.revert()
 },[])
}

export default function Story({children,catalogue,order,topic}){
 const root=useRef(),dialog=useRef()
 const [expanded,setExpanded]=useState(false)
 useStory(root)
 return <section className="story" aria-labelledby="storyTitle" ref={root}>
  <div className="storyTrack">
   <div className="storyScene">
    {children}
    <div className="storyArt">
     <div className="storySlot"/><div className="storySlot"/>
     <svg className="storyThread" viewBox="0 0 100 100" preserveAspectRatio="none" fill="none" aria-hidden="true">
      <path d="M3 0 H90 V70 H102" pathLength="1" strokeDasharray="1"/>
     </svg>
     <button className="storyDetail" aria-label="Examine the decorative elephant" aria-haspopup="dialog" onClick={()=>dialog.current.showModal()}>
      <img src="/collection/elephant.png" loading="lazy" alt="Decorative elephant with a patterned saddle"/><span aria-hidden="true">+</span>
     </button>
    </div>
    <div className="storyHeading">
     <div className="storyKicker">The story behind our products</div>
     <h2 id="storyTitle"><span><b>Rooted in tradition.</b></span> <span><b>Connected to the world.</b></span></h2>
    </div>
    <div className="storyBody">
     <div className="storyWords">
      <p>At Sugat Traders, India’s craft traditions are visible in the details, from the stitches around a sal leaf plate to the floral patterns on a decorative bowl.</p>
      <p>We bring together natural tableware, Indian spices and traditional handicrafts for businesses around the world.</p>
     </div>
     <ul className="storyValues">{values.map(v=><li key={v}>{v}</li>)}</ul>
     <div className="storyActions">
      <button className="storyPrimary" aria-expanded={expanded} aria-controls="storyMore" onClick={()=>setExpanded(!expanded)}>{expanded?'Show less':'Discover Our Story'} <span aria-hidden="true">{expanded?'↑':'→'}</span></button>
      <button onClick={catalogue}>Explore Our Collections</button>
     </div>
     <div id="storyMore" hidden={!expanded}>
      <p>Look closely at the tableware and you’ll see two different surfaces. Fine veins run through the sal leaves. Bagasse has a lighter, finely textured finish.</p>
      <p>That attention to detail extends across the collection, from the ridges on a green cardamom pod to the raised leaves and flowers on our handicrafts.</p>
     </div>
    </div>
   </div>
   <div className="storyHold" aria-hidden="true"/>
   <div id="our-story" tabIndex="-1" aria-label="Our story"/>
  </div>
  <div className="storyReturn">
   <img className="storyTray" loading="lazy" src="/display/spices.png?v=2" alt="Indian spices arranged on the original wooden tray"/>
   <img className="storySpice" loading="lazy" src="/collection/cinnamon.png" alt="Cinnamon sticks"/>
   <img className="storySpice" loading="lazy" src="/collection/cardamom.png" alt="Green cardamom pods"/>
  </div>
  <Finale catalogue={catalogue} order={order} topic={topic}/>
  <dialog ref={dialog} className="storyDialog" aria-labelledby="craftDetailTitle" onClick={e=>{if(e.target===dialog.current)dialog.current.close()}}>
   <div><button aria-label="Close detail" onClick={()=>dialog.current.close()}>×</button>
    <img src="/collection/elephant.png" loading="lazy" alt="Close view of the elephant and its raised floral decoration"/>
    <h3 id="craftDetailTitle">Decorative elephant</h3>
    <p>A flower sits inside each diamond on the saddle. The same motif repeats around the oval base.</p>
   </div>
  </dialog>
 </section>
}
