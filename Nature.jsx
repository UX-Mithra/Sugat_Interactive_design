import React from 'react'
import './nature.css'

export default function Nature({material,plate,label,controller}){
 const leaf=plate==='salPlate'
 const stages=[
  ['Material texture',leaf?'A central vein runs through the sal leaf, with finer veins branching across the surface.':'A close look at the bagasse plate reveals a fine, lightly textured surface.'],
  ['Plate design',leaf?'Small stitches follow the raised rim of the round sal leaf plate.':'A broad, raised rim frames the shallow centre of the round bagasse plate.'],
  ['Finished collection',leaf?'Explore the same leaf texture across plates, bowls, cups and rectangular trays.':'Explore the collection of plates, bowls, cups, divided trays and takeaway containers.']
 ]
 return <>
  <div className={'sizeTexture '+plate} aria-hidden="true"/>
  <section className="nature" aria-labelledby="natureTitle">
   <div className="natureIntro">
    <div className="craftKicker" data-enter="">From nature to your table</div>
    <h2 id="natureTitle"><span><b data-enter="">Rooted in nature.</b></span> <span><em data-enter="">Refined with purpose.</em></span></h2>
    <p data-enter="">Discover the journey behind our tableware — from carefully selected natural materials to thoughtfully crafted products for global markets.</p>
   </div>
   <div className="natureList" data-enter="">
    <div className="natureTrack" aria-hidden="true"><i/></div>
    {stages.map(([title,text],i)=><div key={title} className="natureStep">
     <button aria-controls={'natureText'+i} onClick={()=>controller.current.story(i)}>
      <span>0{i+1}</span>{title}<b aria-hidden="true">↗</b>
     </button>
     <p id={'natureText'+i}>{text}</p>
     <div className="natureMobileSlot" aria-hidden="true"/>
    </div>)}
   </div>
   <div className="natureActions" data-enter="">
    <button onClick={()=>controller.current.catalogue()}>Discover Our Products <span>→</span></button>
    <button onClick={()=>controller.current.size()}>Back to sizes</button>
   </div>
   <div className="natureFrame" aria-hidden="true">
    <div className="natureCaption"><span>{material.name}</span><i/> <span>{label} selected</span></div>
   </div>
  </section>
 </>
}
