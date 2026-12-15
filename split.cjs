const fs=require('fs'),{PNG}=require('pngjs')
const read=n=>PNG.sync.read(fs.readFileSync('source/'+n+'.png'))
const save=(p,n)=>fs.writeFileSync('public/'+n+'.png',PNG.sync.write(p))
const clamp=v=>Math.min(1,Math.max(0,v))
function extract(p,name,x,y,width,height,mask,fill){
 const out=new PNG({width,height})
 for(let j=0;j<height;j++)for(let i=0;i<width;i++){
 const X=x+i,Y=y+j,k=(Y*p.width+X)*4,l=(j*width+i)*4
 const rgb=[...p.data.subarray(k,k+3)],a=clamp(mask(X,Y,...rgb))
 out.data.set([...rgb,a*p.data[k+3]],l)
 if(fill){let bg=fill(X,Y);for(let c=0;c<3;c++)p.data[k+c]=rgb[c]*(1-a)+bg[c]*a}
 else p.data[k+3]*=1-a
 }
 save(out,name)
}
let p=read('scene')
const sample=(x,y)=>p.data.slice((y*p.width+x)*4,(y*p.width+x)*4+3)
;[[350,155,82,50],[450,335,90,80],[1250,195,110,90],[1110,500,80,65]].forEach(([x,y,w,h],i)=>extract(p,'leaf'+i,x,y,w,h,(x,y,r,g,b)=>(g-b-59)/32,(X,Y)=>sample(X,y).map((v,c)=>v+(sample(X,y+h)[c]-v)*(Y-y)/h)))
extract(p,'branch',0,0,465,350,(x,y,r,g,b)=>Math.max((g-b-48)/10,(196-r)/12,Math.min((215-x)/18,(204-y)/20)),(x,y)=>sample(x,355).map((v,c)=>v+(sample(470,y)[c]-v)*x/470))
for(let right of [0,1])extract(p,right?'right':'left',right?1300:0,680,371,261,(x,y,r,g,b)=>clamp((y-690)/30)*clamp(((right?x-1300:371-x))/70)*clamp((g-r+37)/40+Math.max(0,(y-830)/45)),(x,y)=>sample(right?1299:372,y))
extract(p,'platform',0,610,1671,331,()=>1)
p.height=610;p.data=p.data.subarray(0,610*1671*4);save(p,'sky')
p=read('spices')
for(let [i,x,y,r] of [[0,974,915,22],[1,1010,882,19],[2,1086,839,24]])extract(p,'pepper'+i,x-r,y-r,r*2,r*2,(X,Y)=>r+.4-Math.hypot(X-x,Y-y))
extract(p,'chilli',1003,793,365,139,(x,y,r,g,b)=>Math.max((r-g-36)/20,x>1257&&y<821?(r-170)/25:0))
save(p,'spices')
