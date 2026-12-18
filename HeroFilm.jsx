import React,{useEffect,useRef,useState} from 'react'
import gsap from 'gsap'
import {MotionPathPlugin} from 'gsap/MotionPathPlugin'
import './film.css'
gsap.registerPlugin(MotionPathPlugin)

const key='sugat-film-v1'
const reduced=()=>matchMedia('(prefers-reduced-motion: reduce)').matches
export function shouldPlay(){
 if(reduced()||window.scrollY>1||navigator.connection?.saveData)return false
 try{return !sessionStorage.getItem(key)}catch{return true}
}
function Orbit({scene}){
 const rear=useRef(),front=useRef()
 useEffect(()=>{
  const root=scene.current
  const mm=gsap.matchMedia()
  mm.add('(prefers-reduced-motion: no-preference)',()=>{
   const tl=gsap.timeline({paused:true,repeat:-1,defaults:{ease:'none'}})
   for(const svg of [rear.current,front.current]){
    const path=svg.querySelector('path')
    tl.to(svg.querySelector('circle'),{motionPath:{path},duration:7},0)
    svg.querySelectorAll('use').forEach((el,n)=>tl.to(el,{attr:{'stroke-dashoffset':(n+1)*.015-1},duration:7},0))
   }
   const sync=()=>{
    const stop=root.dataset.stage!=='hero'||root.dataset.film==='true'||root.classList.contains('paused')||document.hidden
    tl.paused(stop)
   }
   const watcher=new MutationObserver(sync)
   watcher.observe(root,{attributes:true,attributeFilter:['data-stage','class','data-film']})
   document.addEventListener('visibilitychange',sync)
   sync()
   return ()=>{watcher.disconnect();document.removeEventListener('visibilitychange',sync)}
  })
  return ()=>mm.revert()
 },[])
 return [rear,front].map((ref,i)=><svg key={i} ref={ref} className={'filmOrbit orbit'+i} viewBox="0 0 1200 240" preserveAspectRatio="none" aria-hidden="true">
  <defs><path id={'ring'+i} pathLength="1" d="M18 120 A582 106 0 1 1 1182 120 A582 106 0 1 1 18 120"/></defs>
  {Array.from({length:15},(_,n)=><use key={n} href={'#ring'+i} fill="none" stroke={n<3?'#fff4cb':'#ffd77a'} strokeWidth={n<3?2.4:1.7} strokeDasharray={'.015 .985'} strokeDashoffset={(n+1)*.015} opacity={(1-n/15)**1.7}/>)}
  <circle r="4" fill="#fff4cb"/>
 </svg>)
}

export default function HeroFilm({scene,active,setActive,paused,pause}){
 const video=useRef(),resume=useRef(false)
 const [failed,setFailed]=useState(false),[short,setShort]=useState(false),[closing,setClosing]=useState(false)
 const [src]=useState(()=>innerWidth<=850?'/hero-mobile.mp4':'/hero-film.mp4')
 const [started,setStarted]=useState(active)
 function finish(quick=false){
  resume.current=false
  video.current.pause()
  try{sessionStorage.setItem(key,'1')}catch{}
  setShort(quick);setActive(false);pause(false)
 }
 function play(){
  pause(false)
  video.current.play().catch(e=>{if(e.name!=='AbortError')finish(true)})
 }
 function replay(){
  setStarted(true);setShort(false);setClosing(false);setActive(true)
  const el=video.current
  if(!el.currentSrc)el.load()
  el.currentTime=0
  play()
 }
 useEffect(()=>{
  if(!active)return
  const el=video.current
  function skip(){if(scrollY>1)finish(true)}
  function visibility(){
   if(document.hidden){resume.current=!el.paused;el.pause()}
   else if(resume.current&&!scrollY){resume.current=false;play()}
  }
  // A stalled connection must never leave the headline over an empty player.
  const timeout=setTimeout(()=>{if(el.readyState<2)finish(true)},8000)
  const motion=matchMedia('(prefers-reduced-motion: reduce)')
  function stop(){finish(true)}
  window.addEventListener('scroll',skip,{passive:true})
  document.addEventListener('visibilitychange',visibility)
  motion.addEventListener('change',stop)
  if(scrollY>1)finish(true)
  else if(!document.hidden)play()
  else resume.current=true
  return ()=>{
   clearTimeout(timeout)
   window.removeEventListener('scroll',skip)
   document.removeEventListener('visibilitychange',visibility)
   motion.removeEventListener('change',stop)
  }
 },[active])
 return <>
  <Orbit scene={scene}/>
  <div className="filmLayer" data-short={short} data-closing={closing} aria-hidden="true">
   <video ref={video} src={src} muted playsInline preload={started?'auto':'none'} poster={started?'/hero-poster.jpg':undefined}
    onPlaying={()=>{try{sessionStorage.setItem(key,'1')}catch{}}}
    onTimeUpdate={e=>setClosing(e.currentTarget.currentTime>=17.6)}
    onEnded={()=>finish()} onError={()=>{setFailed(true);finish(true)}}>
   </video>
  </div>
  <div className="filmControls">
   {!failed&&<button title="Replay Film" aria-label="Replay Film" onClick={replay}>
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7"><path d="M4 10a8 8 0 1 1 1 7M4 4v7h7"/></svg>
   </button>}
   <button className="pause" aria-label={(paused?'Resume ':'Pause ')+(active?'film':'motion')} onClick={()=>{
    if(active&&paused)play()
    else{if(active)video.current.pause();pause(!paused)}
   }}>{paused?'▶':'Ⅱ'}</button>
  </div>
 </>
}
