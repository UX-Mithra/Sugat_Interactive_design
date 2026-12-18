import HeroFilm,{shouldPlay} from './HeroFilm'
import Catalogue from './Catalogue.jsx'
import Materials from './Materials.jsx'
import Header from "./Header"
import background from './source/scene.png'

import React,{useLayoutEffect,useRef,useState} from 'react'
import {createRoot} from 'react-dom/client'
import gsap from 'gsap'
import {ScrollTrigger} from 'gsap/ScrollTrigger'
import './style.css'
import './discovery.css'
import Discovery from './Discovery.jsx'
import {CraftArt, Showcase, useCraft, artSource} from './Craft.jsx'
import {journey} from './journey.js'
gsap.registerPlugin(ScrollTrigger)
const names=['tableware','spices','handicrafts']
const captions={tableware:'Natural Dining', spices:'Indian Flavours', handicrafts:'Artisan Craft'}
const masks=new WeakMap()
const craftPixels=new Image()
craftPixels.src=artSource
// Ignore transparent padding, especially between the two groups of brassware.
function productAt(root,x,y){
 for(const img of root.querySelectorAll('#spices .item,#tableware .item,#handicrafts .item')){
  const rect=img.getBoundingClientRect()
  const source=img.tagName==="svg"?craftPixels:img
  if(!source.naturalWidth||x<rect.left||x>=rect.right||y<rect.top||y>=rect.bottom)continue
  if(!masks.has(img)){
   const canvas=document.createElement('canvas')
   canvas.width=256
   canvas.height=128
   const ctx=canvas.getContext('2d')
   ctx.drawImage(source,0,0,256,128)
   masks.set(img,ctx.getImageData(0,0,256,128).data)
  }
  const col=Math.floor((x-rect.left)*256/rect.width)
  const row=Math.floor((y-rect.top)*128/rect.height)
  if(masks.get(img)[4*(row*256+col)+3]>35)return img.closest('.product').id
 }
 return null
}
function Product({name,active,select,craft}){
 return <div id={name} className="product" data-flip-id={name} data-active={active===name} tabIndex={0} role="group" aria-label={name+' — '+captions[name]}
 onFocus={()=>select(name)} onBlur={()=>select(null)}>
 <div className="arrival"><div className="parallax"><div className="hover"><div className="float">
 {name==="handicrafts"?<CraftArt {...craft}/>:<img className="item" src={'display/'+name+'.png?v=2'} alt={name==='tableware'?'Eco-friendly plates, cups and bowls':'Indian chilli, turmeric, pepper and whole spices'}/>}

 {name==='tableware'&&<><img className="materialProduct salProduct" src="/display/sal-leaf.png" alt="Sal leaf plates, bowls, cups and rectangular trays"/><img className="materialProduct bagasseProduct" src="/display/bagasse.png" alt="Bagasse plates, cups, bowls, compartment trays and takeaway containers"/></>}
 <div className="caption" aria-hidden="true"><span>{captions[name]}</span><strong>{name}</strong></div>
 </div></div></div></div></div>
}
const labels=['Sustainable Solutions','Authentic Indian Quality','Global Exports']
function Values(){
 return <div className="values">{labels.map((label,i)=><div key={label}>
 <svg viewBox="0 0 32 32" aria-hidden="true" stroke="currentColor" strokeWidth="1.45" strokeLinecap="round" strokeLinejoin="round" fill="none">
 {[<path d="M6 24C0 7 18 10 28 3Q29 30 8 25M3 29Q10 20 21 13"/>,<><circle cx="16" cy="12" r="9"/><path d="m12 12 3 3 5-6M10 19 6 29l6-2 3 3 2-9m4-2 5 10-6-2-2 3-2-6"/></>,<><circle cx="16" cy="16" r="13"/><ellipse cx="16" cy="16" rx="6" ry="13"/><path d="M3 16h26M6 8q10 5 20 0M6 24q10-5 20 0"/></>][i]}</svg>{label}</div>)}</div>
}
function Hero(){
 const craft=useCraft()
 const [film,setFilm]=useState(shouldPlay)
 const [active,select]=useState(null)
 const scene=useRef(),scroll=useRef(),[paused,pause]=useState(false)
 useLayoutEffect(()=>{
 const mm=gsap.matchMedia()
 mm.add({reduce:'(prefers-reduced-motion: reduce)',all:'(min-width:0px)'},({conditions:{reduce}})=>{
 const q=gsap.utils.selector(scene)

 const intro=gsap.timeline({defaults:{duration:.58,ease:'power3.out'}})
 intro
 .from('.leaves',{opacity:0},.3)
 .from('small',{opacity:0,y:8},.23).from('h1 span',{yPercent:110,stagger:.1},.31)
 .from('p:not(.nature p),.action',{opacity:0,y:12,stagger:.07},.55).from('.shadow',{opacity:0},.82)
 .from('.arrival',{xPercent:i=>[ -15,0,15][i],yPercent:i=>i===1?22:5,opacity:0,stagger:.1},.81)
 .from('.values',{opacity:0,y:9},1.4)
 if(reduce)intro.progress(1)
 const cleanup=journey(scene.current,scroll,reduce,select,intro)
 const moves=q('.parallax').map(el=>({x:gsap.quickTo(el,'x',{duration:.7}),y:gsap.quickTo(el,'y',{duration:.7}),d:3}))
 function move(e){
 if(root.dataset.film==='true'||root.dataset.stage!=='hero'||reduce||e.pointerType==='touch'||scene.current.classList.contains('paused'))return
 const reset=e.type==='pointerleave'
 moves.forEach(({x,y,d},i)=>{
 if(!reset && root.dataset.active && root.dataset.active!==names[i])return
 x(reset?0:(e.clientX/innerWidth*2-1)*d);y(reset?0:(e.clientY/innerHeight*2-1)*d)})
 }
 const root=scene.current
 root.addEventListener('pointermove',move);root.addEventListener('pointerleave',move)
 return ()=>{cleanup();root.removeEventListener('pointermove',move);root.removeEventListener('pointerleave',move)}
 },scene)
 return ()=>mm.revert()
 },[])
 function inspect(e){
  if(film||scene.current.dataset.stage!=='hero')return
  if(e.target.closest('button'))return select(null)
  if(active && e.pointerType!=='touch'){
   const badge=scene.current.querySelector('#'+active+' .caption').getBoundingClientRect()
   if(e.clientX>=badge.left && e.clientX<=badge.right && e.clientY>=badge.top && e.clientY<=badge.bottom)return
  }
  const name=productAt(scene.current,e.clientX,e.clientY)
  select(e.pointerType==='touch' && name===active?null:name)
 }
 return <><div className="journey"><main ref={scene} data-film={film} data-active={active||undefined}
 onPointerMove={e=>{if(e.pointerType!=='touch')inspect(e)}}
 onPointerDown={e=>{if(e.pointerType==='touch')inspect(e)}}
 onPointerLeave={e=>{if(e.pointerType!=='touch')select(null)}}
 onKeyDown={e=>{if(e.key==='Escape')select(null)}} className={paused?'paused':''}>
 <img className="backdrop" src={background} alt=""/>
 <div className="leaves" aria-hidden="true">{[1,2,3,2,1,3].map((asset,i)=><img key={i} className={'leaf leaf'+(i+1)} src={'display/leaf'+asset+'.png'} alt=""/>)}</div>
 <div className="copy"><small>INDIA TO THE WORLD</small>
 <h1><div><span>Sustainable Indian Exports</span></div><div><span>for a Global Market</span></div></h1>
 <p>Eco-friendly tableware, authentic spices, and traditional handicrafts — thoughtfully sourced from India.</p>
 <div className="action"><button onPointerMove={e=>{if(e.pointerType==='mouse'&&!paused){const b=e.currentTarget,r=b.getBoundingClientRect();b.style.translate=(e.clientX-r.left-r.width/2)*.045+'px '+(e.clientY-r.top-r.height/2)*.12+'px'}}} onPointerLeave={e=>e.currentTarget.style.translate=''} onClick={e=>scroll.current.open(e.detail===0)}>Explore Our Products <span>→</span></button></div></div>
 <div className="base">{names.map(n=><div key={n} data-active={active===n} className={'shadow '+n}/>)}<Values/></div>
 {names.map(n=><Product craft={craft} active={active} select={select} name={n} key={n}/>)}

 <HeroFilm scene={scene} active={film} setActive={setFilm} paused={paused} pause={pause}/>
 <Discovery controller={scroll}/>
 <Showcase craft={craft} controller={scroll}/>
 <Materials controller={scroll} scene={scene}/>
 {craft.modal}
 </main></div><Catalogue controller={scroll}/></>
}
createRoot(document.getElementById('root')).render(<><Header/><Hero/></>)
