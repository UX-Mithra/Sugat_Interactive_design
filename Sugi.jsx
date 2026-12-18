import React,{useEffect,useLayoutEffect,useRef,useState} from 'react'
import {createPortal} from 'react-dom'
import gsap from 'gsap'
import {products,categories} from './products'
import {visit} from './Footer'
import './sugi.css'

const groups=categories.slice(1)
const home='Explore Our Products',sample='Request a Sample',bulk='Wholesale & Bulk Orders',quote='Get a Business Quote'
const actions=[home,sample,bulk,quote]
const number=import.meta.env.VITE_SUGAT_WHATSAPP?.replace(/^\+/,'')
const whatsapp=/^[1-9]\d{6,14}$/.test(number||'')
const reduced=()=>matchMedia('(prefers-reduced-motion: reduce)').matches
const find=name=>products.find(p=>p.name.toLowerCase()===name?.toLowerCase())
const prompts={
 category:'Which collection interests you?',name:'Which product are you interested in?',
 variation:'Which material, size or variation would you prefer?',
 amount:'What quantity do you need?',country:'Which country or region is your business in?',
 notes:'Any other requirements, such as packaging preferences?'
}
const welcome="Namaste! I’m Sugi, your virtual assistant at Sugat Traders. I can help you explore Indian tableware, spices and handicrafts, request samples or prepare a wholesale inquiry."
function context(){
 const stage=document.querySelector('main').dataset.stage
 if(stage!=='catalogue')return ({
  hero:'Welcome! Discover our collections from India.',cards:'Which collection would you like to explore?',
  craft:'Interested in Indian handicrafts?',materials:'Would you like to compare sal leaf and bagasse?',
  size:'Need help choosing a plate size?',nature:'Have questions about our materials or sourcing?'
 })[stage]||'How can I assist you today?'
 return [
 ['.siteFoot','Still have questions? I’m happy to help.'],['.finalInquiry','Need help completing your inquiry?'],
 ['.spiceShow','Looking for a particular spice?'],['.story','Would you like to know more about Sugat Traders?'],
 ['.buyers','Let’s explore your international business requirements.'],['.orders','Need help with samples or wholesale quantities?']
 ].find(([selector])=>document.querySelector(selector).getBoundingClientRect().top<innerHeight*.62)?.[1]||'Found something you like? I can help with product information.'
}

function SugiCharacter(){return <img src="/sugi.png" alt="" draggable="false"/>}
function SugiLauncher({open,launcher}){
 const [greet,setGreet]=useState(false),[ready,setReady]=useState(false)
 useEffect(()=>{
  const start=setTimeout(()=>{setReady(true);setGreet(scrollY<100)},2400)
  const end=setTimeout(()=>setGreet(false),8200)
  function hide(){setGreet(false)}
  window.addEventListener('scroll',hide,{passive:true})
  return ()=>{clearTimeout(start);clearTimeout(end);window.removeEventListener('scroll',hide)}
 },[])
 useEffect(()=>{
  if(!ready)return
  const el=launcher.current
  if(!reduced())gsap.from(el,{autoAlpha:0,y:22,duration:.55,ease:'back.out(1.4)'})
  // Observe the launcher's footprint without forcing hit tests on every frame.
  let observer
  function observeControls(){
   observer?.disconnect()
   const nearby=new Set()
   const margin=(size,keep)=>-Math.max(0,size-keep)+'px'
   observer=new IntersectionObserver(entries=>{
    for(const entry of entries){
     if(entry.isIntersecting)nearby.add(entry.target)
     else nearby.delete(entry.target)
    }
    el.parentElement.classList.toggle('sugiCompact',nearby.size>0)
   },{rootMargin:margin(innerHeight,125)+' 0px 0px '+margin(innerWidth,105)})
   for(const control of document.querySelectorAll('#root :is(button:not(.pause),input,textarea,select,a)'))observer.observe(control)
  }
  observeControls()
  window.addEventListener('resize',observeControls)
  return ()=>{observer.disconnect();window.removeEventListener('resize',observeControls)}
 },[ready])
 return <div className="sugiDock" hidden={!ready}>
  <button className="sugiLaunch" aria-label="Chat with Sugi" aria-haspopup="dialog" ref={launcher} onClick={()=>{setGreet(false);open()}}>
   <SugiCharacter/>{!greet&&<span>Need help? Chat with Sugi.</span>}
  </button>
  {greet&&<div className="sugiHi">Namaste! I’m Sugi.<br/>How can I help you today?<button aria-label="Dismiss greeting" onClick={()=>setGreet(false)}>×</button></div>}
 </div>
}

