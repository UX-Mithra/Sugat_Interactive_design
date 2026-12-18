import {visit} from './Footer'
import {products} from './products'
import React,{useState,useRef,useEffect} from 'react'
import './header.css'

const links={
 'Sal leaf tableware':'tableware','Bagasse tableware':'tableware','Herbal powders':null,
 'Indian spices':'spices',Handicrafts:'handicrafts','Our story':null,Gallery:null,Blogs:null
}
const icons={
 WhatsApp:<><path d="M4.1 16.6a9.4 9.4 0 1 1 3.5 3.5L3 21.4z"/><path fill="currentColor" stroke="none" d="M8 6.8q.8-.5 1.4.4l1.1 2.4q.2.5-1 1.7 1.1 2.4 3.8 3.6l1.4-1.5 2.9 1.4q.5 2.4-2.4 2.8-5.7-.8-8.3-7.2Q6.2 8.2 8 6.8"/></>,
 'Book a call':<><rect x="3" y="4" width="18" height="17" rx="2"/><path d="M7 2v4m10-4v4M3 9h18M9 15l2 2 4-4"/></>,
 'Enquiry list':<><rect x="4" y="3" width="16" height="19" rx="2"/><path d="M9 2h6M9 10h6m-6 4h6m-6 4h3"/></>,
 Search:<><circle cx="10.4" cy="10.4" r="7.4"/><path d="m16 16 6 6"/></>,
 Cart:<><path d="M2 3h3l3 13h12l2-9H6"/><circle cx="10" cy="20" r="1.4"/><circle cx="19" cy="20" r="1.4"/></>,
 Menu:<path d="M2 5h20M2 12h20M2 19h20"/>,
 Close:<path d="m5 5 14 14M5 19 19 5"/>
}
function Icon({name}){
 return <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">{icons[name]}</svg>
}
export default function Header(){
 const [panel,setPanel]=useState(''),[query,setQuery]=useState('')
 const root=useRef(),search=useRef(),trigger=useRef()
 useEffect(()=>{
  if(!panel)return
  if(panel==='Search')search.current.focus()
  function dismiss(e){
   if(e.key==='Escape'){setPanel('');trigger.current?.focus()}
   if(e.type==='pointerdown'&&!root.current.contains(e.target))setPanel('')
  }
  document.addEventListener('keydown',dismiss)
  document.addEventListener('pointerdown',dismiss)
  return ()=>{document.removeEventListener('keydown',dismiss);document.removeEventListener('pointerdown',dismiss)}
 },[panel])
 function choose(name,event){
  if(!panel||!event.target.closest('.navPanel'))trigger.current=event.currentTarget
  setQuery('')
  const item=products.find(p=>p.name===name)
  const pages={'Our story':'About Us','Indian spices':'Spices','Herbal powders':'Herbal powders',Gallery:'Product Catalogue',Handicrafts:'Handicrafts'}
  if(item){
   setPanel('')
   window.dispatchEvent(new CustomEvent('sugat-product',{detail:item}))
  }else if(pages[name]||['Business Inquiry','Samples & Bulk Orders','Global Buyers','Product Catalogue'].includes(name)){
   setPanel('')
   if(name==='Gallery')document.querySelector('.catTabs button').click()
   visit(pages[name]||name)
  }else if(name==='Cart'||name==='Enquiry list'){
   setPanel('');window.dispatchEvent(new Event('sugat-list'))
  }else if(links[name]==='tableware'){
   setPanel('');window.dispatchEvent(new CustomEvent('open-material',{detail:name.startsWith('Sal')?0:1}))
  }else setPanel(panel===name?'':name)
 }
 const nav=name=><button key={name} onClick={e=>choose(name,e)}>{name}</button>
 const matches=[...Object.keys(links),'Product Catalogue','Business Inquiry','Samples & Bulk Orders','Global Buyers',...products.map(p=>p.name)].filter(n=>n.toLowerCase().includes(query.trim().toLowerCase()))
 const number=import.meta.env.VITE_SUGAT_WHATSAPP?.replace(/^\+/,'')
 function contact(){
  window.dispatchEvent(new CustomEvent('sugat-contact',{detail:panel==='Book a call'?'Call request — preferred date, time and time zone':'WhatsApp contact request'}))
  setPanel('')
  requestAnimationFrame(()=>visit('Contact form'))
 }
 return <header ref={root} className="siteHeader">
  <a className="brand" href="#home" onClick={e=>{e.preventDefault();setPanel('');visit('Back to Top')}}><span className="seal" ><img alt="" src="/sugat.png"/></span><span>Sugat<b>Since 1967</b></span></a>
  <nav aria-label="Main">{Object.keys(links).map(nav)}</nav>
  <div className="tools">{Object.keys(icons).slice(0,-1).map(name=><button key={name} aria-label={name} aria-expanded={panel===name} onClick={e=>choose(name,e)}><Icon name={name}/>{name==='Book a call'&&name}</button>)}</div>
  {panel&&<div className="navPanel" role="region" aria-label={panel}>
   <div className="panelTitle">{panel}<button aria-label="Close" onClick={()=>{setPanel('');trigger.current?.focus()}}><Icon name="Close"/></button></div>
   {panel==='Menu'?Object.keys(links).concat(['WhatsApp','Book a call','Enquiry list']).map(nav):
    panel==='Search'?<><input ref={search} type="search" placeholder="Search Sugat" aria-label="Search Sugat" value={query} onChange={e=>setQuery(e.target.value)}/>{matches.length?matches.map(nav):'No matches found.'}</>:
    panel==='Blogs'?<>{nav('Our story')}{nav('Sal leaf tableware')}{nav('Indian spices')}</>:
    panel==='WhatsApp'&&/^[1-9]\d{6,14}$/.test(number||'')?<a href={'https://wa.me/'+number} target="_blank" rel="noopener noreferrer">Continue on WhatsApp ↗</a>:
    <>{panel==='Book a call'?'Include your preferred date, time and time zone in a call request. No appointment is booked here.':'Direct WhatsApp chat is unavailable. You can prepare a contact request instead.'}
     <button onClick={contact}>Prepare a request →</button></>}
  </div>}
 </header>
}
