import Buyers from './Buyers'
import React,{useState,useRef,useEffect,useLayoutEffect} from 'react'
import {createPortal} from 'react-dom'
import {categories,products} from './products'
import {useOrderMotion} from './orderMotion'
import './orders.css'

const types=['Sample','Wholesale','Bulk']
const diameters=['6″','7.5″','8.5″','10″','10.5″','11.5–12″']
const format=n=>Number(n).toLocaleString('en-US')
const find=id=>products.find(p=>p.id===id)
const motion=()=>matchMedia('(prefers-reduced-motion: no-preference)').matches

function arrangement(item,type,qty){
 const nested=['leaf-plate','plate','leaf-tray','divided-tray','leaf-bowl','bowl'].includes(item.id)
 const count=type===0?Math.min(2,qty):Math.min(qty,type===1?4:7,2+Math.floor(Math.log2(qty)))
 return Array.from({length:count},(_,i)=>{
  if(count===1)return [0,0,1]
  if(nested){
   const step=item.id.includes('bowl')?6:4
   return [0,((count-1)/2-i)*step,1-count*.025]
  }
  const front=count<=3?count:Math.ceil(count/2)
  const back=i>=front,cols=back?count-front:front
  const spacing=100/front
  const spice=item.category==='Spices'
  const scale=(spice?1.3:item.category==='Tableware'?1.38:1.1)/front
  return [((back?i-front:i)-(cols-1)/2)*spacing,count<=3?0:(back?-1:1)*spacing*(spice?.4:.48),scale]
 })
}

function Inquiry({dialog,summary,type,topic,onClose}){
 const [draft,setDraft]=useState(''),[copied,setCopied]=useState(false)
 const area=useRef()
 function prepare(e){
  e.preventDefault()
  const data=new FormData(e.currentTarget)
  setDraft(['Hello Sugat Traders,','',topic?'I would like to discuss '+topic+'.':type===0?'I would like to request a sample.':'Please provide a quote for this order.',topic?data.get('configuration'):summary,'',data.get('requirements'),'',
   data.get('name'),data.get('company'),data.get('country'),data.get('email')].join('\n'))
  setCopied(false)
  requestAnimationFrame(()=>area.current?.focus())
 }
 return createPortal(<dialog className="orderDialog" ref={dialog} aria-labelledby="requestTitle" onClose={()=>{setDraft('');setCopied(false);onClose()}} onClick={e=>{if(e.target===dialog.current)dialog.current.close()}}>
  <div><button className="orderClose" aria-label="Close inquiry" onClick={()=>dialog.current.close()}>×</button>
   <div className="craftKicker">Inquiry prototype</div>
   <h2 id="requestTitle">{topic|| (type===0?'Request a Sample':'Request a Quote')}</h2>
   {!topic&&<p>{summary}</p>}
   <p>Prepare a draft to copy or save. This form does not send your inquiry.</p>
   <form onSubmit={prepare} hidden={!!draft}>
    {topic&&<label>Product and order details<textarea name="configuration" rows="3" defaultValue={summary}/></label>}
    {['Full name','Company name','Business email','Country'].map((label,i)=><label key={label}>{label}
     <input name={['name','company','email','country'][i]} autoComplete={['name','organization','email','country-name'][i]} type={i===2?'email':'text'} pattern={i===2?undefined:'.*\\S.*'} required/></label>)}
    <label>Additional requirements (optional)<textarea name="requirements" rows="3"/></label>
    <button className="orderAction">Prepare inquiry <span>→</span></button>
   </form>
   {draft&&<><textarea ref={area} aria-label="Inquiry draft" rows="11" readOnly value={draft}/>
    <button className="orderAction" onClick={async()=>{try{await navigator.clipboard.writeText(draft);setCopied(true)}catch{area.current.select()}}}>{copied?'Copied':'Copy draft'}</button>
    <div className="draftLinks"><button onClick={()=>setDraft('')}>Edit details</button><a download="sugat-inquiry.txt" href={'data:text/plain;charset=utf-8,'+encodeURIComponent(draft)}>Save draft ↓</a></div></>}
  </div>
 </dialog>,document.body)
}