function QuickActions({choices,choose}){
 return <div className="sugiOptions">{choices.map(label=><button key={label} onClick={()=>choose(label)}>{label}</button>)}</div>
}
function ProductMessageCard({group,onPick,go}){
 return <div className="sugiCard"><img alt="" src={'/display/'+group.toLowerCase()+'.png?v=2'}/>
  <strong>{group}</strong>
  <button onClick={()=>go(group)}>Explore Collection ↗</button>
  <button onClick={()=>onPick(group)}>{group==='Tableware'?'View Available Materials':group==='Spices'?'View Available Products':'Discover Product Categories'}</button>
  <button onClick={()=>onPick(group,group==='Tableware'?sample:group==='Spices'?quote:'General Business Inquiry')}>{group==='Tableware'?sample:group==='Spices'?'Request a Quote':'Business Inquiry'}</button>
 </div>
}
function InquirySummary({draft,edit,apply,handoff}){
 return <div className="sugiReview"><strong>{draft.kind}</strong>
  {Object.keys(prompts).map(key=><button key={key} onClick={()=>edit(key)}><span>{key==='name'?'Product':key}</span>{draft[key]||'Add'} {key==='amount'&&draft.amount?draft.unit:''} ↗</button>)}
  <button aria-label="Continue to Business Inquiry" className="sugiPrimary" onClick={apply}>Continue to Business Inquiry →</button>
  {whatsapp&&<button onClick={handoff}>Connect on WhatsApp</button>}
 </div>
}
function WhatsAppHandoff({draft,back}){
 const [text,setText]=useState(['Hello Sugat Traders,','I would like to discuss my business requirements.',draft?.kind,draft?.category,draft?.name,draft?.variation,draft?.amount&&draft.amount+' '+draft.unit,draft?.country,draft?.notes].filter(Boolean).join('\n'))
 return <div className="sugiReview">Review what you’ll share with the team. You decide when to send it in WhatsApp.
  <textarea aria-label="WhatsApp message" rows="6" value={text} onChange={e=>setText(e.target.value)}/>
  {text.trim()&&<a href={'https://wa.me/'+number+'?text='+encodeURIComponent(text)} target="_blank" rel="noopener noreferrer">Continue on WhatsApp ↗</a>}
  <button onClick={back}>Stay with Sugi</button>
 </div>
}
function ChatMessage({msg}){
 return <div className={msg.user?'sugiUser':'sugiReply'}>{!msg.user&&<SugiCharacter/>}<div>{msg.text}</div></div>
}
function ChatPanel({open,close,paused,setPaused,data,setData,order,spice,fromOrder}){
 const panel=useRef(),log=useRef(),input=useRef()
 const [history,setHistory]=useState([]),[mode,setMode]=useState('menu'),[draft,setDraft]=useState({}),[text,setText]=useState(''),[handoff,setHandoff]=useState(false)
 const [hint,setHint]=useState('')
 const seeds=[data.name&&data,(order.configured||order.selected)&&fromOrder(order),order.plateRequest&&fromOrder(order.plateRequest),spice&&{name:spice.name,unit:'kg',kind:'Request a Quote'}].filter((seed,i,all)=>seed&&all.findIndex(x=>x?.name===seed.name&&x?.variation===seed.variation&&x?.amount===seed.amount)===i)
 useLayoutEffect(()=>{
  const node=panel.current
  if(!open)return
  setHint(context())
  gsap.set(node,{clearProps:"transform,opacity"})
  node.showModal()
  if(!reduced())gsap.from(node,{scale:.94,y:26,opacity:0,duration:.32,ease:'power2.out'})
  function resize(){
   const v=window.visualViewport
   node.style.setProperty('--vh',(v?.height||innerHeight)+'px')
   node.style.setProperty('--lift',Math.max(0,innerHeight-(v?.height||innerHeight)-(v?.offsetTop||0))+'px')
  }
  resize()
  window.visualViewport?.addEventListener('resize',resize)
  return ()=>window.visualViewport?.removeEventListener('resize',resize)
 },[open])
 useLayoutEffect(()=>{
  if(!panel.current.open||!open)return
  const el=log.current
  el.scrollTop=history.length||handoff?Math.min(el.scrollHeight,el.querySelector('.sugiLatest')?.offsetTop||0):0
 },[history,handoff,mode,open])
 function hide(target){
  const node=panel.current
  function finish(){node.close();close(target)}
  if(reduced())finish()
  else gsap.to(node,{scale:.94,y:14,opacity:0,duration:.17,onComplete:finish})
 }
 function respond(user,response,next='menu'){
  setHistory(prev=>[...prev,...user?[{user:true,text:user}]:[],{text:response}])
  setMode(next);setHandoff(false)
 }
 function review(obj,label){
  setDraft(obj)
  respond(label,'Review your requirements. Select any line to edit it. Nothing has been sent.','review')
 }
 function start(action,category='',name=''){
  const kind=action===bulk?'Wholesale Order':action===quote?'Request a Quote':action
  const step=name?'variation':category||action===sample?'name':'category'
  setDraft({kind,category,name,unit:category==='Spices'?'kg':'pieces'})
  respond([action,category,name].filter(Boolean).join(' · '),(action===bulk?'I’d be happy to help you explore wholesale purchasing options. ':'')+prompts[step],step)
 }
 function browse(category,action){
  if(action)return start(action,category)
  setDraft({category})
  respond(category,category==='Tableware'?'Our tableware includes sal leaf and bagasse. Choose a product to see its details.':'Choose a product from the '+category.toLowerCase()+' collection.','list')
 }
 function detail(item){
  setDraft({category:item.category,name:item.name})
  respond(item.name,item.description+(item.id==='leaf-plate'?' Plate sizes include 6″, 7.5″, 8.5″, 10″, 10.5″ and 11.5–12″.':''),'detail')
 }
 function answer(raw){
  const v=raw.trim()
  if(!v)return
  const item=find(v)
  if(mode==='review'&&v==='Request a Quote')return review({...draft,kind:v},v)
  if(mode==='category'&&['Wholesale Order','Bulk Order'].includes(v)){
   setDraft({...draft,kind:v})
   return respond(v,prompts.category,'category')
  }
  if(mode in prompts){
   const skip=v==='Skip'
   const obj={...draft,[mode]:skip?'':v}
   let next={category:'name',name:'variation',variation:'amount',amount:'country',country:'notes',notes:'review'}[mode]
   if(mode==='category'){
    const group=groups.find(g=>g.toLowerCase()===v.toLowerCase())
    if(!group)return respond(v,'Please choose a collection below.',mode)
    if(group!==draft.category)Object.assign(obj,{name:'',variation:'',amount:'',unit:group==='Spices'?'kg':'pieces'})
    obj.category=group
   }
   if(mode==='name'&&groups.includes(v)){
    setDraft({...draft,category:v,unit:v==='Spices'?'kg':'pieces'})
    return respond(v,prompts.name,'name')
   }
   if(mode==='name'){
    if(item)Object.assign(obj,{category:item.category,name:item.name,unit:item.category==='Spices'?'kg':'pieces'})
    if(obj.name!==draft.name)Object.assign(obj,{variation:'',amount:''})
   }
   if(mode==='amount'){
    const match=v.match(/^([1-9]\d*)\s*(kg|pieces|cartons)?$/i)
    if(!match||!Number.isSafeInteger(+match[1]))return respond(v,'Enter a positive whole number, optionally followed by kg, pieces or cartons.',mode)
    obj.amount=match[1];obj.unit=match[2]?.toLowerCase()||draft.unit
   }
   if(mode==='country'&&obj.kind===sample)next='review'
   if(next==='review'||(obj.editing&&obj.name&&obj.amount))return review({...obj,editing:false},v)
   setDraft(obj)
   const question=next==='amount'?(obj.kind===sample?'How many samples would you like?':'What quantity would you like?')+' Use '+obj.unit+' or specify a unit.':prompts[next]
   respond(v,question,next)
   return
  }
  if(v===home||/explore|catalog|collections/i.test(v))return respond(v,'Wonderful! Which of our collections would you like to explore?','cards')
  if(item)return detail(item)
  if(/sample|quote|wholesale|bulk/i.test(v)){
   const chosen=mode==='detail'?find(draft.name):products.find(p=>v.toLowerCase().includes(p.name.toLowerCase()))
   return start(/sample/i.test(v)?sample:/quote/i.test(v)?quote:/^bulk/i.test(v)?'Bulk Order':bulk,chosen?.category,chosen?.name)
  }
  if(/whatsapp/i.test(v)&&whatsapp)return setHandoff(true)
  if(/bye|thank/i.test(v))return respond(v,'Thank you for visiting Sugat Traders. I look forward to helping your business connect with India.')
  if(/^(hi|hello|help|namaste)\b/i.test(v))return respond(v,context())
  if(/price|minimum|shipping|delivery|certif|available|cost|whatsapp|moq/i.test(v))return respond(v,'I don’t have confirmed information for that request. I can help you prepare a business inquiry.')
  if(/material|bagasse|sal leaf/i.test(v))return browse('Tableware')
  const group=groups.find(g=>v.toLowerCase().includes(g.toLowerCase().replace(/s$/,'')))
  if(group)return browse(group)
  const match=products.filter(p=>v.toLowerCase().split(/\W+/).some(word=>word.length>3&&p.name.toLowerCase().includes(word)))
  if(match.length===1)return detail(match[0])
  respond(v,'I don’t have confirmed information for that requirement. Choose a guided option or prepare a business inquiry.')
 }
 function apply(){
  const {name,category,amount,variation='',kind,unit,country,notes}=draft
  const fields=document.querySelector('.finalForm').elements
  const extra=[notes&&notes!==fields.message.value?notes:''].filter(Boolean)
  if(country){
   fields.country.value=country
   fields.country.dispatchEvent(new Event('input',{bubbles:true}))
  }
  if(extra.length&&!fields.message.value.split('\n').includes(notes))fields.message.value=[fields.message.value,notes].filter(Boolean).join('\n')
  setData(prev=>({...prev,name,groups:category===prev.groups[0]&&prev.name===name?prev.groups:[category||'Other'],amount:amount||'',variation,kind,unit}))
  hide('Business Inquiry')
 }
 const choices=mode==='category'?groups:mode==='name'&&!draft.category?groups:mode==='name'||mode==='list'?products.filter(p=>!draft.category||draft.category===p.category).map(p=>p.name):['notes','variation'].includes(mode)?['Skip']:mode==='detail'?[sample,quote]:[]
 return <dialog className="sugiPanel" ref={panel} aria-label="Sugi virtual business assistant" onCancel={e=>{e.preventDefault();hide()}} onClick={e=>{if(e.target===panel.current)hide()}}>
  <div className="sugiFrame">
   <header><SugiCharacter/><div><strong>Sugi</strong>Your Virtual Business Assistant</div>
    <button aria-label="Minimize chat" onClick={()=>hide()}>−</button><button aria-label="Close chat" onClick={()=>hide()}>×</button>
   </header>
   <div className="sugiTools"><button onClick={()=>{setHistory([]);setDraft({});setMode('menu');setText('');setHint(context());setHandoff(false)}}>Start new chat</button>
    <button onClick={()=>setPaused(!paused)}>{paused?'Resume':'Pause'} motion</button>
    <button onClick={()=>respond(null,context())}>Menu</button></div>
   <div className="sugiLog" ref={log}>
    <div className="sugiNotice">Guided prototype · No messages are sent</div>
    <div role="log" aria-live="polite"><ChatMessage msg={{text:welcome}}/>
     {history.map((msg,i)=><div key={i} className={i===history.length-1?'sugiLatest':''}><ChatMessage msg={msg}/></div>)}</div>
    {handoff?<WhatsAppHandoff draft={draft} back={()=>setHandoff(false)}/>:<>
     {mode==='menu'&&<>
      {!history.length&&<div className="sugiHint">{hint}</div>}
      {seeds.map((seed,i)=><button key={i} className="sugiSeed" onClick={()=>review({...seed,category:find(seed.name)?.category||seed.groups?.[0],country:document.querySelector('.finalForm').elements.country.value},seed.name)}>Review {seed.name} {seed.amount&&'· '+seed.amount+' '+seed.unit}</button>)}
      <QuickActions choices={actions} choose={answer}/>
      <button onClick={()=>hide('Business Inquiry')}>Business Inquiry ↗</button>
     </>}
     {mode==='cards'&&groups.map(g=><ProductMessageCard key={g} group={g} onPick={browse} go={hide}/>)}
     {mode==='detail'&&<img className="sugiItem" alt={draft.name} src={find(draft.name).src}/>}
     {mode==='category'&&['Wholesale Order','Bulk Order'].includes(draft.kind)&&<QuickActions choices={[draft.kind==='Wholesale Order'?'Bulk Order':'Wholesale Order']} choose={answer}/>}
     {mode==='review'&&['Wholesale Order','Bulk Order'].includes(draft.kind)&&<QuickActions choices={['Request a Quote']} choose={answer}/>}
     {mode==='review'&&<InquirySummary draft={draft} edit={key=>{setDraft({...draft,editing:true});respond('Edit '+key,prompts[key],key)}} apply={apply} handoff={()=>setHandoff(true)}/>}
     <QuickActions choices={choices} choose={answer}/>
     {whatsapp&&mode==='menu'&&<button onClick={()=>setHandoff(true)}>Connect on WhatsApp</button>}
    </>}
   </div>
   <form onSubmit={e=>{e.preventDefault();answer(text);setText('');input.current.focus()}}>
    <input ref={input} aria-label="Message Sugi" autoComplete="off" placeholder="Type a message…" maxLength={1000} value={text} onChange={e=>setText(e.target.value)}/>
    <button disabled={!text.trim()} aria-label="Send message">↑</button>
   </form>
  </div>
 </dialog>
}
export default function Sugi(props){
 const [open,setOpen]=useState(false),[paused,setPaused]=useState(false)
 const launcher=useRef()
 function close(target){
  setOpen(false)
  requestAnimationFrame(()=>target?visit(target):launcher.current.focus({preventScroll:true}))
 }
 return createPortal(<div className="sugi" data-paused={paused} data-open={open}>
  <SugiLauncher launcher={launcher} open={()=>setOpen(true)}/>
  <ChatPanel {...props} paused={paused} setPaused={setPaused} close={close} open={open}/>
 </div>,document.body)
}
