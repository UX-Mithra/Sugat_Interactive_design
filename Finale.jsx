import Footer from "./Footer"
const Sugi=React.lazy(()=>import("./Sugi"))
import React,{useRef,useState,useEffect} from 'react'
import {products,categories} from './products'
import {useFinaleMotion} from './finaleMotion'
import './finale.css'

const spices=['cinnamon','cardamom','turmeric','pepper','chilli','anise','cumin','chillies','coriander'].map(id=>products.find(p=>p.id===id))
const kinds=['General Business Inquiry','Request a Sample','Request a Quote','Wholesale Order','Bulk Order','Distribution Partnership']
const empty={groups:[],name:'',variation:'',amount:'',unit:'pieces',kind:kinds[0]}
function fromOrder(o){
 return {name:o.item.name,groups:[o.item.category],amount:o.amount,unit:o.unit,
  variation:[o.material,o.size].filter(Boolean).join(' · '),kind:o.type==='Sample'?kinds[1]:o.type+' Order'}
}
const motion=()=>matchMedia('(prefers-reduced-motion: reduce)').matches?'instant':'smooth'

function Inquiry({data,setData,order,spice,catalogue}){
 const [errors,setErrors]=useState({}),[draft,setDraft]=useState(''),[copied,setCopied]=useState(false)
 const dialog=useRef(),form=useRef()
 const product=products.find(p=>p.name===data.name)
 const detailed=!!(data.name||data.amount||data.variation)||kinds.slice(1,5).includes(data.kind)
 const summary=[data.name,data.groups.join(', '),data.variation,data.amount&&data.amount+' '+data.unit,data.kind,data.topic].filter(Boolean).join(' · ')
 function update(patch){
  setData(old=>({...old,...patch}))
  setErrors(old=>({...old,amount:patch.amount!==undefined?null:old.amount,message:patch.groups||patch.name?null:old.message}))
 }
 function toggle(group){
  const off=data.groups.includes(group)
  const groups=off?data.groups.filter(g=>g!==group):[...data.groups,group]
  const clear=off&&product?.category===group
  update({groups,...clear?{name:'',variation:'',amount:''}:{}})
 }
 function edit(){form.current.elements.product.focus()}
 function prepare(e){
  e.preventDefault()
  const fields=new FormData(form.current),issues={}
  for(const key of ['person','company','email','country']){
   if(!fields.get(key).trim())issues[key]='Please complete this field.'
  }
  if(form.current.elements.email.validity.typeMismatch)issues.email='Enter a valid business email.'
  if(data.amount&&(!/^[1-9]\d*$/.test(data.amount)||!Number.isSafeInteger(+data.amount)))issues.amount='Enter a positive whole number.'
  if(!fields.get('message').trim()&&!data.name&&!data.groups.length&&!data.topic)issues.message='Describe your inquiry or choose a product category.'
  setErrors(issues)
  if(Object.keys(issues).length){form.current.elements[Object.keys(issues)[0]].focus();return}
  setDraft(['Hello Sugat Traders,','',summary,'',fields.get('message'),'',
   fields.get('person'),fields.get('company'),fields.get('country'),fields.get('email')].join('\n'))
  setCopied(false);dialog.current.showModal()
 }
 function error(key){return errors[key]&&<span className="finalError" id={'err-'+key}>{errors[key]}</span>}
 function validation(key){return {'aria-invalid':!!errors[key],'aria-describedby':errors[key]?'err-'+key:undefined}}
 return <section id="business-inquiry" className="finalInquiry" aria-labelledby="closingTitle">
  <div className="finalIntro">
   <div className="finalEyebrow">Let’s build something together</div>
   <h2 id="closingTitle"><span><b>From India.</b></span> <span><b>To your business.</b></span></h2>
   <div className="finalArt" aria-label="Tableware, spices and handicrafts">
    {['Tableware','Spices','Handicrafts'].map((g,i)=><div key={g} className={'reunion piece'+i} data-lit={data.groups.includes(g)?'yes':data.groups.some(x=>categories.includes(x))?'dim':'normal'}>
     {i!==1&&<img loading="lazy" src={'/display/'+g.toLowerCase()+'.png?v=2'} alt={g}/>}
    </div>)}
    <svg className="finalOrbit" viewBox="0 0 600 200" preserveAspectRatio="none" aria-hidden="true">
     <path d="M6 113 C6 22 594 12 594 102 S6 208 6 113 Q6 5 155 5 H580" fill="none" pathLength="1" strokeDasharray=".23 .77"/>
     <circle r="4" fill="#fff6b9"/>
    </svg>
   </div>
   <p>Whether you’re exploring natural tableware, Indian spices or traditional handicrafts, tell Sugat Traders what your business needs.</p>
   <button className="finalLink" onClick={catalogue}>Explore Our Catalogue</button>
  </div>
  <form ref={form} className="finalForm" onSubmit={prepare} noValidate>
   <h3>Let’s talk business.</h3>
   <p>Prepare a draft to copy or save. This prototype doesn’t send inquiries. * Required</p>
   <div className="finalFields">
    {['Full name','Company name','Business email','Country or region'].map((title,i)=>{
     const key=['person','company','email','country'][i]
     return <label key={key}>{title} *<input name={key} required type={i===2?'email':'text'} autoComplete={['name','organization','email','country-name'][i]} {...validation(key)} onChange={()=>setErrors(old=>({...old,[key]:null}))}/>{error(key)}</label>
    })}
   </div>
   <fieldset><legend>Product interests · Select any</legend>
    {[...categories.slice(1),'Other'].map(g=><button type="button" key={g} aria-pressed={data.groups.includes(g)} onClick={()=>toggle(g)}>{g}</button>)}
   </fieldset>
   <div className="finalFields">
    <label>Inquiry type<select value={data.kind} onChange={e=>update({kind:e.target.value})}>{kinds.map(k=><option key={k}>{k}</option>)}</select></label>
    <label>Product<input name="product" list="inquiryProducts" placeholder="Name or choose" value={data.name} onChange={e=>{
     const name=e.target.value,item=products.find(p=>p.name===name)
     update({name,...(product||item?{variation:'',amount:''}:{}),...(item?{groups:[...new Set([...data.groups,item.category])],unit:item.category==='Spices'?'kg':'pieces'}:{})})
    }}/><datalist id="inquiryProducts">{products.map(p=><option key={p.id} value={p.name}/>)}</datalist></label>
    {detailed&&<><label>Material or variation<input value={data.variation} onChange={e=>update({variation:e.target.value})}/></label>
     <div><label htmlFor="finalAmount">Quantity</label><div className="finalQty"><input id="finalAmount" name="amount" inputMode="numeric" value={data.amount} {...validation('amount')} onChange={e=>update({amount:e.target.value})}/><select aria-label="Quantity unit" value={data.unit} onChange={e=>update({unit:e.target.value})}>{['pieces','kg','cartons'].map(u=><option key={u}>{u}</option>)}</select></div>{error('amount')}</div></>}
   </div>
   {data.topic&&<label>Business topic<input value={data.topic} onChange={e=>update({topic:e.target.value})}/></label>}
   <label>Additional requirements<textarea name="message" rows="2" {...validation('message')} onChange={()=>setErrors(old=>({...old,message:null}))}/>{error('message')}</label>
   <div className="finalSummary">
    {product&&<img src={product.src} alt=""/>}<span aria-live="polite">{summary}</span>
    <button type="button" onClick={edit}>Edit requirements</button>
    <button type="button" onClick={()=>update({...empty,topic:''})}>Clear</button>
   </div>
   {(order.configured||order.selected)&&order.item.name!==data.name&&<button type="button" className="orderImport" onClick={()=>update(fromOrder(order))}>Use {order.item.name} from order configurator</button>}
   {order.plateRequest&&!data.variation.includes(order.plateRequest.size)&&<button type="button" className="orderImport" onClick={()=>update({...fromOrder(order.plateRequest),kind:kinds[2]})}>Use {order.plateRequest.size} {order.plateRequest.item.name} from size selection</button>}
   {spice&&data.name!==spice.name&&<button type="button" className="orderImport" onClick={()=>update({name:spice.name,groups:['Spices'],amount:'',unit:'kg',variation:''})}>Use selected spice · {spice.name}</button>}
   <button className="finalSubmit">Review Business Inquiry <span>→</span></button>
  </form>
  <dialog className="finalDraft" ref={dialog} aria-labelledby="draftTitle" onClick={e=>{if(e.target===dialog.current)dialog.current.close()}}>
   <div><h3 id="draftTitle">Your inquiry draft</h3><p>Nothing has been sent. Copy or save the text for your records.</p>
   <textarea readOnly aria-label="Business inquiry draft" rows="12" value={draft}/>
   <div><button onClick={()=>dialog.current.close()}>Edit inquiry</button>
   <a download="sugat-inquiry.txt" href={'data:text/plain;charset=utf-8,'+encodeURIComponent(draft)}>Save draft</a>
   <button onClick={async()=>{try{await navigator.clipboard.writeText(draft);setCopied(true)}catch{dialog.current.querySelector('textarea').select()}}}>{copied?'Copied':'Copy draft'}</button></div></div>
  </dialog>
 </section>
}

