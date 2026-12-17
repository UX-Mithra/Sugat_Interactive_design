import {useLayoutEffect} from 'react'

// Carry the actual selected image into the last catalogue preview.
// Only cards still in the filtered grid can be used as a source.
export function useCatalogueExit(grid,featured,filter,full,bagasse){
 useLayoutEffect(()=>{
  const list=grid.current,footer=list.nextElementSibling
  const card=list.querySelector('[data-id="'+featured.id+'"]')
  const layer=card.querySelector('.catLift'),slot=footer.querySelector('.catLanding')
  const reduced=matchMedia('(prefers-reduced-motion: reduce)')
  let frame,last=-1
  function reset(){
   layer.style.transform=''
   card.removeAttribute('data-lift')
   list.style.removeProperty('--dim')
   footer.style.removeProperty('--arrive')
  }
  function render(){
   frame=0
   const rect=footer.getBoundingClientRect()
   const t=Math.max(0,Math.min(1,(innerHeight-rect.top)/(rect.height*.94)))
   if(!t&&last===0)return
   last=t
   if(!t){reset();return}
   const a=t*t*(3-2*t)
   const src=layer.parentElement.getBoundingClientRect(),dest=slot.getBoundingClientRect()
   const x=dest.left+dest.width/2-src.left-src.width/2
   const y=dest.top+dest.height/2-src.top-src.height/2
   const scale=Math.min(dest.width/src.width,dest.height/src.height)
   const fromY=Math.max(-src.height/2,src.top+src.height/2)
   const shift=fromY-src.top-src.height/2
   card.dataset.lift='true'
   list.style.setProperty('--dim',a)
   footer.style.setProperty('--arrive',a)
   layer.style.transform=reduced.matches?'translate('+x+'px,'+y+'px) scale('+scale+')':
    'translate('+x*a+'px,'+(shift+(y-shift)*a-35*Math.sin(Math.PI*a))+'px) scale('+(1+(scale-1)*a)+')'
  }
  function queue(){if(!frame)frame=requestAnimationFrame(render)}
  const observer=new ResizeObserver(queue)
  observer.observe(list)
  window.addEventListener('scroll',queue,{passive:true})
  window.addEventListener('resize',queue)
  reduced.addEventListener('change',queue)
  queue()
  return ()=>{
   cancelAnimationFrame(frame);observer.disconnect();reset()
   window.removeEventListener('scroll',queue);window.removeEventListener('resize',queue)
   reduced.removeEventListener('change',queue)
  }
 },[featured,filter,full,bagasse])
}
