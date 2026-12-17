const clamp=x=>Math.max(0,Math.min(1,x))
const mix=(a,b,t)=>a+(b-a)*t
function ease(x,a,b){
 const t=clamp((x-a)/(b-a))
 return t*t*(3-2*t)
}
function box(el,root){
 let x=0,y=0
 for(let node=el;node&&node!==root;node=node.offsetParent){
  x+=node.offsetLeft;y+=node.offsetTop
 }
 return {x,y,w:el.offsetWidth,h:el.offsetHeight}
}
export function natureMotion(root,reduce){
 const section=root.querySelector('.nature'),photo=root.querySelector('.sizeTexture')
 const steps=[...section.querySelectorAll('.natureStep')]
 const buttons=steps.map(el=>el.querySelector('button'))
 const enters=[...section.querySelectorAll('[data-enter]')]
 const track=section.querySelector('.natureTrack')
 const frame=section.querySelector('.natureFrame')
 const dial=root.querySelector('.measureDial')
 let rowGap
 let start,arrival,points,total,targets,mobile,w,h,pan,active=-1
 function measure(begin){
  start=begin;w=root.clientWidth;h=root.clientHeight
  mobile=!frame.offsetWidth
  arrival=start+h*(reduce?.42:1.16)
  if(active<0)steps[0].style.setProperty('--open',1)
  pan=Math.max(0,section.offsetHeight-h)
  targets=steps.map(el=>box(mobile?el.querySelector('.natureMobileSlot'):frame,root))
  const rows=buttons.map(el=>box(el,root))
  points=rows.map((row,i)=>arrival+(mobile?(i===0?0:Math.min(pan,row.y-28)):i*h*(reduce?.38:.77)))
  total=Math.round(mobile?arrival+pan:points[2]+pan)
  rowGap=rows[0].h
  track.style.height=mobile?rows[2].y-rows[0].y+'px':''
  return total
 }
 function render(px,wood){
  const t=clamp((px-start)/(arrival-start))
  const scroll=mobile?Math.min(pan,Math.max(0,px-arrival)):Math.min(pan,Math.max(0,px-points[2]))
  const travel=clamp((px-points[0])/Math.max(1,points[1]-points[0]))+clamp((px-points[1])/Math.max(1,points[2]-points[1]))
  const stage=Math.round(travel)
  const ready=t>=.92
  if(stage!==active){
   active=stage
   buttons.forEach((el,i)=>el.setAttribute('aria-current',i===stage?'step':'false'))
  }
  section.inert=!ready
  section.style.visibility=t>.43?'visible':'hidden'
  photo.style.visibility=t>.2?'visible':'hidden'
  if(t===0)return {t,ready}
  section.style.transform='translateY('+(-scroll)+'px)'
  const land=ease(t,.45,.92)
  enters.forEach((el,i)=>{
   const a=ease(t,.45+i*.055,.7+i*.055)
   el.style.opacity=a
   el.style.translate='0 '+(reduce?0:(1-a)*(i===1||i===2?110:24))+'%'
  })
  frame.style.opacity=land
  steps.forEach((el,i)=>el.style.setProperty('--open',1-ease(Math.abs(travel-i),.18,.82)))
  const line=mobile?travel*50+'%':travel*rowGap+'px'
  section.style.setProperty('--path',line)
  if(!mobile)track.style.height=2*rowGap+'px'
  const [first,second,last]=targets
  const reveal=ease(t,.2,.46),plate=mobile?ease(travel,0,.65):ease(travel,.12,.94)
  const group=mobile?ease(travel,.65,1.25):ease(travel,1.12,1.94)
  const fw=mix(w,first.w,land),fh=mix(h,first.h,land)
  const fx=first.x*land,fy=first.y*land-scroll
  photo.style.zIndex=t<.5?'5':'1'
  photo.style.width=fw+'px';photo.style.height=fh+'px'
  photo.style.transform='translate3d('+fx+'px,'+fy+'px,0)'
  photo.style.clipPath=reveal===1?'none':'circle('+reveal*Math.hypot(fw,fh)/2+'px at 50% 50%)'
  photo.style.borderRadius=land*48+'% '+land*48+'% '+land*2+'% '+land*2+'% / '+land*40+'% '+land*40+'% '+land*2+'% '+land*2+'%'
  photo.style.backgroundSize=Math.max(fw,fh)*mix(2.35,1.94,land)*(reduce?1:1+.06*plate)+'px auto'
  photo.style.setProperty('--shade',mobile?0:.48*plate+.19*group)
  const scale=Number(dial.dataset.ratio)||1
  const diameter=Math.min(second.w,second.h)*(mobile?.95:.83)
  const pose={
   width:diameter*1.2/scale*(reduce?1:.85+.15*plate),
   x:second.x+second.w*.5,
   y:second.y+second.h*(mobile?.5:.51)-scroll+(reduce?0:(1-plate)*45),
   opacity:plate*(mobile?1:1-ease(travel,1.05,1.75))
  }
  const zoom=Math.min(last.w/(wood.width*1.07)*(mobile?1:1.18),last.h/(wood.width*.72))
  const product={
   scale:zoom,
   x:last.x+(last.w-wood.width*zoom)/2,
   y:last.y+last.h*(mobile?.5:.61)-scroll-wood.height*zoom*.61+(reduce?0:(1-group)*last.h*.18),
   reveal:group
  }
  return {t,ready,pose,product}
 }
 function focus(e,moveTo){
  if(!e.target.matches(':focus-visible'))return
  const rect=e.target.getBoundingClientRect(),bounds=root.getBoundingClientRect()
  if(rect.top<bounds.top||rect.bottom>bounds.bottom){
   const i=buttons.indexOf(e.target)
   moveTo(i<0?total:points[i])
  }
 }
 return {measure,render,position:i=>points[i],section,focus}
}
