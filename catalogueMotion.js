const mix=(a,b,t)=>a+(b-a)*t
function smooth(x,a,b){
 const t=Math.max(0,Math.min(1,(x-a)/(b-a)))
 return t*t*(3-2*t)
}
function bounds(node,section){
 let x=0,y=0
 for(let el=node;el&&el!==section;el=el.offsetParent){
  x+=el.offsetLeft;y+=el.offsetTop
 }
 return {x:x+node.offsetWidth/2,y:y+node.offsetHeight/2,w:node.offsetWidth,h:node.offsetHeight}
}
export function catalogueMotion(root,reduce){
 const cat=root.parentElement.nextElementSibling
 const words=cat.querySelector('.catWords'),bar=cat.querySelector('.catBar')
 const lines=words.querySelectorAll('b,em'),grid=cat.querySelector('.catGrid')
 const nature=root.querySelector('.nature'),texture=root.querySelector('.sizeTexture')
 const dial=root.querySelector('.measureDial')
 let begin,finish,target,w,h,last=-1,paths=[]
 function measure(end){
  w=root.clientWidth;h=root.clientHeight
  begin=end+h*.32;finish=Math.round(begin+h*(reduce?.42:1.27))
  target=bounds(cat.querySelector('.catDestination'),cat)
  last=-1
  return finish
 }
 function render(px,view,m){
  const t=Math.max(0,Math.min(1,(px-begin)/(finish-begin)))
  if(!t&&last===0)return false
  const leave=smooth(t,0,.29),intro=smooth(t,.38,.69)
  nature.style.opacity=1-leave
  nature.style.translate='0 '+(-leave*(reduce?0:h*.17))+'px'
  texture.style.opacity=1-leave
  dial.style.filter=t?'opacity('+(1-leave)+')':''
  if(t)nature.inert=true
  cat.style.visibility=t>0?'visible':'hidden'
  cat.inert=t<.97
  cat.style.transform=t>0&&t<1?'translateY('+(px-finish)+'px)':''
  if((t>0&&last<=0)||(t<1&&last===1)){
   paths.forEach(({el})=>{el.style.transform='';el.style.opacity=''})
   paths=[...grid.querySelectorAll('.catCard:not([hidden]) .catPath')].slice(0,4).map(el=>({el,...bounds(el,cat)}))
  }
  last=t
  if(!t||!view.product)return false
  const final=view.product
  const ratio=root.dataset.material==='bagasse'?987/1594:941/1671
  const width=m.width*1.07
  const startX=final.x+m.width*final.scale/2
  const startY=final.y+(m.height-width*ratio/2)*final.scale
  const focus=smooth(t,0,.37),land=smooth(t,.34,.88)
  const cx=mix(mix(startX,reduce?startX:w*.5,focus),target.x,land)
  const cy=mix(mix(startY,reduce?startY:h*.45,focus),target.y,land)
  final.scale=mix(final.scale*(1+(reduce?0:.09)*focus),Math.min(target.w,target.h/ratio)/width,land)
  final.x=cx-m.width*final.scale/2
  final.y=cy-(m.height-width*ratio/2)*final.scale
  words.style.opacity=intro
  lines.forEach((line,i)=>line.style.transform='translateY('+((reduce?0:110)*(1-smooth(t,.4+i*.06,.7+i*.06)))+'%)')
  bar.style.opacity=smooth(t,.57,.8)
  grid.style.setProperty('--paper',smooth(t,.48,.82))
  grid.style.setProperty('--titles',smooth(t,.76,.97))
  grid.style.setProperty('--glint',t*230-105+'%')
  paths.forEach(({el,x,y,w:cardW},i)=>{
   const a=smooth(t,.25+i*.036,.78+i*.04)
   const dx=cx+[-.29,-.12,.04,.3][i]*width*final.scale-x
   const dy=cy+[.18,0,.12,.06][i]*width*final.scale-y
   const arc=Math.sin(a*Math.PI)*h*(.06+.025*i)
   el.style.opacity=smooth(t,.21+i*.034,.44+i*.034)
   el.style.transform=reduce||a===1?'':'translate3d('+dx*(1-a)+'px,'+(dy*(1-a)-arc)+'px,0) scale('+mix(Math.min(1,width*final.scale*.26/cardW),1,a)+')'
  })
  return true
 }
 return {measure,render,position:()=>finish,cat}
}
