import Story from './Story'
import React,{useLayoutEffect,useRef,useState} from 'react'
import gsap from 'gsap'
import {ScrollTrigger} from 'gsap/ScrollTrigger'
import './buyers.css'

gsap.registerPlugin(ScrollTrigger)
const topics=[
 ['Wholesale & bulk orders','Choose tableware, spices or handicrafts and enter the quantity you need. Ask for pricing and the minimum order for your selection.'],
 ['Product samples','Select a product and tell us how many samples you’d like to review. Include the size or material you want to compare.'],
 ['Product sourcing','Explore sal leaf and bagasse tableware, whole and ground spices, and decorative handicrafts. Tell us which products you’re looking for.'],
 ['Quality & packaging','Share your specifications and packing requirements. Ask which options are available for your product and order volume.'],
 ['International inquiries','Include your destination country and any documentation or delivery requirements so you can discuss them with Sugat Traders.'],
 ['Business partnerships','Importers, distributors, wholesalers and retailers can introduce their business, market and product interests.']
]

function useBuyerMotion(root,orders){
 useLayoutEffect(()=>{
  const section=root.current,order=orders.current
  const media=gsap.matchMedia()
  media.add('(prefers-reduced-motion: no-preference)',()=>{
   const q=gsap.utils.selector(section)
   const outro=q('.buyerPhotography')[0]
   const light=q('.buyerLight')[0],sweep=q('.buyerSweep')[0]
   const reveal=gsap.timeline({paused:true,defaults:{ease:'power2.out'}})
    .from('.buyerKicker',{opacity:0,y:12,duration:.16},.32)
    .from('.buyerIntro h2 b',{yPercent:112,duration:.25,stagger:.055},.37)
    .from('.buyerIntro p',{opacity:0,y:20,duration:.21},.53)
    .from('.buyerActions',{opacity:0,y:15,duration:.2},.64)
    .from('.buyerDivider',{scaleX:0,stagger:.038,duration:.25},.43)
    .from('.buyerRowInner',{clipPath:'inset(0 0 100% 0)',duration:.22,stagger:.038},.5)
    .from('.buyerRail path',{scaleX:0,transformOrigin:'left center',duration:.32,ease:'none'},.68)
    .fromTo('.buyerPoint',{left:'0%'},{left:'100%',duration:.32,ease:'none'},.68)
    .from('.buyerSteps button',{opacity:0,y:5,duration:.1,stagger:.11},.68)
   const clamp=gsap.utils.clamp(0,1)
   const ease=gsap.parseEase('power1.inOut')
   const controls=order.querySelectorAll('.orderPanel,.orderIntro,.orderCaption')
   function render(){
    const top=section.getBoundingClientRect().top
    const h=innerHeight-document.querySelector('.siteHeader').offsetHeight
    const p=clamp((innerHeight-top)/h)
    const compact=innerWidth<=900
    reveal.progress(compact?clamp(p*1.42):clamp(p*1.15))
    const focus=ease(clamp(p/.35))
    controls.forEach(el=>el.style.filter=p&&!compact?'opacity('+(1-focus*.72)+')':'')
    const sweepTime=clamp(p/.39)
    sweep.style.opacity=compact?0:Math.sin(sweepTime*Math.PI)
    sweep.style.bottom='calc(100% + '+(h*.54*(1-ease(sweepTime)))+'px)'
    sweep.style.transform='scaleX('+(.15+sweepTime*.85)+')'
    sweep.style.setProperty('--point',sweepTime*100+'%')
    const spread=ease(clamp((p+.1)/.48))
    light.style.transform='scaleX('+spread+')'
    light.style.setProperty('--point',clamp(p/.5)*100+'%')
    light.style.opacity=1-ease(clamp((p-.52)/.25))
    section.style.setProperty('--edge',(compact?0:14)*Math.sin(Math.PI*clamp(p/.79))+'svh')
   }
   const entrance=ScrollTrigger.create({trigger:section,start:'top bottom',end:'top top',onUpdate:render,onRefresh:render})
   const finish=gsap.timeline({scrollTrigger:{trigger:outro,start:'top bottom',end:'bottom bottom',scrub:true}})
    .from('.buyerPhotoMain',{clipPath:'inset(16% 32% 16% 32% round 180px)',duration:1,ease:'power1.inOut'},0)
    .from('.buyerPhotoSmall',{clipPath:'inset(100% 0 0 0)',y:38,duration:.6},.4)
    .from(outro,{'--green':0,duration:1,ease:'none'},0)
   const observer=new ResizeObserver(()=>{entrance.refresh();finish.scrollTrigger.refresh()})
   ;[order,section,document.querySelector('.catGrid'),document.querySelector('.journey')].forEach(el=>observer.observe(el))
   render()
   return ()=>{
    observer.disconnect()
    controls.forEach(el=>el.style.filter='')
    sweep.removeAttribute('style')
    section.style.removeProperty('--edge')
    light.removeAttribute('style')
   }
  },section)
  return ()=>media.revert()
 },[])
}