export default function Orders({source,selection,grid}){
 const root=useRef(),dialog=useRef(),number=useRef(),switching=useRef(),previous=useRef(1)
 const [choice,setChoice]=useState(null),[type,setType]=useState(0)
 const [requests,setRequests]=useState({})
 const [sizes,setSizes]=useState({})
 const [plateRequest,setPlateRequest]=useState(null)
 const item=choice||find(selection)||source
 const key=item.id+'-'+type
 const amount=requests[key]??(type===0?'1':''),qty=Number(amount)||1
 const material=item.category==='Tableware'?(item.id.startsWith('leaf-')?'Sal Leaf':'Bagasse'):''
 const isPlate=['plate','leaf-plate'].includes(item.id)
 const options=isPlate?(item.id==='plate'?['3.5″',...diameters]:diameters):item.id==='leaf-bowl'?['3.5″']:[]
 const size=sizes[item.id]||''
 const units=item.category==='Spices'?'kg':qty===1?'piece':'pieces'
 const summary=[item.name,item.category,material,size&&(size+(item.id==='plate'?' (to confirm)':'')),types[type]+' order',amount?format(qty)+' '+units:'Quantity to specify'].filter(Boolean).join(' · ')
 const layout=arrangement(item,type,amount?qty:[1,3,7][type])
 useOrderMotion(root,grid,source,item)
 useLayoutEffect(()=>{
  function selectAgain(e){if(e.target.closest('.catCard'))setChoice(null)}
  const list=grid.current
  list.addEventListener('click',selectAgain)
  return ()=>list.removeEventListener('click',selectAgain)
 },[grid])
 useLayoutEffect(()=>{setChoice(null)},[selection])
 useEffect(()=>{
  const row=document.querySelector('.diameterRow')
  function sync(){
   const label=row.querySelector('[aria-pressed=true]')?.textContent
   const id=document.querySelector('.journey main').dataset.material==='bagasse'?'plate':label==='3.5″'?'leaf-bowl':'leaf-plate'
   if(label)setSizes(old=>({...old,[id]:label}))
  }
  function rememberPlate(e){
   const label=e.target.closest('button')?.textContent
   if(!label)return
   const bagasse=document.querySelector('.journey main').dataset.material==='bagasse'
   const plate=find(bagasse?'plate':label==='3.5″'?'leaf-bowl':'leaf-plate')
   setPlateRequest({item:plate,size:label+(bagasse?' (to confirm)':''),material:bagasse?'Bagasse':'Sal Leaf',unit:'pieces',amount:'',type:'Wholesale'})
  }
  row.addEventListener('click',rememberPlate)
  const observer=new MutationObserver(sync)
  observer.observe(row,{subtree:true,attributes:true,attributeFilter:['aria-pressed']})
  observer.observe(document.querySelector('.journey main'),{attributes:true,attributeFilter:['data-material']})
  sync()
  return ()=>{observer.disconnect();row.removeEventListener('click',rememberPlate)}
 },[])
 function change(value){
  if(value&&(!/^[1-9]\d*$/.test(value)||!Number.isSafeInteger(+value)))return
  setRequests(prev=>({...prev,[key]:value}))
 }
 useLayoutEffect(()=>{
  const distance=qty>=previous.current?6:-6
  previous.current=qty
  if(motion())number.current.animate([{opacity:.4,transform:'translateY('+distance+'px)'},{opacity:1,transform:'none'}],{duration:420})
 },[qty,type])
 function choose(id){
  setConfigured(id)
  const el=root.current,shared=grid.current.querySelector('[data-lift] .catLift')
  switching.current?.forEach(a=>a.cancel())
  const layers=[el.querySelector('.orderGroup'),shared].filter(Boolean)
  if(!motion()){switching.current=null;setChoice(find(id));return}
  const animations=layers.map(node=>node.animate([{clipPath:'inset(0 0 0 0)'},{clipPath:'inset(0 100% 0 0)'},{clipPath:'inset(0 0 0 0)'}],{duration:480,easing:'ease-in-out'}))
  switching.current=animations
  const swap=()=>{if(switching.current!==animations)return
   if(animations[0].currentTime>=235||animations[0].playState==='finished'){setChoice(find(id));switching.current=null}
   else requestAnimationFrame(swap)}
  requestAnimationFrame(swap)
 }
 const action=type===0?'Request a Sample':'Request a Quote'
 const [topic,setTopic]=useState('')
 const [configured,setConfigured]=useState('')
 const order={item,material,size,amount,plateRequest,selected:!!selection,unit:item.category==='Spices'?'kg':'pieces',type:types[type],configured:configured===item.id}
 useLayoutEffect(()=>{if(topic)dialog.current.showModal()},[topic])
 return <><section className="orders" id="orders" aria-labelledby="orderTitle" ref={root}>
  <div className="orderLayout">
   <div className="orderIntro">
    <div className="craftKicker">Built for your business</div>
    <h2 id="orderTitle"><span><i>Start small.</i></span><span><i>Think global.</i></span></h2>
    <p>Explore product samples and wholesale ordering options tailored to your business requirements.</p>
    <div className="orderRule"/>
    <div className="orderNote">{['Request a sample to review the product before placing a larger order.','Tell us how many you need for a wholesale quote.','Include your volume and delivery requirements in your bulk inquiry.'][type]}</div>
   </div>
   <figure className="orderVisual">
    <div className="orderGroup" aria-hidden="true">
     {Array.from({length:7},(_,i)=>{
      const [x,y,scale]=layout[i]||[0,0,.65]
      return <div key={i} className={i?'orderExtra':'orderAnchor'} style={{zIndex:7-i,transform:'translate('+x+'%, '+y+'%) scale('+scale+')',opacity:layout[i]?1:0}}>
       {(i!==0||source!==item)&&<img src={item.src} alt=""/>}
      </div>
     })}
    </div>
    <figcaption className="orderCaption"><strong>{item.name}</strong><span ref={number}>{amount?format(qty)+' '+units+' requested':types[type]+' order'}</span>Illustration only · Not a pack size</figcaption>
   </figure>
   <div className="orderPanel" onChangeCapture={()=>setConfigured(item.id)} onClickCapture={e=>{if(e.target.closest(".orderQty button,.orderTabs button,.orderAction"))setConfigured(item.id)}}>
    <label className="orderPick">Product
     <span><img src={item.src} alt=""/><span>{item.name}<small>{material||item.category} {material&&'· Tableware'}</small></span><b>⌄</b></span>
     <select aria-label="Product" value={item.id} onChange={e=>choose(e.target.value)}>{categories.slice(1).map(c=><optgroup label={c} key={c}>{products.filter(p=>p.category===c).map(p=><option key={p.id} value={p.id}>{p.name}</option>)}</optgroup>)}</select>
    </label>
    <div>Choose your order type<div className="orderTabs" role="group" aria-label="Order type" style={{'--tab':type}}>{types.map((name,i)=><button key={name} aria-pressed={i===type} onClick={()=>setType(i)}>{name}</button>)}</div></div>
    {options.length>0&&<label className="orderSize">Diameter{item.id==='plate'?' (to confirm)':''}<select value={size} onChange={e=>setSizes({...sizes,[item.id]:e.target.value})}><option value="">No preference</option>{options.map(v=><option key={v}>{v}</option>)}</select></label>}
    <div><label htmlFor="orderQty">Select your preferred quantity ({item.category==='Spices'?'kg':'pieces'})</label>
     <div className="orderQty"><button aria-label="Decrease requested quantity" disabled={qty<=1} onClick={()=>change(String(qty-1))}>−</button>
      <input id="orderQty" inputMode="numeric" value={amount} placeholder="Qty" required onChange={e=>change(e.target.value)}/>
      <button aria-label="Increase requested quantity" disabled={qty===Number.MAX_SAFE_INTEGER} onClick={()=>change(String(Number(amount)+1))}>+</button></div>
    </div>
    <div className="orderSummary" aria-live="polite">{summary}<span>Pricing available upon request.</span></div>
    <button className="orderAction" aria-haspopup="dialog" onClick={()=>{const input=root.current.querySelector('#orderQty');if(!switching.current&&input.reportValidity())dialog.current.showModal()}}>{action} <span>→</span></button>
   </div>
  </div>
  <div className="orderGold" aria-hidden="true"/>
  <Inquiry dialog={dialog} summary={summary} type={type} topic={topic} onClose={()=>setTopic('')}/>
 </section><Buyers order={order} inquire={setTopic} orders={root}/></>
}
