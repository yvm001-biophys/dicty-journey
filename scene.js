import * as T from './three.module.min.js'
const view=document.getElementById('view'),ink=document.getElementById('ink')
export const ctx=ink.getContext('2d'),cam=new T.PerspectiveCamera(38,1,.08,160)
const scene=new T.Scene(), ray=new T.Raycaster(),floor=new T.Plane(new T.Vector3(0,1,0),0)
let renderer,soft,W,H,D,eye,focus,items=[],staticItems=[],menu,stars=[],sky
const pi=Math.PI,tau=2*pi
export const V=(x,y,z)=>new T.Vector3(x,y,z)
const gl=view.getContext('webgl2',{alpha:true,antialias:true})
if(gl)try{renderer=new T.WebGLRenderer({canvas:view,context:gl,antialias:true,alpha:true})}catch{}
if(!renderer)soft=gl?ctx:view.getContext('2d')
const tmp=new T.Object3D(),color=new T.Color()
const batches={}
if(renderer){
 const material=new T.ShaderMaterial({
 vertexShader:`varying vec3 n;varying vec3 p;varying vec3 col;
 void main(){
 mat4 m=modelViewMatrix*instanceMatrix;
 vec4 v=m*vec4(position,1.);
 p=v.xyz;n=transpose(inverse(mat3(m)))*normal;col=instanceColor;
 gl_Position=projectionMatrix*v;}`,
 fragmentShader:`varying vec3 n;varying vec3 p;varying vec3 col;
 void main(){
 vec3 N=normalize(n),V=normalize(-p),L=normalize(vec3(-.55,.78,.42));
 float light=max(0.,dot(N,L)),rim=pow(1.-max(0.,dot(N,V)),2.5);
 float shine=pow(max(dot(normalize(L+V),N),0.),95.);
 vec3 c=col*(.25+.85*light+.17*N.y)+vec3(.002,.014,.027);
 c+=rim*(col*.74+vec3(.026,.21,.24))+.5*shine+.21*pow(max(dot(N,normalize(vec3(.6,.6,-.2))),0.),4.)*vec3(.6,.92,1.);
 c=mix(c,vec3(.012,.105,.135),smoothstep(32.,75.,-p.z));
 gl_FragColor=vec4(c,1.);
 #include <colorspace_fragment>
 }`
 })
 for(const [key,geom,limit] of [['ball',new T.SphereGeometry(1,16,12),4500],['fine',new T.SphereGeometry(1,48,32),80],['stone',new T.DodecahedronGeometry(1,0),1200]]){
 const m=new T.InstancedMesh(geom,material,limit);m.frustumCulled=false;m.setColorAt(0,color);m.count=0;batches[key]=m;scene.add(m)
 }
 const mat=new T.ShaderMaterial({vertexShader:`varying vec3 w;void main(){w=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
 fragmentShader:`varying vec3 w;
 void main(){
 vec2 p=w.xz;float a=sin(p.x*3.+sin(p.y*2.))+sin(p.y*4.7+p.x*.6)+sin(p.x*5.3-p.y*2.);
 float b=sin(p.x*21.+sin(p.y*19.))*sin(p.y*22.);
 vec3 c=mix(vec3(.003,.019,.03),vec3(.012,.126,.135),.55+.086*a+.028*b);
 float ripples=smoothstep(1.69,2.,sin(p.x*3.+sin(p.y*5.))+cos(p.y*3.+a));
 c+=vec3(.004,.027,.02)*ripples;
 c*=1.-.6*smoothstep(4.,17.,length(p));
 gl_FragColor=vec4(c,1.);
 #include <colorspace_fragment>
 }`})
 let geo=new T.PlaneGeometry(120,120);geo.rotateX(-pi/2);scene.add(new T.Mesh(geo,mat))
 const shadow=new T.ShaderMaterial({transparent:true,depthWrite:false,vertexShader:`varying vec2 v;void main(){v=uv;gl_Position=projectionMatrix*modelViewMatrix*instanceMatrix*vec4(position,1.);}`,fragmentShader:`varying vec2 v;void main(){gl_FragColor=vec4(.0,.018,.04,.78*(1.-smoothstep(.01,.5,length(v-.5))));}`})
 const sh=new T.InstancedMesh(new T.PlaneGeometry(2,2).rotateX(-pi/2),shadow,1500);sh.frustumCulled=false;scene.add(sh);batches.shadow=sh
}
export function resize(){
 W=innerWidth;H=innerHeight;D=Math.min(devicePixelRatio,renderer?1.65:1.45)
 ink.width=W*D;ink.height=H*D;ctx.setTransform(D,0,0,D,0,0)
 if(renderer){renderer.setPixelRatio(D);renderer.setSize(W,H,false)}
 else if(soft!==ctx){view.width=W*D;view.height=H*D;soft.setTransform(D,0,0,D,0,0)}
 cam.aspect=W/H;cam.updateProjectionMatrix()
}
resize();addEventListener('resize',resize)
export function project(x,y,z){
 const p=V(x,y,z).project(cam);return [(p.x+1)*W/2,(1-p.y)*H/2,p.z]
}
export function ground(x,y){
 ray.setFromCamera({x:x/W*2-1,y:1-y/H*2},cam)
 return ray.ray.intersectPlane(floor,new T.Vector3())
}
export function camera(e,f,fov){
 eye=e;focus=f;cam.position.copy(e);cam.fov=fov;cam.lookAt(f);cam.updateProjectionMatrix();cam.updateMatrixWorld()
}
export function ball(x,y,z,a,b,c,col,rz=0,rx=0,key='ball'){
 items.push({x,y,z,a,b,c,col,rz,rx,key})
}
export function shadow(x,z,a,c=a){ball(x,.004,z,a,.005,c,'#001017',0,0,'shadow')}
export function rock(x,z,r,h,seed=0){
 shadow(x,z,r*1.46)
 ball(x,h*.36,z,r,h*.72,r,'#416071',.14*Math.sin(seed),0,'stone')
 ball(x-r*.11,h*.84,z,r*.74,h*.36,r*.72,'#387873',-.08,0,'stone')
 for(let i=0;i<5;i++){
 let a=i*2.4+seed,k=.11+.07*Math.sin(i+seed)
 ball(x+Math.sin(a)*r*.67,h*.96,z+Math.cos(a)*r*.67,r*k,r*k*.86,r*k,i%2?'#459b77':'#78bf83')
 }
}
export function cell(x,y,z,r,time,col='#4df5c3',hero=false){
 const phase=time*2+x,breath=1+.04*Math.sin(phase)
 shadow(x,z,1.56*r,1.17*r)
 const form=hero?'fine':'ball'
 ball(x,y+.66*r,z,r*1.03,r*.83*breath,r*.94,col,Math.sin(phase)*.06,0,form)
 for(let i=0;i<(hero?7:4);i++){
 let a=i*tau/(hero?7:4)+.18*Math.cos(phase+i),k=.32+.06*Math.sin(i+phase)
 ball(x+Math.cos(a)*r*.81,y+r*.22,z+Math.sin(a)*r*.74,r*k*1.22,r*.28,r*k,col,0,0,form)
 }
 if(hero){
 ball(x+.32*r,y+1.39*r,z-.14*r,.22*r,.32*r,.21*r,col,-.55,0,form)
 for(let i=0;i<11;i++){
 let a=1.6+i*.3
 ball(x+Math.cos(a)*r*.73,y+(1.11+.1*Math.sin(i*5))*r,z+Math.sin(a)*r*.66,.055*r,.048*r,.05*r,'#a0ffe2')
 }
 }
 let blink=Math.sin(time*2.3+x)>.992?.12:1
 const angle=menu?.08:Math.atan2(eye.y-focus.y,eye.z-focus.z)*.82
 function facepoint(u,v,w){
 return [x+r*u,y+r*(.66+(Math.cos(angle)*v+Math.sin(angle)*w)*breath),z+r*(Math.cos(angle)*w-Math.sin(angle)*v)*1.04]
 }
 for(let s of [-1,1]){
 let p=facepoint(s*.34,.16,.843)
 ball(...p,.108*r,.145*r*blink,.09*r,'#021322',0,-angle,form)
 if(blink>.5)ball(...facepoint(s*.34-.019,.207,.921),.035*r,.036*r,.034*r,'#ffffff')
 ball(...facepoint(s*.55,-.038,.787),.105*r,.044*r,.044*r,'#ff9699',0,-angle)
 }
 for(let j=-4;j<=4;j++)ball(...facepoint(.034*j,-.09+.0047*j*j,.92),.029*r,.026*r,.033*r,'#032033')
}
function forest(){
 let seed=1736,R=()=>((seed=(seed*1664525+1013904223)>>>0)/4294967296)
 items=[];stars=[]
 for(let i=0;i<450;i++){
 let x=R()*34-17,z=R()*22-15,r=.016+R()**3*.096
 if(menu&&Math.abs(x-2)<2&&Math.abs(z)<1.6)continue
 ball(x,.014,z,r,r*.48,r,R()<.7?'#155358':'#28716a',0,0,'stone')
 }
 function plant(x,z,r){
 for(let j=-2;j<=2;j++){let a=j*.48+R()*.4-.2,h=r*(.6+R()*.6)
 ball(x+Math.sin(a)*h*.45,h*.42,z+R()*.44,h*.105,h*.59,h*.086,['#137c72','#43b985','#308882','#5acfa2','#16867c'][j+2],-a,R()*.6-.3)}
 }
 function mushroom(x,z,r){
 ball(x,r*.47,z,r*.14,r*.55,r*.14,'#ffe1ad')
 ball(x,r*.99,z,r*.67,r*.16,r*.68,'#ffdeb6')
 ball(x,r*1.15,z,r*.68,r*.39,r*.69,'#fc6583',-.1)
 for(let j=0;j<5;j++)ball(x+Math.cos(j*2.5)*r*.43,r*1.42,z+Math.sin(j*2.5)*r*.42,.079*r,.05*r,.079*r,'#ffd8c5')
 stars.push([x,r*.93,z,r*.95,'#ff846b',0])
 }
 for(let i=0;i<88;i++){
 let x=R()*33-16.5,z=-8.6-R()*9
 if(i%3===0){x=(i%2?-1:1)*(13.55+R()*4);z=R()*14-7}
 rock(x,z,.55+R()*1.4,.65+R()*2,i);plant(x,z+1,1+R()*3)
 if(i%5===0)mushroom(x,z+.5,.7+R()*2)
 }
 for(let i=0;i<64;i++){
 let x=R()*24-12,z=R()<.5?-5.65:5.8
 if(menu)z=-3-R()*5
 plant(x,z,.32+R()*(menu?2:1))
 }
 if(menu){
 for(let i=0;i<25;i++){
 let x=R()*19-9,z=-4.5-R()*6
 ball(x,4,z,.25+R()*.4,6,.42,'#114956',R()*.5-.25)
 plant(x,z+2,2+R()*3)
 }
 for(let [x,z,r] of [[-1,-2,1.7],[-1.9,-2,1.1],[4.3,-1.3,1.5],[5.1,-1.1,2.45],[3.9,-1,.7],[-2,1,.6],[3.7,2,.48],[4.15,2.3,.74]])mushroom(x,z,r)
 for(let i=0;i<45;i++)plant((R()<.5?-1:1)*(4.45+R()*4),R()*3+1,R()*1.75+.38)
 for(let i=0;i<50;i++)plant(R()*10-5,3+R()*2,R()*.37+.1)
 for(let i=0;i<20;i++){let x=R()*14-7,z=R()*5-4
 if(Math.abs(x-1.7)>2)rock(x,z,.3+R()*.7,.3+R()*.9,i)}
 }
 for(let i=0;i<86;i++)stars.push([R()*24-12,R()*(menu?6:2)+.15,R()*13-9,R()*.09+.02,i%2?'#fff3a7':'#82ffed',R()*tau])
 staticItems=items;items=[]
}
export function begin(isMenu){
 if(menu!==isMenu){menu=isMenu;forest()}
 items=staticItems.slice();ctx.clearRect(0,0,W,H)
}
const cache=new Map()
function sprite(col,stone){
 let k=col+stone
 if(cache.has(k))return cache.get(k)
 let c=document.createElement('canvas');c.width=c.height=256;let b=c.getContext('2d')
 b.translate(128,128);b.beginPath()
 if(stone){for(let i=0;i<10;i++)b.lineTo(125*Math.cos(i*tau/10),125*Math.sin(i*tau/10));b.closePath()}
 else b.arc(0,0,126,0,tau)
 b.clip();b.fillStyle=col;b.fillRect(-128,-128,256,256)
 let a=b.createRadialGradient(-39,-53,4,0,0,129)
 a.addColorStop(0,'#ceffee55');a.addColorStop(.36,'#ffffff00');a.addColorStop(.8,'#00283f65');a.addColorStop(.93,'#002e4e65');a.addColorStop(1,'#aeffebaa')
 b.fillStyle=a;b.fillRect(-128,-128,256,256)
 b.fillStyle=stone?'#d3ffe221':'#ffffff77';b.beginPath();b.ellipse(-44,-75,26,12,-.45,0,tau);b.fill()
 cache.set(k,c);return c
}
function software(){
 let q=soft;q.clearRect(0,0,W,H)
 let back=q.createRadialGradient(.55*W,.38*H,0,W*.55,H*.45,Math.max(W,H)*.66)
 back.addColorStop(0,menu?'#47998b':'#17515a');back.addColorStop(1,'#041b29');q.fillStyle=back;q.fillRect(0,0,W,H)
 let factor=H/2/Math.tan(cam.fov*pi/360),pitch=Math.asin((eye.y-focus.y)/eye.distanceTo(focus))
 let list=[]
 for(let o of items){
 let p=V(o.x,o.y,o.z).applyMatrix4(cam.matrixWorldInverse),d=-p.z
 if(d<.1)continue
 let k=factor/d,x=W/2+p.x*k,y=H/2-p.y*k,a=o.a*k,b=Math.hypot(o.b*Math.cos(pitch-o.rx),o.c*Math.sin(pitch-o.rx))*k
 if(x+a+b<0||x-a-b>W||y+b+a<0||y-b-a>H)continue
 list.push({o,x,y,a,b,d,key:d-(o.key==='shadow'?-o.a*.7:0)})
 }
 list.sort((a,b)=>b.key-a.key)
 for(let {o,x,y,a,b,d} of list){
 if(o.key==='shadow'){q.fillStyle='#00151d70';q.beginPath();q.ellipse(x,y,a,b,0,0,tau);q.fill();continue}
 q.globalAlpha=menu?Math.max(.19,Math.min(1,1-(d-10)*.083)):Math.max(.24,Math.min(1,1-(d-eye.distanceTo(focus)-3.8)*.098))
 q.save();q.translate(x,y);q.rotate(-o.rz);q.drawImage(sprite(o.col,o.key==='stone'),-a,-b,a*2,b*2);q.restore()
 }
 q.globalAlpha=1
}
export function halo(x,y,z,r,col,alpha=.6){
 let [a,b,d]=project(x,y,z)
 if(d>1||d<0)return
 let rad=Math.abs(project(x+r,y,z)[0]-a)
 if(rad<.2)return
 ctx.save();ctx.globalCompositeOperation='lighter';ctx.globalAlpha=alpha
 let f=ctx.createRadialGradient(a,b,0,a,b,rad);f.addColorStop(0,col);f.addColorStop(.25,col+'55');f.addColorStop(1,col+'00')
 ctx.fillStyle=f;ctx.fillRect(a-rad,b-rad,rad*2,rad*2);ctx.restore()
}
export function render(t,observing=false){
 if(observing){
 const length=eye.distanceTo(focus),dir=eye.clone().sub(focus).normalize()
 items=items.filter(o=>{
 const diff=V(o.x,o.y,o.z).sub(focus),along=diff.dot(dir)
 return (menu&&diff.length()<2.1)||along<.65||along<length*.84&&diff.addScaledVector(dir,-along).length()>Math.max(o.a,o.b)*.92+.36
 })
 }
 if(renderer){
 for(let m of Object.values(batches))m.count=0
 for(let {x,y,z,a,b,c,col,rz,rx,key} of items){
 let m=batches[key],i=m.count++
 tmp.position.set(x,y,z);tmp.scale.set(a,b,c);tmp.rotation.set(rx,0,rz);tmp.updateMatrix()
 m.setMatrixAt(i,tmp.matrix);if(key!=='shadow')m.setColorAt(i,color.set(col))
 }
 for(let m of Object.values(batches)){m.instanceMatrix.needsUpdate=true;if(m.instanceColor)m.instanceColor.needsUpdate=true}
 renderer.render(scene,cam)
 }else software()
 if(menu){
 ctx.save();ctx.globalCompositeOperation='screen'
 for(let i=0;i<6;i++){
 let x=W*(.64+i*.06+.035*Math.sin(t*.2+i)),w=W*(.028+.026*Math.cos(i))
 let f=ctx.createLinearGradient(x,0,x-H*.4,H*.78);f.addColorStop(0,'#a3ffe91c');f.addColorStop(1,'#a3ffe900')
 ctx.fillStyle=f;ctx.beginPath();ctx.moveTo(x,0);ctx.lineTo(x+w,0);ctx.lineTo(x+w-H*.29,H*.8);ctx.lineTo(x-H*.41,H*.8);ctx.fill()
 }
 ctx.restore()
 }
 for(let [x,y,z,r,col,a] of stars){
 if(!a){halo(x,y,z,r,col,.45);continue}
 x+=Math.sin(t*.47+a)*.31;y+=Math.cos(t*.5+a)*.14
 let [u,v,d]=project(x,y,z);if(d>1||d<0)continue
 halo(x,y,z,r*2.2,col,.39+.24*Math.sin(a+t))
 ctx.beginPath();ctx.arc(u,v,Math.max(.7,r*(menu?18:11)),0,tau);ctx.fillStyle=col;ctx.fill()
 }
}