export default function Buyers({inquire,orders,order}){
 const root=useRef()
 const [active,setActive]=useState(0)
 const [picked,setPicked]=useState(false)
 useBuyerMotion(root,orders)
 const ask=()=>{
  setPicked(true)
  window.dispatchEvent(new CustomEvent('sugat-contact',{detail:topics[active]?.[0]||'Business inquiry'}))
  requestAnimationFrame(()=>visit('.finalForm','input'))
 }
 function visit(selector,focus){
  const target=document.querySelector(selector)
  target.querySelector(focus).focus({preventScroll:true})
  target.scrollIntoView({behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'instant':'smooth'})
 }
 const catalogue=()=>visit('.catTabs','[aria-pressed=true]')
 return <section id="global-buyers" className="buyers" ref={root} aria-labelledby="buyerTitle">
  <div className="buyerLight" aria-hidden="true"/><div className="buyerSweep" aria-hidden="true"/>
  <div className="buyerStage">
   <div className="buyerPage">
    <div className="buyerIntro">
     <div className="buyerKicker">Built for global business</div>
     <h2 id="buyerTitle"><span><b>Rooted in India.</b></span> <span><b>Ready for the world.</b></span></h2>
     <p>Discover product sourcing and wholesale opportunities designed around the requirements of international businesses.</p>
     <div className="buyerActions">
      <button className="buyerPrimary" onClick={ask}>Let’s Do Business <span>→</span></button>
      <button className="buyerLink" onClick={catalogue}>Explore Our Catalogue</button>
     </div>
    </div>
    <div className="buyerList">
     {topics.map(([name,copy],i)=><div className="buyerRow" key={name} data-open={active===i}>
      <i className="buyerDivider"/>
      <div className="buyerRowInner">
       <h3><button id={'topic'+i} aria-expanded={active===i} aria-controls={'answer'+i} onClick={()=>{setPicked(true);setActive(active===i?-1:i)}}>
        <span>0{i+1}</span><strong>{name}</strong><i aria-hidden="true"/>
       </button></h3>
       <div className="buyerAnswer" id={'answer'+i} role="region" aria-labelledby={'topic'+i} inert={active!==i}>
        <div><p>{copy}</p>
         {i===5&&<button className="buyerLink" onClick={ask}>Discuss a partnership →</button>}
        </div>
       </div>
      </div>
     </div>)}
     <i className="buyerDivider"/>
    </div>
    <nav className="buyerSteps" aria-label="Buyer inquiry steps">
     <svg className="buyerRail" viewBox="0 -4 100 8" preserveAspectRatio="none" aria-hidden="true"><path d="M0 0 H100" vectorEffect="non-scaling-stroke"/></svg><i className="buyerPoint" aria-hidden="true"/>
     <button onClick={catalogue}>Select a product</button>
     <button onClick={()=>visit('#orders','.orderPick select')}>Choose order details</button>
     <button onClick={ask}>Prepare an inquiry</button>
    </nav>
   </div>
  </div>
  <Story catalogue={catalogue} order={order} topic={picked?topics[active]?.[0]:''}>
  <div className="buyerPhotography">
   <img className="buyerPhotoMain" src="/buyers/packing.png" loading="lazy" alt="Two people packing sal leaf and bagasse tableware alongside spices and handicrafts"/>
   <img className="buyerPhotoSmall" src="/buyers/collection.png" loading="lazy" alt="Wrapped tableware, spice pouches and decorative pieces arranged beside cartons"/>
  </div>
  </Story>
 </section>
}
