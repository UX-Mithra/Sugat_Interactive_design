import React,{useLayoutEffect,useRef,useState} from 'react'
import {createRoot} from 'react-dom/client'
import gsap from 'gsap'
import {ScrollTrigger} from 'gsap/ScrollTrigger'
import {MotionPathPlugin} from 'gsap/MotionPathPlugin'
import './style.css'
gsap.registerPlugin(ScrollTrigger,MotionPathPlugin)
const names=['tableware','spices','handicrafts']
const path='M40 120 A760 110 0 1 1 1560 120 A760 110 0 1 1 40 120 Z'
function Orbit({side}){
 return <svg className={'orbit '+side} viewBox="0 0 1600 240" preserveAspectRatio="none" aria-hidden="true">
 <defs>
 <mask id={side}><rect width="1600" y={side==='front'?120:0} height="120" fill="white"/></mask>
 <filter id={'blur'+side} x="-10%" width="120%" y="-15%" height="130%"><feGaussianBlur stdDeviation="5"/></filter>
 </defs>
 <g mask={'url(#'+side+')'}>
 <g className="strand" fill="none" stroke="#fff4cb">
 <path d={path} stroke="#e9a820" strokeWidth="6" opacity=".28"/>
 <path d={path} strokeWidth="1.7"/><path d={path} transform="translate(9 5) scale(.99 .95)" opacity=".65"/>
 </g>
 {Array.from({length:36},(_,i)=><circle key={i} className="spark" fill="#fff4cb" cx={800+(754+i%6*3)*Math.cos(i*2.4)} cy={120+(98+i%7*4)*Math.sin(i*2.4)} r={i%3+.6} style={{animationDelay:-i*.31+'s'}}/>)}
 {Array.from({length:32},(_,i)=><g className="light" key={i} opacity={(1-i/32)**2}>
 <ellipse rx={i?9:25} ry={i?4:10} fill="#ffd77a" filter={i?undefined:'url(#blur'+side+')'}/>
 <ellipse rx={i?8:12} ry={i?1.6:4} fill="#fff4cb"/></g>)}
 </g></svg>
}
function Product({name}){
 return <div id={name} className="product" data-flip-id={name}>
 <div className="arrival"><div className="parallax"><div className="hover"><div className="float">
 <img src={name+'.png'} alt={name==='tableware'?'Eco-friendly plates, cups and bowls':name==='spices'?'Indian chilli, turmeric, pepper and whole spices':'Ornate brass elephant and traditional metalwork'}/>
 {name==='spices'&&['pepper0','pepper1','pepper2','chilli'].map((n,i)=><img className="accent" key={n} src={n+'.png'} alt="" style={{left:[952,991,1062,1003][i]/16.08+'%',top:[893,863,815,793][i]/9.78+'%',width:[44,38,48,365][i]/16.08+'%',animationDelay:-i+'s'}}/>)}
 </div></div></div></div></div>
}
const labels=['Sustainable Solutions','Authentic Indian Quality','Global Exports']
function Values(){
 return <div className="values">{labels.map((label,i)=><div key={label}>
 <svg viewBox="0 0 32 32" aria-hidden="true" stroke="currentColor" strokeWidth="1.45" strokeLinecap="round" strokeLinejoin="round" fill="none">
 {[<path d="M6 24C0 7 18 10 28 3Q29 30 8 25M3 29Q10 20 21 13"/>,<><circle cx="16" cy="12" r="9"/><path d="m12 12 3 3 5-6M10 19 6 29l6-2 3 3 2-9m4-2 5 10-6-2-2 3-2-6"/></>,<><circle cx="16" cy="16" r="13"/><ellipse cx="16" cy="16" rx="6" ry="13"/><path d="M3 16h26M6 8q10 5 20 0M6 24q10-5 20 0"/></>][i]}</svg>{label}</div>)}</div>
}
function Hero(){
 const scene=useRef(),scroll=useRef(),loop=useRef(),[paused,pause]=useState(false)
 useLayoutEffect(()=>{
 const mm=gsap.matchMedia()
 mm.add({reduce:'(prefers-reduced-motion: reduce)',all:'(min-width:0px)'},({conditions:{reduce}})=>{
 const q=gsap.utils.selector(scene)
 const intro=gsap.timeline({defaults:{duration:.58,ease:'power3.out'}})
 intro.from('.sky',{opacity:0},0).from('.sun,.leaf',{opacity:0},.1).from('.branch',{xPercent:-12,yPercent:-15,opacity:0},.16)
 .from('small',{opacity:0,y:8},.23).from('h1 span',{yPercent:110,stagger:.1},.31)
 .from('p,.action',{opacity:0,y:12,stagger:.07},.55).from('.base',{yPercent:22,opacity:0},.69)
 .from('.arrival',{xPercent:i=>[ -15,0,15][i],yPercent:i=>i===1?22:5,opacity:0,stagger:.1},.81)
 .from('.strand path',{strokeDasharray:3400,strokeDashoffset:3400,duration:.76},1.12)
 .from('.light,.spark',{visibility:'hidden',duration:.01},1.6).from('.values',{opacity:0,y:9},1.4)
 const orbit=loop.current=gsap.timeline({repeat:-1,paused:true})
 q('.orbit').forEach(svg=>svg.querySelectorAll('.light').forEach((el,i)=>orbit.to(el,{motionPath:{path,start:1-i*.004,end:2-i*.004,autoRotate:true},duration:7,ease:'none'},0)))
 q(".float").forEach((el,i)=>orbit.fromTo(el,{filter:"drop-shadow(0 3px 4px transparent)"},{filter:"drop-shadow(0 3px 5px #ffd77a99)",duration:.38,yoyo:true,repeat:1},[5.65,4.85,3.85][i]))
 if(reduce)intro.progress(1)
 else if(!scene.current.classList.contains('paused'))orbit.play()
 const transition=gsap.timeline({defaults:{ease:'none'},scrollTrigger:{trigger:scene.current,pin:true,start:'top top',end:'+=90%',scrub:reduce?true:.35,invalidateOnRefresh:true}})
 scroll.current=transition.scrollTrigger
 transition.to('.copy',{yPercent:reduce?0:-65,autoAlpha:0,duration:.7},0)
 .to('.values,.shadow',{opacity:0,duration:.35},0)
 .to('.base',{yPercent:reduce?0:105,opacity:0,duration:1},0)
 .to('.orbit',{scale:reduce?1:1.22,opacity:0,duration:.65},0)
 .to('.sky,.sun,.decor',{opacity:0,duration:1},0)
 .to('.decor',{yPercent:reduce?0:-18,duration:1},0)
 .to('.product',{y:()=>-innerHeight*.16,scale:reduce?1:.86,rotation:i=>reduce?0:(i-1)*2,duration:1},0)
 const moves=['.sky','.branch','.parallax','.orbit','.edge','.leaf'].flatMap((s,i)=>q(s).map(el=>({x:gsap.quickTo(el,'x',{duration:.7}),y:gsap.quickTo(el,'y',{duration:.7}),d:[3,5,8,7,14,10][i]})))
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
 <img className="sky" src="sky.png" alt=""/><div className="sun"/>
 <div className="decor"><div className="branch"><img src="branch.png" alt=""/></div>
 {[0,1,2,3].map(i=><div key={i} className={'leaf l'+i}><img src={'leaf'+i+'.png'} alt=""/></div>)}</div>
 <div className="copy"><small>INDIA TO THE WORLD</small>
 <h1><div><span>Sustainable Indian Exports</span></div><div><span>for a Global Market</span></div></h1>
 <p>Eco-friendly tableware, authentic spices, and traditional handicrafts — thoughtfully sourced from India.</p>
 <div className="action"><button onPointerMove={e=>{if(e.pointerType==='mouse'&&!paused){const b=e.currentTarget,r=b.getBoundingClientRect();b.style.translate=(e.clientX-r.left-r.width/2)*.045+'px '+(e.clientY-r.top-r.height/2)*.12+'px'}}} onPointerLeave={e=>e.currentTarget.style.translate=''} onClick={()=>window.scrollTo({top:scroll.current.end,behavior:matchMedia('(prefers-reduced-motion:reduce)').matches?'instant':'smooth'})}>Explore Our Products <span>→</span></button></div></div>
 <div className="base"><img src="platform.png" alt=""/>{names.map(n=><div key={n} className={'shadow '+n}/>)}<Values/></div>
 <Orbit side="rear"/>{names.map(n=><Product name={n} key={n}/>)}<Orbit side="front"/>
 <div className="decor">{['left','right'].map(n=><img key={n} src={n+'.png'} className={'edge '+n} alt=""/>)}</div>
 <button className="pause" aria-label={paused?'Resume motion':'Pause motion'} onClick={()=>{loop.current.paused(!paused);pause(!paused)}}>{paused?'▶':'Ⅱ'}</button>
 </main>
}
createRoot(document.getElementById('root')).render(<Hero/>)
