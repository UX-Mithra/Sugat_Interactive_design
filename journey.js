import gsap from 'gsap'
import {ScrollTrigger} from 'gsap/ScrollTrigger'
import {collections} from './Discovery.jsx'

const mix=(a,b,t)=>a+(b-a)*t
const clamp=t=>Math.max(0,Math.min(1,t))
function phase(t,a,b){
 const n=clamp((t-a)/(b-a))
 return n*n*(3-2*n)
}
function show(el,n){
 el.style.opacity=n
 el.style.visibility=n<=0?'hidden':'visible'
}
const translate=(x,y)=>'translate3d('+x+'px,'+y+'px,0)'

export function journey(root,controller,reduce,select,intro){
 const one=s=>root.querySelector(s),all=s=>Array.from(root.querySelectorAll(s))
 const track=root.parentElement,copy=one('.copy'),background=one('.backdrop'),leaves=one('.leaves')
 const section=one('.discovery'),handoff=one('.handoff'),panels=all('.panel'),products=all('.product')
 const targets=all('.destination'),jars=one('.jars'),slots=all('.slot'),details=all('.details')
 const lines=all('.editorial b,.editorial em'),shelves=one('.shelves'),base=one('.base')
 const floats=all('.hover'),arrows=all('.explore'),shadows=all('.shadow')
 const values=one('.values'),editorial=one('.editorial')
 let w,h,stack,travel,overflow,hold,exit,total,metrics,chosen=2,previous,stage
 const progress={px:0}
 const moveTo=top=>window.scrollTo({top,behavior:reduce?'instant':'smooth'})
 function choose(i){
  chosen=i
  targets.forEach((target,j)=>target.hidden=i!==j)
 }
 choose(2)
 function measure(){
  w=root.clientWidth;h=root.clientHeight;stack=matchMedia('(max-width:900px)').matches
  travel=reduce?Math.round(h*.46):Math.round(h*1.55)
  overflow=Math.max(0,section.offsetHeight-h)
  hold=Math.round(h*.34);exit=Math.round(h*(reduce?.38:.9))
  total=travel+overflow+hold+exit
  track.style.height=h+total+'px'
  // Layout offsets exclude scroll, hover and idle transforms.
  metrics=products.map((el,i)=>{
   const item=el.querySelector('.item'),slot=slots[i],panel=panels[i]
   const width=el.offsetWidth,height=el.offsetHeight
   const x=el.offsetLeft-width/2,y=el.offsetTop
   const jarX=i===2?width-item.offsetWidth-jars.offsetWidth*.88:0
   const jarY=i===2?height-jars.offsetHeight-height*.04-jars.offsetTop:0
   const left=i===2?jarX:0
   const group=width-left
   const scale=Math.min(slot.offsetWidth/group,slot.offsetHeight/height)
   const cx=shelves.offsetLeft+panel.offsetLeft+slot.offsetLeft+slot.offsetWidth/2
   const bottom=shelves.offsetTop+panel.offsetTop+slot.offsetTop+slot.offsetHeight
   const cy=stack?bottom-slot.offsetHeight*.55:bottom-height*scale/2
   slot.style.setProperty('--ground',(cy+height*scale/2-bottom)+'px')
   floats[i].style.transformOrigin=(left+group/2)+'px 50%'
   return {x,y,width,height,left,group,scale,cx,cy,jarX,jarY,
    liftX:x+(i===1?-.05*w:0),liftY:y-h*(stack?.1:.095),
    featureScale:Math.min(w*(stack&&innerHeight>480?.78:.45)/group,h*(stack?.34:.64)/height),
    panelTop:shelves.offsetTop+panel.offsetTop,panelHeight:panel.offsetHeight}
  })
 }
 function changeStage(next){
  if(next===stage)return
  stage=next;root.dataset.stage=stage
  select(null)
  copy.inert=stage!=='hero'
  section.inert=stage!=='cards'
  handoff.inert=stage!=='feature'
  products.forEach(el=>el.tabIndex=stage==='hero'?0:-1)
  highlight(-1)
  if(stage!=='hero')gsap.set(all('.parallax'),{x:0,y:0})
  if(stage==='feature'&&controller.current?.focusFeature){
   handoff.querySelector('button').focus({preventScroll:true})
   controller.current.focusFeature=false
  }
  if(stage==='cards'&&controller.current?.focusCards){
   panels[0].focus({preventScroll:true})
   controller.current.focusCards=false
  }
 }
 function highlight(index){
  products.forEach((el,i)=>el.dataset.highlight=index<0?'':i===index?'yes':'no')
 }
 function render(){
  if(!metrics)return
  const px=progress.px,p=clamp(px/travel),pan=Math.min(overflow,Math.max(0,px-travel))
  const out=phase(px,travel+overflow+hold,total)
  if(px>1&&intro.progress()<1)intro.progress(1)
  if(px<travel+overflow+hold-2&&previous>px&&chosen!==2)choose(2)
  previous=px
  changeStage(p<.01?'hero':p<.985?'travel':out<.02?'cards':out>.96?'feature':'travel')
  const lift=reduce?0:phase(p,.18,.43),land=phase(p,reduce?.15:.43,.87)
  const fade=phase(p,.39,.61),away=phase(p,0,.22)
  const idle=(1-phase(p,0,.19)+phase(p,.86,1))*(1-out)
  root.style.setProperty('--motion',idle)
  show(copy,1-away)
  copy.style.transform=translate(0,reduce?0:-h*.31*away)
  base.style.opacity=1-phase(p,.16,.43)
  values.style.filter='opacity('+(1-away)+')'
  shadows.forEach(s=>s.style.scale=1+lift*.18)
  leaves.style.translate='0 '+(reduce?0:-h*.17*away)+'px'
  if(intro.progress()===1)show(leaves,1-away)
  show(background,1-fade)
  show(section,fade)
  section.style.transform=translate(0,-pan)
  const title=phase(p,.49,.7)
  lines.forEach((line,i)=>line.style.transform=translate(0,reduce?0:(1-phase(p,.48+i*.035,.68+i*.035))*90))
  editorial.style.opacity=title*(1-out)
  show(handoff,phase(out,.48,1))
  const join=phase(p,.19,.54)
  metrics.forEach((m,i)=>{
   const panel=panels[i],selected=i===chosen
   const appear=phase(p,.5+i*.025,.76+i*.025)
   const leave=selected?phase(out,.12,.85):phase(out,0,.7)
   show(panel,appear*(1-leave))
   panel.style.transform=translate(0,reduce?0:h*(.13*(1-appear)+.24*leave))
   const reveal=phase(p,.79+i*.025,.94+i*.025)
   show(details[i],reveal)
   details[i].style.transform=translate(0,reduce?0:16*(1-reveal))
   show(arrows[i],phase(p,.86+i*.02,.96+i*.02))
   const scale=mix(mix(1,m.scale,land),m.featureScale,selected?out:0)
   let x=mix(mix(m.x,m.liftX,lift),m.cx-(m.left+m.group/2)*m.scale,land)
   let y=mix(mix(m.y,m.liftY,lift),m.cy-m.height*m.scale/2,land)-pan
   if(selected){
    x=mix(x,w*(stack?(innerHeight>480?.5:.27):.714)-(m.left+m.group/2)*m.featureScale,out)
    y=mix(y,h*(stack&&innerHeight>480?.29:.5)-m.height*m.featureScale/2,out)
   }else y+=h*leave*.42
   products[i].style.transform=translate(x-m.x-m.width/2,y-m.y)+' scale('+scale+')'
   products[i].style.opacity=selected?1:1-leave
   if(i===2){
    // The two jars clear the tray on a shallow arc before joining the brassware.
    const arc=reduce?0:Math.sin(Math.PI*join)*Math.min(h*.245,m.height*.76)
    jars.style.transform=translate(m.jarX*join,m.jarY*join-arc)
   }
  })
 }
 measure()
 const animation=gsap.to(progress,{px:()=>total,ease:'none',onUpdate:render,
  scrollTrigger:{trigger:track,start:0,end:()=>total,scrub:reduce?true:.22,invalidateOnRefresh:true,
   onRefreshInit:measure,onRefresh:render}})
 const trigger=animation.scrollTrigger
 controller.current={
  open(keyboard){this.focusCards=keyboard;moveTo(travel)},
  visit(i,keyboard){
   this.focusFeature=keyboard
   choose(i)
   const target=document.getElementById(collections[i].id+'-showcase')
   if(target){target.scrollIntoView({behavior:reduce?'instant':'smooth'});return}
   moveTo(total)
  },
  back(keyboard){this.focusCards=keyboard;moveTo(travel)},
  reveal(i){
   if(stage!=='cards'||!overflow)return
   const m=metrics[i],top=m.panelTop-28,bottom=m.panelTop+m.panelHeight+16
   if(top<progress.px-travel||bottom>progress.px-travel+h)moveTo(travel+Math.min(overflow,Math.max(0,top)))
  }
 }
 function trackHover(e){
  const panel=e.target.closest('.panel')
  highlight(panel?panels.indexOf(panel):-1)
 }
 function clear(){highlight(-1)}
 section.addEventListener('pointerover',trackHover)
 section.addEventListener('pointerleave',clear)
 section.addEventListener('focusin',trackHover)
 section.addEventListener('focusout',clear)
 let alive=true
 Promise.all(all('img').map(img=>img.decode().catch(()=>{}))).then(()=>{if(alive)ScrollTrigger.refresh()})
 render()
 return ()=>{
  alive=false
  trigger.kill();animation.kill()
  section.removeEventListener('pointerover',trackHover)
  section.removeEventListener('pointerleave',clear)
  section.removeEventListener('focusin',trackHover)
  section.removeEventListener('focusout',clear)
 }
}
