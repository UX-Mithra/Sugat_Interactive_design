import React,{useRef,useLayoutEffect} from 'react'
import gsap from 'gsap'
import {ScrollTrigger} from 'gsap/ScrollTrigger'
import './footer.css'

const destinations={
 'Herbal powders':'#spice-collection','Contact form':'.finalForm',Tableware:'.catTabs',Spices:'#spice-collection','Product Catalogue':'.catTabs',
 'About Us':'#our-story','Samples & Bulk Orders':'#orders','Global Buyers':'#global-buyers',
 'Business Inquiry':'#business-inquiry','Back to Top':'.brand'
}
let lastFocus
export function visit(label){
 if(lastFocus)window.removeEventListener('scrollend',lastFocus)
 if(label==='Handicrafts')return window.dispatchEvent(new Event('open-crafts'))
 if(label==='Materials & Sustainability')return window.dispatchEvent(new CustomEvent('open-material',{detail:document.querySelector('main').dataset.material==='bagasse'?1:0}))
 const target=document.querySelector(destinations[label])
 if(label==='Tableware')target.querySelectorAll('button')[1].click()
 const behavior=matchMedia('(prefers-reduced-motion: reduce)').matches?'instant':'smooth'
 const focus=()=>{
  const el=label==='Herbal powders'?target.querySelector('.spiceLinks button:last-child'):target.matches('.catTabs')?target.querySelector('[aria-pressed=true]'):target
  if(!el.matches('a,button'))el.tabIndex=-1
  el.focus({preventScroll:true})
 }
 lastFocus=focus
 if(behavior==='smooth')window.addEventListener('scrollend',focus,{once:true})
 else requestAnimationFrame(()=>requestAnimationFrame(focus))
 if(label==='Back to Top')window.scrollTo({top:0,behavior})
 else if(label==='Herbal powders'&&innerWidth<=850)target.querySelector('.spiceLinks').scrollIntoView({behavior,block:'end'})
 else target.scrollIntoView({behavior,block:'start'})
}

function Links({title,items}){
 return <nav aria-label={title}><h4>{title}</h4>{items.map(item=><button className="footLink" key={item} onClick={()=>visit(item)}>{item}</button>)}</nav>
}
export default function Footer(){
 const ref=useRef()
 useLayoutEffect(()=>{
  const el=ref.current,mm=gsap.matchMedia()
  mm.add('(prefers-reduced-motion: no-preference)',()=>{
   const timeline=gsap.timeline({defaults:{ease:'none'},scrollTrigger:{
    trigger:el,start:'top bottom',end:()=>'+='+Math.min(innerHeight*.91,el.offsetHeight*.74),scrub:true
   }})
   timeline.from('.footBeam',{scaleX:0,duration:.48},0)
    .fromTo('.footBeam i',{opacity:1},{opacity:0,duration:.12},.37)
    .from(el,{'--shade':'#142c1d',duration:.46},0)
    .from('.footCols > *',{y:15,opacity:0,stagger:.045,duration:.19},.19)

   const closing=gsap.timeline({defaults:{ease:'none'},scrollTrigger:{
    trigger:el,start:()=> 'bottom bottom+='+Math.min(innerHeight*.42,el.offsetHeight*.5),end:'bottom bottom',scrub:true
   }})
    .from('.footBase',{opacity:0,y:7,duration:.24},.56)
   const ro=new ResizeObserver(()=>{timeline.scrollTrigger.refresh();closing.scrollTrigger.refresh()})
   ro.observe(document.body)
   return ()=>ro.disconnect()
  },el)
  return ()=>mm.revert()
 },[])
 return <footer ref={ref} role="contentinfo" className="siteFoot">
  <div className="footBeam" aria-hidden="true"><svg width="100%" height="2"><path stroke="#e9a820" d="M0 1 H10000"/></svg><i/></div>
  <div className="footCols">
   <div className="footBrand"><span className="seal"><img src="/sugat.png" alt="Sugat Traders"/></span>
    <div>Connecting international businesses with thoughtfully sourced Indian tableware, authentic spices and traditional handicrafts.</div>
   </div>
   <Links title="Explore products" items={['Tableware','Spices','Handicrafts','Product Catalogue']}/>
   <Links title="Business information" items={['About Us','Materials & Sustainability','Samples & Bulk Orders','Global Buyers','Business Inquiry']}/>
   <div><h4>Get in touch</h4><div className="footClose">Rooted in India.<br/>Connected to the world.</div>
    <button className="footAct" onClick={()=>visit('Business Inquiry')}>Let’s Do Business <span>→</span></button>
   </div>
  </div>
  <div className="footBase">© {new Date().getFullYear()} Sugat Traders. All rights reserved.
   <button aria-label="Back to Top" onClick={()=>visit('Back to Top')}><span>Back to Top</span><b>↑</b></button>
  </div>
 </footer>
}
