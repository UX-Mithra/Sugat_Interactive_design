import {natureMotion} from './natureMotion.js'
const mix=(a,b,t)=>a+(b-a)*t
const limit=t=>Math.max(0,Math.min(1,t))
function phase(t,a,b){
 const x=limit((t-a)/(b-a))
 return x*x*(3-2*x)
}
function visible(el,amount){
 el.style.opacity=amount
 el.style.visibility=amount>0?'visible':'hidden'
}
export function materialMotion(root,reduce){
 const nature=natureMotion(root,reduce)
 const get=s=>root.querySelector(s)
 const wrap=get('.materials'),center=get('.materialCenter'),slot=get('.materialSlot')
 const frame=get('.textureFrame'),sweep=get('.rimLight'),caption=get('.materialCaption')
 const story=get('.materialStory'),picker=get('.materialPicker'),rings=get('.measureDial')
 const sizer=get('.sizer'),dial=get('.dialSlot'),steps=[...sizer.querySelectorAll('[data-step]')]
 let landed,scrollRoom,outro,dialX,dialY,dialR
 const lines=Array.from(story.querySelectorAll('b,em')),buttons=Array.from(picker.querySelectorAll('.materialChoices button'))
 const action=get('.materialAction')
 let w,h,stack,pose,pan,begin,arrival,exit,total
 function measure(start,duration,wood){
  w=root.clientWidth;h=root.clientHeight
  stack=w<=900
  begin=start;arrival=begin+duration
  pan=Math.max(0,wrap.offsetHeight-h)
  exit=arrival+pan+h*.48
  landed=exit+h*(reduce?.36:1.05)
  scrollRoom=Math.max(0,sizer.offsetHeight-h)
  outro=landed+scrollRoom+h*.65
  total=nature.measure(outro)
  dialX=dial.offsetLeft+dial.offsetWidth/2
  dialY=dial.offsetTop+dial.offsetHeight/2
  dialR=Math.min(dial.offsetWidth,dial.offsetHeight)/2.4
  const size=Math.min(slot.offsetWidth/wood.width,slot.offsetHeight/wood.height)
  pose={scale:size,x:center.offsetLeft+slot.offsetLeft+(slot.offsetWidth-size*wood.width)/2,
   y:center.offsetTop+slot.offsetTop+slot.offsetHeight-size*wood.height}
  return {total,arrival}
 }
 function render(px,enabled,wood){
  const next=enabled?limit((px-begin)/(arrival-begin)):0
  const t=enabled?limit((px-exit)/(landed-exit)):0
  const storyView=nature.render(enabled?px:0,wood)
  const end=phase(t,.04,.61),depart=storyView.t
  const shift=Math.min(scrollRoom,Math.max(0,px-landed))
  visible(sizer,phase(t,.4,.55)*(1-phase(depart,0,.25)))
  sizer.style.transform='translateY('+(-shift-(reduce?0:depart*h*.28))+'px)'
  steps.forEach((el,i)=>{
   const a=phase(t,.4+i*.045,.61+i*.045)
   el.style.opacity=a
   el.style.translate='0 '+(reduce?0:(1-a)*(i===1||i===2?105:25))+'%'
  })
  const plateReveal=phase(t,.24,.54)
  visible(rings,depart>.5?storyView.pose.opacity:plateReveal*(1-phase(depart,.4,.5)))
  rings.style.setProperty('--guides',1-phase(depart,0,.23))
  rings.style.setProperty('--draw',1-phase(t,.24,.8))

  const offset=enabled?Math.max(0,Math.min(pan,px-arrival)):0
  const reveal=phase(next,.42,.74),leave=phase(end,0,.58)
  visible(wrap,phase(next,.38,.58)*(1-phase(end,.56,.88)))
  wrap.style.transform='translateY('+(-offset)+'px)'
  visible(story,reveal*(1-leave))
  story.style.translate=(reduce?0:-w*leave*.12)+'px 0'
  lines.forEach((el,i)=>{
   const amount=phase(next,.45+i*.04,.68+i*.04)
   el.style.opacity=amount
   el.style.transform='translateY('+(reduce?0:105*(1-amount))+'%)'
  })
  visible(picker,phase(next,.54,.79)*(1-leave))
  picker.style.translate=(reduce?0:w*leave*.12)+'px 0'
  buttons.forEach((el,i)=>{
   const amount=phase(next,.57+i*.07,.8+i*.07)
   el.style.opacity=amount;el.style.translate=(reduce?0:22*(1-amount))+'px 0'
  })
  const aperture=phase(next,.38,.65)*(1-phase(end,.08,.64))
  frame.style.clipPath='circle('+aperture*73+'% at 50% 50%)'
  frame.style.boxShadow='inset 0 0 0 1px #f5efdf55, 0 0 25px rgba(233,168,32,'+(reduce?0:.38*Math.sin(Math.PI*phase(next,.39,.88)))+')'
  sweep.style.transform='translateX('+((phase(next,.41,.83)*2-1)*110)+'%)'
  sweep.style.opacity=reduce?0:Math.sin(Math.PI*phase(next,.41,.83))
  visible(caption,phase(next,.71,.91)*(1-leave))
  visible(slot,phase(next,.64,.92)*(1-leave))
  const land=phase(next,.43,.9)
  const match=phase(next,.03,.32)
  const radius=Math.min(w*.182,h*.229)
  // Plate centres and radii in the original uncropped product groups.
  function align(m,cx,cy,r){
   const scale=radius/(m.width*r)
   return {scale,x:w*.5-m.width*scale*cx,y:h*.44-m.height*scale*cy}
  }
  const timber=align(wood,.489,.41,.318)
  const center=phase(depart,0,.24)
  const endR=mix(dialR,reduce?dialR:Math.min(w,h)*.72,phase(depart,.13,.45))
  // Plate centres and radii in source pixels, mapped to the bottom-aligned product layer.
  const sal=root.dataset.material!=='bagasse'
  root.style.setProperty('--material-reveal',phase(next,.52,.76))
  const [pxX,pxY,plateRadius,width,height]=sal?[745,480,225,1671,941]:[724,461,204,1594,987]
  const cx=.5+(pxX/width-.5)*1.07,cy=1-(height-pxY)/width*1.07*wood.width/wood.height,r=plateRadius/width*1.07
  const endScale=endR/(wood.width*r)
  const endX=mix(dialX,w*.5,center),endY=mix(dialY-shift,h*.5,center)
  const x=mix(mix(timber.x,pose.x,land),endX-cx*wood.width*endScale,end)
  const y=mix(mix(timber.y,pose.y,land)-offset,endY-cy*wood.height*endScale,end)
  const scale=mix(mix(timber.scale,pose.scale,land),endScale,end)
  const ringRadius=wood.width*scale*r
  const detail=depart>.5?storyView.pose:null
  rings.style.width=(detail?detail.width:ringRadius*2.4)+'px'
  rings.style.left=(detail?detail.x:x+wood.width*scale*cx)+'px'
  rings.style.top=(detail?detail.y:y+wood.height*scale*cy)+'px'

  rings.style.setProperty('--zoom',1+(reduce||depart>.5?0:phase(depart,.13,.45)*(1/Number(rings.dataset.ratio)-1)))
  const green=phase(next,.11,.68)
  root.style.backgroundColor='rgb('+[mix(mix(20,28,green),20,end),mix(mix(44,61,green),44,end),mix(mix(29,39,green),29,end)].join(' ')+')'
  return {storyView,next,end,plateReveal,interactive:t>=.92&&depart<.025,match,align,scale,x,y,cx,cy,r}
 }
 function ensureVisible(e,moveTo){
  if(!pan||!e.target.matches(':focus-visible'))return
  const r=e.target.getBoundingClientRect(),bounds=root.getBoundingClientRect()
  if(r.top<bounds.top+5)moveTo(arrival)
  if(r.bottom>bounds.bottom-5)moveTo(arrival+pan)
 }
 function focusSize(e,moveTo){
  if(!scrollRoom||!e.target.matches(':focus-visible'))return
  const rect=e.target.getBoundingClientRect(),bounds=root.getBoundingClientRect()
  if(rect.bottom>bounds.bottom-8)moveTo(landed+scrollRoom)
  else if(rect.top<bounds.top+8)moveTo(landed)
 }
 return {nature,measure,render,wrap,action,ensureVisible,sizer,focusSize,sizePosition:()=>landed+scrollRoom+24}
}
