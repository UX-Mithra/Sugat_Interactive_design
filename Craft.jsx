import React,{useRef,useState} from 'react'
import {createPortal} from 'react-dom'
import './craft.css'

// Each catalogue PNG keeps its own transparent edges when lifted or highlighted.
const pieces=[
 {name:'Elephant',detail:'A raised trunk, patterned saddle and carved pedestal define the elephant’s silhouette.',art:[['elephant',186,225,478,357]],origin:'430px 425px'},
 {name:'Decorative containers',detail:'Two lidded vessels pair pointed finials with repeating leaf motifs.',art:[['jar',-24,160,268,402],['jar',113,295,187,280]],origin:'158px 500px'},
 {name:'Decorative plate',detail:'A central flower is framed by curling leaves and concentric bands of ornament.',art:[['floral-plate',235,35,781,521]],origin:'625px 290px'},
 {name:'Lidded bowl',detail:'An openwork lid sits above a band of raised flowers.',art:[['pierced-jar',582,316,334,292]],origin:'747px 514px'}
]
export const artSource='/display/handicrafts.png?v=2'
export function CraftArt({pick,preview,focus}){
 return <svg className="item craftArt" viewBox="0 0 900 675" role="img" aria-label="Decorative containers, elephant, plate and lidded bowl" onPointerLeave={()=>preview(null)}>
  <image href={artSource} width="900" height="675" style={{opacity:'calc(1 - var(--pieces,0))'}}/>
  <g style={{opacity:'var(--pieces,0)'}}>
   {[2,1,0,3].map(i=><g key={i} className="craftPiece" data-index={i} data-focus={focus===null?'none':focus===i?'selected':'other'} style={{'--pivot':pieces[i].origin}}>
    <g className="craftLift">{pieces[i].art.map(([id,x,y,width,height],j)=>
     <image key={j} href={'/collection/'+id+'.png'} x={x} y={y} width={width} height={height}/>
    )}</g>
   </g>)}
  </g>
  {[[2,638,259,222,226],[1,147,398,118,180],[0,437,409,165,151],[3,745,493,134,142]].map(([i,cx,cy,rx,ry])=>
   <ellipse key={i} className="pieceTarget" aria-hidden="true" cx={cx} cy={cy} rx={rx} ry={ry} fill="transparent"
    onPointerEnter={e=>{if(e.pointerType!=='touch')preview(i)}} onClick={()=>pick(i)}/>)}
 </svg>
}
export function useCraft(){
 const [selected,setSelected]=useState(null),[hover,preview]=useState(null)
 const [mode,setMode]=useState(''),[copied,setCopied]=useState(false)
 const dialog=useRef(),draft=useRef()
 const focus=hover??selected
 function pick(i){setSelected(i);preview(null)}
 function open(next){setCopied(false);setMode(next);dialog.current.showModal()}
 const interest=selected===null?'Indian handicrafts':['the elephant','the decorative containers','the decorative plate','the lidded bowl'][selected]
 const request='Hello Sugat Traders,\n\nPlease share your latest handicrafts catalogue. I am interested in '+interest+'. Please include available designs, order quantities and export pricing.\n\nThank you.'
 async function copy(){
  try{await navigator.clipboard.writeText(draft.current.value);setCopied(true)}
  catch{draft.current.select()}
 }
 const modal=createPortal(<dialog ref={dialog} className="craftDialog" aria-labelledby="dialogTitle" onClick={e=>{if(e.target===dialog.current)dialog.current.close()}}>
  <div><button className="closeDialog" aria-label="Close" onClick={()=>dialog.current.close()}>×</button>
   <small>Sugat Traders</small>
   <h2 id="dialogTitle">{mode==='request'?'Request a catalogue':selected===null?'Indian handicrafts':pieces[selected].name}</h2>
   {mode==='request'?<>
    <p>Copy this draft or open it in your email app and add the recipient before sending.</p>
    <textarea ref={draft} aria-label="Catalogue request draft" defaultValue={request} key={request} onChange={()=>setCopied(false)}/>
    <div className="craftActions"><button onClick={copy}>{copied?'Copied':'Copy request'}</button>
    <button onClick={()=>{location.href='mailto:?subject=Indian%20handicrafts%20catalogue&body='+encodeURIComponent(draft.current.value)}}>Open email ↗</button></div>
   </>:<>
    {pieces.map((piece,i)=>selected!==null&&selected!==i?null:<button key={piece.name} className="objectInfo"  aria-pressed={selected===i} onClick={()=>{pick(i);dialog.current.close()}}><strong>{piece.name} ↗</strong>{piece.detail}</button>)}
    {selected!==null&&<button className="objectInfo" onClick={()=>pick(null)}>Browse all pieces</button>}
    <button className="requestLink"  onClick={()=>setMode('request')}>Request a Catalogue →</button>
   </>}
  </div>
 </dialog>,document.body)
 return {focus,selected,pick,preview,open,modal}
}
export function Showcase({craft,controller}){
 const {focus,selected,pick,preview,open}=craft
 return <section className="showcase" aria-labelledby="craftTitle" id="handicrafts-showcase">
  <div className="craftStory">
   <div className="craftKicker">The art of Indian craftsmanship</div>
   <h2 id="craftTitle"><span><b>Indian</b></span><span><b>handicrafts,</b></span><span><em>crafted for</em></span><span><em>the world.</em></span></h2>
   <p>Discover traditional Indian handicrafts that bring together artistic expression, cultural heritage and timeless design for global trade buyers.</p>
   <div className="craftActions">
    <button onClick={()=>open('explore')}>Explore Handicrafts <span>→</span></button>
    <button onClick={()=>open('request')}>Request a Catalogue</button>
   </div>
  </div>
  <div className="craftSpace" aria-hidden="true">
   <div className="craftLight"/><div className="craftFloor"/>
   <div className="detailName">{focus!==null?pieces[focus].name:''}</div>
  </div>
  <div className="craftPicker">
   <div className="craftKicker">Explore the pieces</div>
   <div className="pieceList" onPointerLeave={()=>preview(null)} onBlur={()=>preview(null)}>
    <i style={{opacity:focus===null?0:1,transform:'translateY('+100*(focus??0)+'%)'}}/>
    {pieces.map((piece,i)=><button key={piece.name} aria-pressed={selected===i} data-lit={focus===i}
      onPointerEnter={e=>{if(e.pointerType!=='touch')preview(i)}} onFocus={()=>preview(i)}
      onClick={()=>pick(i)}>{piece.name}<span>↗</span></button>)}
   </div>
   <div className="craftNote" aria-live="polite" key={selected}>{selected===null?
    <button onClick={()=>controller.current.back(true)}>← All collections</button>:
    <><p>{pieces[selected].detail}</p><button onClick={()=>pick(null)}>View all pieces</button></>}</div>
  </div>
 </section>
}