export default function Finale({catalogue,order,topic}){
 const root=useRef()
 const [picked,setPicked]=useState(false)
 const [selected,setSelected]=useState(spices[0]),[data,setData]=useState(empty)
 useFinaleMotion(root)
 useEffect(()=>{
  if(order.configured)setData(old=>({...old,...fromOrder(order)}))
 },[order.configured,order.item.id,order.type,order.size,order.amount])
 useEffect(()=>setData(old=>({...old,topic})),[topic])
 useEffect(()=>{
  function contact(e){setData(old=>({...old,topic:e.detail}))}
  window.addEventListener('sugat-contact',contact)
  return ()=>window.removeEventListener('sugat-contact',contact)
 },[])
 function inquire(herb){
  setData(old=>({...old,name:herb?'Herbal powder':selected.name,groups:[herb?'Other':'Spices'],unit:'kg',kind:kinds[2],variation:'',amount:''}))
  const form=root.current.querySelector('.finalForm')
  if(herb)form.elements.product.focus({preventScroll:true});else form.elements.person.focus({preventScroll:true})
  requestAnimationFrame(()=>form.scrollIntoView({behavior:motion(),block:'start'}))
 }
 return <div className="finale" ref={root}>
  <section className="spiceShow" id="spice-collection" tabIndex="-1" aria-labelledby="spiceTitle">
   <div className="spiceIntro">
    <div className="finalEyebrow">Herbal powders &amp; Indian spices</div>
    <h2 id="spiceTitle"><span><b>Whole spices.</b></span> <span><b>Ground powders.</b></span></h2>
    <div className="traySeat"/>
    <div className="spiceChoice" aria-live="polite"><h3>{selected.name}</h3><p>{selected.description}</p></div>
    <div className="spiceLinks"><button onClick={()=>inquire(false)}>Request a Quote <span>→</span></button><button onClick={()=>inquire(true)}>Ask about herbal powders</button></div>
   </div>
   <div className="spiceGrid" role="group" aria-label="Explore Indian spices">
    {spices.map((item,i)=><button key={item.id} aria-pressed={selected===item} onClick={()=>{setSelected(item);setPicked(true)}}>
     <span className="spiceSeat">{i>1&&<img src={item.src} loading="lazy" alt=""/>}</span>
     <span className="spiceLabel">{item.name}</span>
    </button>)}
   </div>
  </section>
  <Inquiry data={data} setData={setData} order={order} spice={picked?selected:null} catalogue={catalogue}/>
  <Footer/>
  <React.Suspense fallback={null}><Sugi data={data} setData={setData} order={order} spice={picked?selected:null} fromOrder={fromOrder}/></React.Suspense>
 </div>
}
