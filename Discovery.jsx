import React from 'react'

export const collections=[
 {id:'tableware',title:'Sustainable Tableware',description:'Explore thoughtfully sourced, eco-friendly tableware.',cta:'Explore Tableware',color:'#DCE9D9'},
 {id:'spices',title:'Authentic Indian Spices',description:'Discover the rich flavors and diversity of Indian spices.',cta:'Explore Spices',color:'#F4E3B8'},
 {id:'handicrafts',title:'Traditional Handicrafts',description:'Discover Indian craftsmanship through traditional decorative products.',cta:'Explore Handicrafts',color:'#E3CAB1'}
]

export default function Discovery({controller}){
 return <>
  <section className="discovery" aria-labelledby="collection-title">
   <div className="editorial">
    <small>Our Product Collections</small>
    <h2 id="collection-title"><span><b>Rooted in India.</b></span><span><em>Crafted for the World.</em></span></h2>
    <p>Explore our collection of sustainable tableware, authentic Indian spices and traditional handicrafts.</p>
   </div>
   <div className="shelves">
    {collections.map(({id,title,description,cta,color},i)=>
     <a key={id} className="panel" href={'#collection-'+id} style={{'--paper':color}}
       onFocus={()=>controller.current?.reveal(i)}
       onClick={e=>{e.preventDefault();controller.current?.visit(i,e.detail===0)}}>
      <div className="slot" aria-hidden="true"/>
      <div className="details">
       <h3>{title}</h3>
       <p>{description}</p>
       <span className="explore">{cta} <span aria-hidden="true">→</span></span>
      </div>
     </a>)}
   </div>
  </section>
  <div className="handoff">
   {collections.map(({id,title,description})=><div key={id} id={'collection-'+id} className="destination">
    <h2>{title}</h2><p>{description}</p>
   </div>)}
   <button onClick={e=>controller.current.back(e.detail===0)}>← All collections</button>
  </div>
 </>
}
