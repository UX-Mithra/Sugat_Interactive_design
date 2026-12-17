import Nature from './Nature.jsx'
import React,{useState,useRef} from 'react'
import {createPortal} from 'react-dom'
import './size.css'

const sizes=[3.5,6,7.5,8.5,10,10.5,12]
const dimension=n=>(n===12?'11.5–12':n)+'″'
const maxDiameter=sizes[sizes.length-1]
const radius=n=>104*n/maxDiameter
const empty=()=>({size:10,quantity:'1'})
export default function Size({material,controller}){
 const [choices,setChoices]=useState(()=>[empty(),empty()])
 const [kind,setKind]=useState(''),[copied,setCopied]=useState(false)
 const dialog=useRef(),draft=useRef()
 const [preview,setPreview]=useState(null)
 const index=material.name==='Sal Leaf'?0:1
 const plate=index?'bagassePlate':'salPlate'
 const {size,quantity}=choices[index]
 const update=patch=>setChoices(old=>old.map((s,i)=>index===i?{...s,...patch}:s))
 const label=dimension(size)
 const product=index?'tableware':size===3.5?'chutney bowl':size===12?'buffet plate':'plate'
 const name=material.name+' '+product
 function request(type){
  setKind(type);setCopied(false);dialog.current.showModal()
 }
 const message=['Hello Sugat Traders,','','I would like to request a '+kind+' for the following product.','Product: '+name,'Preferred diameter: '+label,'Quantity: '+(quantity?quantity+(quantity==='1'?' carton':' cartons'):'Please advise on order quantities'),'','Please confirm availability, dimensions and order requirements.','Thank you.'].join('\n')
 return <>
 <section className="sizer" aria-labelledby="sizeTitle">
  <div className="sizeIntro">
   <div className="craftKicker" data-step="">Designed for every requirement</div>
   <h2 id="sizeTitle"><span><b data-step="">A size for</b></span> <span><em data-step="">every occasion.</em></span></h2>
   <p data-step="">Explore our tableware sizes and find the right fit for your business requirements.</p>
  </div>
  <div className="dialSlot" aria-hidden="true"/>
  <div className="sizeControls">
   <div data-step="">
    <div id="diameter">Choose your preferred size</div>
    <div className="diameterRow" role="group" aria-labelledby="diameter">
     {sizes.map(n=><button key={n} aria-pressed={size===n} onPointerEnter={()=>setPreview(n)} onPointerLeave={()=>setPreview(null)} onFocus={()=>setPreview(n)} onBlur={()=>setPreview(null)} onClick={()=>{setPreview(null);update({size:n})}}>{dimension(n)}</button>)}
    </div>
    {index===1&&<small>Bagasse sizes are subject to confirmation.</small>}
   </div>
   <div className="sizePreview" data-step="">
    <div key={index+'-'+size} className={'sizeThumb '+(!index&&size===3.5?'salBowl':plate)}/>
    <div aria-live="polite"><strong>{name}, {label}</strong><span>Ø {size===12?'292.1–304.8':Number((size*25.4).toFixed(2))} mm</span></div>
    <div className="quantity"><label htmlFor="pieces">Quantity (ctn)</label>
     <div><button aria-label="Decrease quantity" disabled={Number(quantity)<=1} onClick={()=>update({quantity:String(Number(quantity)-1)})}>−</button>
     <input id="pieces" inputMode="numeric" placeholder="Qty" onBlur={()=>{if(!quantity)update({quantity:"1"})}} value={quantity} onChange={e=>{let v=e.target.value;if(!v||(/^[1-9]\d*$/.test(v)&&Number.isSafeInteger(+v)))update({quantity:v})}}/>
     <button aria-label="Increase quantity" disabled={Number(quantity)>=Number.MAX_SAFE_INTEGER} onClick={()=>update({quantity:String(Number(quantity)+1)})}>+</button></div>
    </div>
   </div>
   <div className="sizeActions" data-step=""><button onClick={()=>request('sample')}>Request a Sample <span>→</span></button><button onClick={()=>request('quote')}>Request a Quote</button></div>
   <button className="changeMaterial" data-step="" onClick={()=>controller.current.materials(true)}>← Change material</button>
  </div>
 </section>
 <div className="measureDial" data-ratio={size/maxDiameter} aria-hidden="true">
  <div className={'platePhoto '+plate} style={{transform:'scale('+size/maxDiameter+')'}}/>
  <svg viewBox="0 0 240 240">
   <circle r="114" cx="120" cy="120" strokeDasharray="1 3"/>
   <circle r="109" cx="120" cy="120" pathLength="1" className="drawGuide"/>
   {Array.from({length:72},(_,i)=><path key={i} d={'M120 2v'+(i%6?3:8)} transform={'rotate('+i*5+' 120 120)'}/>)}
   {sizes.map(n=><circle className={preview===n?"previewGuide":""} key={n} cx="120" cy="120" r={radius(n)} strokeDasharray="2 3"/>)}
   {size===12&&<circle cx="120" cy="120" r={radius(11.5)} stroke="#e9a820"/>}
   <circle className="activeGuide" cx="120" cy="120" r={radius(size)} pathLength="1"/>
   <circle className="guideDot" cx="120" cy={120-radius(size)} r="1.9"/>
   <path d="M16 120H224" strokeDasharray="2 3"/>
  </svg>
  <div key={label} className="dialLabel" style={{fontSize:size===12?'11cqw':size===3.5?'9cqw':'15cqw'}}>{label}<span>Diameter</span></div>
 </div>
 <Nature material={material} plate={plate} label={label} controller={controller}/>
 {createPortal(<dialog className="craftDialog" ref={dialog} aria-labelledby="sizeRequest">
  <div><button className="closeDialog" aria-label="Close" onClick={()=>dialog.current.close()}>×</button>
  <small>{name}</small><h2 id="sizeRequest">Request a {kind}</h2>
  <p>Copy your request or add the recipient in your email app.</p>
  <textarea key={message} ref={draft} defaultValue={message} aria-label="Enquiry draft" onChange={()=>setCopied(false)}/>
  <div className="craftActions"><button onClick={async()=>{try{await navigator.clipboard.writeText(draft.current.value);setCopied(true)}catch{draft.current.select()}}}>{copied?'Copied':'Copy enquiry'}</button>
  <button onClick={()=>location.href='mailto:?subject='+encodeURIComponent(name+' '+kind+' request')+'&body='+encodeURIComponent(draft.current.value)}>Open email ↗</button></div></div>
 </dialog>,document.body)}
 </>
}
