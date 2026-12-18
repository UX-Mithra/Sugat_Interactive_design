import {catalogueMotion} from './catalogueMotion.js'
import {materialMotion} from './materialMotion.js'
import gsap from 'gsap'
import {ScrollTrigger} from 'gsap/ScrollTrigger'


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
 const targets=all('.destination'),slots=all('.slot'),details=all('.details')
 const lines=all('.editorial b,.editorial em'),shelves=one('.shelves'),base=one('.base')
 const arrows=all('.explore'),shadows=all('.shadow')
 const values=one('.values'),editorial=one('.editorial')
 let w,h,stack,travel,overflow,hold,exit,total,metrics,chosen=2,previous,stage
 const craft=one('.showcase'),space=one('.craftSpace'),picker=one('.craftPicker')
 const story=one('.craftStory'),craftLines=all('.craftStory b,.craftStory em')
 const streak=one('.craftLight'),floor=one('.craftFloor'),actions=one('.craftActions')
 const description=one('.craftStory p'),kicker=one('.craftStory .craftKicker')
 let arrival,craftPan,rest,bridge,display,focusCraft=false
 const catalogue=catalogueMotion(root,reduce)
 const materials=materialMotion(root,reduce)
 let materialArrival
 const progress={px:0}
 const moveTo=top=>window.scrollTo({top,behavior:reduce?'instant':'smooth'})
 function choose(i){
  catalogue.cat.hidden=i!==2
  chosen=i
  if(arrival)track.style.height=h+(chosen===2?total:arrival)+'px'
  targets.forEach((target,j)=>target.hidden=i!==j)
 }
 choose(2)
 function measure(){
  w=root.clientWidth;h=root.clientHeight;stack=matchMedia('(max-width:900px)').matches
  travel=reduce?Math.round(h*.46):Math.round(h*1.55)
  overflow=Math.max(0,section.offsetHeight-h)
  hold=Math.round(h*.34);exit=Math.round(h*(reduce?.38:.9))
  arrival=travel+overflow+hold+exit
  craftPan=Math.max(0,craft.offsetHeight-h)
  rest=Math.round(h*.54)
  bridge=Math.round(h*(reduce?.42:1))

  // Layout offsets exclude scroll, hover and idle transforms.
  metrics=products.map((el,i)=>{
   const slot=slots[i],panel=panels[i]
   const width=el.offsetWidth,height=el.offsetHeight
   const x=el.offsetLeft-width/2,y=el.offsetTop
   const scale=Math.min(slot.offsetWidth/width,slot.offsetHeight/height)
   const cx=shelves.offsetLeft+panel.offsetLeft+slot.offsetLeft+slot.offsetWidth/2
   const bottom=shelves.offsetTop+panel.offsetTop+slot.offsetTop+slot.offsetHeight
   const cy=stack?bottom-slot.offsetHeight*.55:bottom-height*scale/2
   slot.style.setProperty('--ground',(cy+height*scale/2-bottom)+'px')
   return {x,y,width,height,scale,cx,cy,
    liftY:y-h*(stack?.1:.095),
    featureScale:Math.min(w*(stack&&innerHeight>480?.78:.45)/width,h*(stack?.34:.64)/height),
    panelTop:shelves.offsetTop+panel.offsetTop,panelHeight:panel.offsetHeight}
  })
  const measured=materials.measure(arrival+craftPan+rest,bridge,metrics[0])
  materialArrival=measured.arrival;total=catalogue.measure(measured.total)
  track.style.height=h+(chosen===2?total:arrival)+'px'
  const art=metrics[2]
  const size=Math.min(space.offsetWidth*.98/art.width,space.offsetHeight*.86/art.height)
  display={lineHeights:craftLines.map(line=>line.offsetHeight),spaceWidth:space.offsetWidth,size,x:space.offsetLeft+(space.offsetWidth-size*art.width)/2,
   y:space.offsetTop+(space.offsetHeight-size*art.height)/2}
  floor.style.top=(space.offsetHeight+art.height*size)/2-space.offsetHeight*.045+'px'
 }
 function changeStage(next){
  if(next===stage)return
  stage=next;root.dataset.stage=stage
  select(null)
  copy.inert=stage!=='hero'
  section.inert=stage!=='cards'
  handoff.inert=stage!=='feature'
  craft.inert=stage!=='craft'
  materials.sizer.inert=stage!=='size'
  materials.wrap.inert=stage!=='materials'
  if(stage==='materials'&&controller.current?.focusMaterial){
   materials.action.focus({preventScroll:true})
   controller.current.focusMaterial=false
  }
  if(stage!=='materials'&&root.dataset.switching){
   products[0].querySelector('.hover').getAnimations().forEach(a=>a.cancel())
  }
  if(stage==='craft'&&focusCraft){
   actions.querySelector('button').focus({preventScroll:true})
   focusCraft=false
  }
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
  const out=phase(px,travel+overflow+hold,arrival)
  if(px<travel+overflow+hold-2&&previous>px&&chosen!==2)choose(2)
  const crafts=chosen===2
  const offset=crafts?Math.min(craftPan,Math.max(0,px-arrival)):0
  const ware=materials.render(px,crafts,metrics[0])
  const inCatalogue=catalogue.render(crafts?px:0,ware.storyView,metrics[0])
  const {next,end,match}=ware
  const entering=crafts?phase(out,.12,.96):out
  const leaving=phase(next,0,.31)
  if(px>1&&intro.progress()<1)intro.progress(1)
  previous=px
  changeStage(p<.01?'hero':p<.985?'travel':out<.02?'cards':out<.96?'travel':!crafts?'feature':next<.035?'craft':next<.93?'travel':end<.025?'materials':ware.interactive?'size':inCatalogue?'catalogue':ware.storyView.ready?'nature':'travel')
  root.style.setProperty('--orbit',1-phase(p,0,.2))
  root.style.setProperty('--expand',1+.15*phase(p,0,.2))
  products[2].style.setProperty('--pieces',phase(out,.20,.58))
  const lift=reduce?0:phase(p,.18,.43),land=phase(p,reduce?.15:.43,.87)
  const fade=phase(p,.39,.61),away=phase(p,0,.22)
  const idle=(1-phase(p,0,.19)+phase(p,.86,1))*(1-out)
  root.style.setProperty('--motion',idle+phase(next,.85,1)*(1-phase(end,0,.2)))
  show(copy,1-away)
  copy.style.transform=translate(0,reduce?0:-h*.31*away)
  base.style.opacity=1-phase(p,.16,.43)
  values.style.filter='opacity('+(1-away)+')'
  shadows.forEach(s=>s.style.scale=1+lift*.18)
  leaves.style.translate='0 '+(reduce?0:-h*.17*away)+'px'
  if(intro.progress()===1)show(leaves,1-away)
  show(background,1-fade)
  show(section,fade*(1-phase(next,0,.44)))
  section.style.transform=translate(0,-pan)
  const title=phase(p,.49,.7)
  lines.forEach((line,i)=>line.style.transform=translate(0,reduce?0:(1-phase(p,.48+i*.035,.68+i*.035))*90))
  editorial.style.opacity=title*(1-out)
  show(handoff,crafts?0:phase(out,.48,1))
  const reveal=crafts?phase(out,.31,.65):0
  show(craft,reveal*(1-phase(next,.17,.51)))
  craft.style.transform=translate(0,-offset)

  const storyIn=phase(out,.4,.7)*(1-leaving)
  show(kicker,storyIn)
  story.style.transform=translate(reduce?0:-w*.09*leaving,0)
  craftLines.forEach((line,i)=>{
   const t=phase(out,.4+i*.045,.64+i*.045)
   line.style.transform=translate(0,stack||reduce?0:display.lineHeights[i]*(1-t))
   line.style.opacity=t*(1-leaving)
  })
  show(description,phase(out,.56,.81)*(1-leaving))
  show(actions,phase(out,.65,.89)*(1-leaving))
  const pickIn=phase(out,.52,.82)
  picker.style.setProperty('--line',pickIn)
  show(picker,pickIn*(1-leaving))
  picker.style.transform=translate(reduce?0:w*.06*(1-pickIn+leaving),0)
  streak.style.opacity=reduce?0:Math.sin(Math.PI*phase(out,.31,.91))
  streak.style.transform=translate(display.spaceWidth*(out*1.5-.55),0)
  const metal=ware.align(metrics[2],.72,.306,.23)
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
   let scale=mix(mix(1,m.scale,land),m.featureScale,selected?out:0)
   let opacity=selected?1:1-leave
   let x=mix(m.x,m.cx-(m.width/2)*m.scale,land)
   let y=mix(mix(m.y,m.liftY,lift),m.cy-m.height*m.scale/2,land)-pan
   if(crafts&&i===2){
    // Keep the artwork above the selector as the story scrolls off a short screen.
    const shrink=stack?Math.min(.48,clamp((offset+12-display.y)/Math.max(1,display.size*m.height))):0
    const settled=display.size*(1-shrink)
    scale=mix(mix(1,m.scale,land),settled,entering)
    x=mix(x,display.x+(display.size-settled)*m.width/2,entering)
    y=mix(y,display.y+(display.size-settled)*m.height,entering)-offset-(reduce?0:Math.sin(entering*Math.PI)*h*.075)
    if(next>0){
     scale=mix(scale,metal.scale,match)
     x=mix(x,metal.x,match);y=mix(y,metal.y,match)
     opacity=1-phase(next,.34,.48)
    }
   }else if(crafts&&i===0&&next>0){
    scale=ware.scale;x=ware.x;y=ware.y
    opacity=phase(next,.28,.43)*(1-ware.plateReveal)
    const final=ware.storyView.product
    if(final?.reveal>0){
     x=final.x;y=final.y;scale=final.scale;opacity=1
    }
   }else if(selected){
    x=mix(x,w*(stack?(innerHeight>480?.5:.27):.714)-(m.width/2)*m.featureScale,out)
    y=mix(y,h*(stack&&innerHeight>480?.29:.5)-m.height*m.featureScale/2,out)
   }else y+=h*leave*.42
   products[i].style.transform=translate(x-m.x-m.width/2,y-m.y)+' scale('+scale+')'
   products[i].style.opacity=opacity
   let clip='none'
   if(i===2&&next>0)clip='circle('+mix(120,26,phase(next,.08,.32))+'% at 72% 30.6%)'
   if(i===0&&next>0){
    const open=phase(next,.27,.45)
    const radius=mix((.32*open+.62*phase(next,.49,.73)),ware.r,phase(end,0,.62))
    clip='circle('+radius*m.width+'px at '+mix(.489,ware.cx,phase(next,.49,.73))*100+'% '+mix(.41,ware.cy,phase(next,.49,.73))*100+'%)'
   }
   if(i===0&&ware.storyView.product?.reveal>0)clip='inset('+((1-ware.storyView.product.reveal)*100)+'% -10% -10% -10%)'
   products[i].style.clipPath=clip
  })
 }
 measure()
 const animation=gsap.to(progress,{px:()=>total,ease:'none',onUpdate:render,
  scrollTrigger:{trigger:track,start:0,end:()=>total,scrub:true,invalidateOnRefresh:true,
   onRefreshInit:measure,onRefresh:render}})
 const trigger=animation.scrollTrigger
 controller.current={
  catalogue(){moveTo(catalogue.position())},
  story(i){moveTo(materials.nature.position(i))},
  size(){moveTo(materials.sizePosition())},
  open(keyboard){this.focusCards=keyboard;moveTo(travel)},
  materials(keyboard=false){
   this.focusMaterial=keyboard
   measure();trigger.refresh()
   choose(2)
   moveTo(materialArrival)
  },
  visit(i,keyboard){
   if(i===0){this.materials(keyboard);return}
   // The spice showcase now has a permanent destination further down the page.
   if(i===1){
    const spice=document.getElementById('spice-collection')
    spice.scrollIntoView({behavior:reduce?'instant':'smooth'})
    if(keyboard){
     const focus=()=>spice.focus({preventScroll:true})
     if(reduce)requestAnimationFrame(focus)
     else window.addEventListener('scrollend',focus,{once:true})
    }
    return
   }
   this.focusFeature=keyboard&&i!==2
   focusCraft=keyboard&&i===2
   choose(i)
   moveTo(arrival)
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
 function keepVisible(event){
  if(stage!=='craft'||!craftPan||!event.target.matches(':focus-visible'))return
  const bounds=event.target.getBoundingClientRect(),frame=root.getBoundingClientRect()
  if(bounds.bottom>frame.bottom-12)moveTo(arrival+craftPan)
  else if(bounds.top<frame.top+8)moveTo(arrival)
 }
 const onStoryFocus=e=>materials.nature.focus(e,moveTo)
 materials.nature.section.addEventListener('focusin',onStoryFocus)
 const onSizeFocus=e=>materials.focusSize(e,moveTo)
 materials.sizer.addEventListener('focusin',onSizeFocus)
 const onMaterialFocus=e=>materials.ensureVisible(e,moveTo)
 materials.wrap.addEventListener('focusin',onMaterialFocus)
 craft.addEventListener('focusin',keepVisible)
 function openCrafts(){controller.current.visit(2,true)}
 window.addEventListener('open-crafts',openCrafts)
 let alive=true
 Promise.all(all('img').map(img=>img.decode().catch(()=>{}))).then(()=>{if(alive)ScrollTrigger.refresh()})
 render()
 return ()=>{
  alive=false
  materials.nature.section.removeEventListener('focusin',onStoryFocus)
  materials.sizer.removeEventListener('focusin',onSizeFocus)
  materials.wrap.removeEventListener('focusin',onMaterialFocus)
  craft.removeEventListener('focusin',keepVisible)
  window.removeEventListener('open-crafts',openCrafts)
  trigger.kill();animation.kill()
  section.removeEventListener('pointerover',trackHover)
  section.removeEventListener('pointerleave',clear)
  section.removeEventListener('focusin',trackHover)
  section.removeEventListener('focusout',clear)
 }
}
