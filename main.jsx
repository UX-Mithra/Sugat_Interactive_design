import background from './source/scene.png'

import React,{useLayoutEffect,useRef,useState} from 'react'
import {createRoot} from 'react-dom/client'
import gsap from 'gsap'
import {ScrollTrigger} from 'gsap/ScrollTrigger'
import './style.css'
gsap.registerPlugin(ScrollTrigger)
const names=['tableware','spices','handicrafts']
function Product({name}){
 return <div id={name} className="product" data-flip-id={name}>
 <div className="arrival"><div className="parallax"><div className="hover"><div className="float">
 {name==='handicrafts' && <img className="jars" src="display/jars.png" alt=""/>}
 <img className="item" src={'display/'+name+'.png'} alt={name==='tableware'?'Eco-friendly plates, cups and bowls':name==='spices'?'Indian chilli, turmeric, pepper and whole spices':'Ornate brass elephant and traditional metalwork'}/>

 </div></div></div></div></div>
}
const labels=['Sustainable Solutions','Authentic Indian Quality','Global Exports']
function Values(){
 return <div className="values">{labels.map((label,i)=><div key={label}>
 <svg viewBox="0 0 32 32" aria-hidden="true" stroke="currentColor" strokeWidth="1.45" strokeLinecap="round" strokeLinejoin="round" fill="none">
 {[<path d="M6 24C0 7 18 10 28 3Q29 30 8 25M3 29Q10 20 21 13"/>,<><circle cx="16" cy="12" r="9"/><path d="m12 12 3 3 5-6M10 19 6 29l6-2 3 3 2-9m4-2 5 10-6-2-2 3-2-6"/></>,<><circle cx="16" cy="16" r="13"/><ellipse cx="16" cy="16" rx="6" ry="13"/><path d="M3 16h26M6 8q10 5 20 0M6 24q10-5 20 0"/></>][i]}</svg>{label}</div>)}</div>
}
function Hero(){
 const scene=useRef(),scroll=useRef(),[paused,pause]=useState(false)
 useLayoutEffect(()=>{
 const mm=gsap.matchMedia()
 mm.add({reduce:'(prefers-reduced-motion: reduce)',all:'(min-width:0px)'},({conditions:{reduce}})=>{
 const q=gsap.utils.selector(scene)
 gsap.set(".product",{xPercent:-50})
 const intro=gsap.timeline({defaults:{duration:.58,ease:'power3.out'}})
 intro
 .from('.leaves',{opacity:0},.3)
 .from('small',{opacity:0,y:8},.23).from('h1 span',{yPercent:110,stagger:.1},.31)
 .from('p,.action',{opacity:0,y:12,stagger:.07},.55).from('.shadow',{opacity:0},.82)
 .from('.arrival',{xPercent:i=>[ -15,0,15][i],yPercent:i=>i===1?22:5,opacity:0,stagger:.1},.81)
 .from('.values',{opacity:0,y:9},1.4)
 if(reduce)intro.progress(1)
 const transition=gsap.timeline({defaults:{ease:'none'},scrollTrigger:{trigger:scene.current,pin:true,start:'top top',end:'+=90%',scrub:reduce?true:.35,invalidateOnRefresh:true}})
 scroll.current=transition.scrollTrigger
 transition.to('.copy',{yPercent:reduce?0:-65,autoAlpha:0,duration:.7},0)
 .fromTo('.values,.shadow',{opacity:1},{opacity:0,duration:.35,immediateRender:false},0)

 .fromTo('.backdrop,.leaves',{opacity:1},{opacity:0,duration:1,immediateRender:false},0)

 .to('.jars',{xPercent:reduce?0:188,duration:1},0)
 .to('.product',{y:()=>-innerHeight*.16,scale:reduce?1:.86,rotation:i=>reduce?0:(i-1)*2,duration:1},0)
 const moves=q('.parallax').map(el=>({x:gsap.quickTo(el,'x',{duration:.7}),y:gsap.quickTo(el,'y',{duration:.7}),d:3}))
 function move(e){
 if(reduce||e.pointerType==='touch'||scene.current.classList.contains('paused'))return
 const reset=e.type==='pointerleave'
 moves.forEach(({x,y,d})=>{x(reset?0:(e.clientX/innerWidth*2-1)*d);y(reset?0:(e.clientY/innerHeight*2-1)*d)})
 }
 const root=scene.current
 root.addEventListener('pointermove',move);root.addEventListener('pointerleave',move)
 return ()=>{root.removeEventListener('pointermove',move);root.removeEventListener('pointerleave',move)}
 },scene)
 return ()=>mm.revert()
 },[])
 return <main ref={scene} className={paused?'paused':''}>
 <img className="backdrop" src={background} alt=""/>
 <div className="leaves" aria-hidden="true">{[1,2,3,2,1,3].map((asset,i)=><img key={i} className={'leaf leaf'+(i+1)} src={'display/leaf'+asset+'.png'} alt=""/>)}</div>
 <div className="copy"><small>INDIA TO THE WORLD</small>
 <h1><div><span>Sustainable Indian Exports</span></div><div><span>for a Global Market</span></div></h1>
 <p>Eco-friendly tableware, authentic spices, and traditional handicrafts — thoughtfully sourced from India.</p>
 <div className="action"><button onPointerMove={e=>{if(e.pointerType==='mouse'&&!paused){const b=e.currentTarget,r=b.getBoundingClientRect();b.style.translate=(e.clientX-r.left-r.width/2)*.045+'px '+(e.clientY-r.top-r.height/2)*.12+'px'}}} onPointerLeave={e=>e.currentTarget.style.translate=''} onClick={()=>window.scrollTo({top:scroll.current.end,behavior:matchMedia('(prefers-reduced-motion:reduce)').matches?'instant':'smooth'})}>Explore Our Products <span>→</span></button></div></div>
 <div className="base">{names.map(n=><div key={n} className={'shadow '+n}/>)}<Values/></div>
 {names.map(n=><Product name={n} key={n}/>)}

 <button className="pause" aria-label={paused?'Resume motion':'Pause motion'} onClick={()=>{pause(!paused)}}>{paused?'▶':'Ⅱ'}</button>
 </main>
}
createRoot(document.getElementById('root')).render(<Hero/>)
