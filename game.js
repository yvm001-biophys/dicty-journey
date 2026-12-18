import {V,ctx,cam,camera,ground,project,ball,cell,shadow,rock,begin,render,halo} from './scene.js'
const $=id=>document.getElementById(id),tau=Math.PI*2,R=Math.random,clamp=(v,l,h)=>Math.max(l,Math.min(h,v))
const data=[
 ['捕食','森のごちそう','細菌60個を食べて16細胞に増えよう。','行きたい場所をクリック、またはドラッグして進もう。細菌4個ごとに分裂。増えた仲間も食べてくれるよ。最初の操作で計測開始。','餌を取り込む単細胞の時期。距離は先頭の経路で、地面の横幅は900です。','#ffdd86','<circle cx="23" cy="23" r="12"/><circle cx="20" cy="22" r="4"/><path d="M6 8l4 2M32 6l3 -3M38 18l4 1M6 33l-3 4"/>'],
 ['集合','合図の波','5回のcAMP発信で大きな集団をつくろう。','密集地の細胞を選んで合図を出そう。次の手からは集団の近くの空き地も使えるよ。近い集団は全員、遠い集団は一部が移動。5手後の最大集団が得点。','餌がなくなるとcAMPの合図で集合します。集団の移動範囲はゲーム用の設定です。','#8ffad0','<circle cx="22" cy="22" r="4"/><circle cx="22" cy="22" r="11"/><circle cx="22" cy="22" r="18"/>'],
 ['移動','光の道しるべ','少ない光刺激で岩の間を抜け、太陽へ。','ドラッグして進路を確認し、指を離すと光刺激1回。先端が岩に当たる位置を赤く示します。岩で止まったら、次の光で回り込もう。','移動体は光に向かって進む性質があります。時間制限はありません。','#a1ddff','<circle cx="22" cy="22" r="9"/><path d="M22 2v6m0 28v6M2 22h6m28 0h6M8 8l4 4m20 20 4 4M8 36l4-4m20-20 4-4"/>'],
 ['分化','ふたつの役割','2マス以内で交換して、星を左の2列に集めよう。','交換できるのは縦・横に2マスまで、斜めは1マスまで。白い輪が選んだ細胞、水色の輪が交換できる相手です。同じ細胞をもう一度選ぶと解除します。黄色い星が予定柄細胞、緑の丸が予定胞子細胞。8個の星を、少ない交換で前方に集めよう。','移動体の前方と後方で異なる役割を担う細胞の配置を単純化しています。','#ffadbb','<circle cx="12" cy="12" r="7"/><circle cx="32" cy="32" r="7"/><path d="M25 12h14m-7-7v14M5 32h14"/>'],
 ['散布','新しい大地へ','風を読んで、緑の島に胞子を届けよう。','柄に使う細胞を調節し、風がちょうどよい時に飛ばそう。高い柄ほど遠くへ届くけれど、胞子は少なくなります。3回で合計100個が目標。','柄が胞子の塊を持ち上げます。風で飛ぶ距離と着地の仕組みはゲーム独自のルールです。','#cebaff','<path d="M12 41Q26 31 25 14M17 35Q4 34 6 21q13 0 11 14ZM22 26q4-11 17-9-1 13-17 9Z"/><circle cx="25" cy="9" r="6"/>']
]
const xy=(x,z)=>({x,z}),dist=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z),pos=(x,y)=>xy((x-450)/45,(y-225)/45),gold='#ffcd52',mint='#45e3b1'
let sound=false,ac,ambient,cinema=0,particles=[]
function ambience(){
 if(!ambient){
 ambient=ac.createGain();ambient.gain.value=0;ambient.connect(ac.destination)
 for(const [i,freq] of [98,146.83,196.1,246.94,293.66,440].entries()){
 const o=ac.createOscillator(),amp=ac.createGain(),pulse=ac.createOscillator(),depth=ac.createGain()
 o.frequency.value=freq;amp.gain.value=.16/(1+i*.42);pulse.frequency.value=.042+i*.008
 depth.gain.value=amp.gain.value*.88;pulse.connect(depth);depth.connect(amp.gain);o.connect(amp);amp.connect(ambient);pulse.start();o.start()
 }
 }
 ambient.gain.setTargetAtTime(sound?.12:0,ac.currentTime,.25)
}
function burst(p,n,c){
 for(let j=0;j<n;j++){
 let a=R()*tau,r=R()*1.8+.3
 particles.push({x:p.x,y:p.y||.55,z:p.z,u:r*Math.cos(a),w:r*Math.sin(a),v:1+R()*2.4,life:t+.54+R()*.4,col:c})
 }
}
function sparkle(dt){
 particles=particles.filter(p=>p.life>t)
 for(let p of particles){p.x+=p.u*dt;p.z+=p.w*dt;p.y+=p.v*dt;p.v-=5*dt
 let r=.08*(p.life-t);ball(p.x,p.y,p.z,r,r,r,p.col)
 fx.push(()=>halo(p.x,p.y,p.z,r*4,p.col,.55))
 }
}

function tone(freq=440,d=.16){
 if(!sound||!ac)return
 const o=ac.createOscillator(),v=ac.createGain();o.type='sine';o.frequency.value=freq
 let now=ac.currentTime;v.gain.setValueAtTime(.0001,now);v.gain.exponentialRampToValueAtTime(.085,now+.009);v.gain.exponentialRampToValueAtTime(.0001,now+d)
 o.connect(v);v.connect(ac.destination);o.start();o.stop(now+d+.02)
}
function soundIcon(){$('audio').innerHTML='<svg viewBox="0 0 24 24" width="21" stroke="currentColor" stroke-width="1.8" fill="none"><path d="M3 9h4l5-4v14l-5-4H3Z"/><path d="'+(sound?'M15 8q4 4 0 8M18 5q7 7 0 14':'M16 9l6 6m0-6-6 6')+'"/></svg>'}
soundIcon()
$('audio').onclick=()=>{ac??=new AudioContext();ac.resume();sound=!sound;ambience();soundIcon();tone(720)}
document.querySelector('nav').innerHTML=data.map(([a,b,c,d,e,col,path],i)=>'<button style="--c:'+col+'" data-stage="'+(i+1)+'"><svg viewBox="0 0 44 44" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round">'+path+'</svg><div><small>0'+(i+1)+'</small><b>'+a+'</b></div></button>').join('')
for(let el of document.querySelectorAll('nav button'))el.onclick=()=>choose(+el.dataset.stage)
let observing=false,yaw=0,pitch=0,zoom=0,anchor,hold,stage=0,t=0,last=0,tilt=0,drag=null,pointer=null,state={},over=false,fx=[],huds=[],doneTime=0,notice=0,high=false
let bests={};try{bests=JSON.parse(localStorage.getItem('dicty3d-v1')||'{}')}catch{}
function choose(n){
 if(location.hash==='#'+n)enter(n);else location.hash=n
}
function enter(n){
 if(observing)observe(false)
 choice=Math.max(0,n-1);cursor=null;menuButtons.forEach(e=>e.classList.remove('selected'));stage=n;cinema=t+.92;$('modal').close();$('intro').hidden=$('select').hidden=!!stage;$('game').hidden=!stage
 document.body.classList.toggle('play',!!stage);tone(500);high=false;tilt=0
 if(!n){over=false;doneTime=0;return}
 let [a,b]=data[n-1];$('chapter').textContent='STAGE 0'+n+'   /   '+a;$('name').textContent=b
 $('level').hidden=![2,3].includes(n);$('ratioWrap').hidden=n!==5
 $('level').innerHTML=(n===2?[120,240,480]:[6,10,15]).map((v,i)=>'<option value="'+i+'">Lv.'+(i+1)+'　'+(n===2?'細胞':'岩')+v+'個</option>').join('')
 if(n===2)$('level').value=1
 reset()
}
function reset(same=false){
 $('modal').close();particles=[];over=false;doneTime=0;drag=pointer=cursor=null;notice=0
 const level=+$('level').value
 let past=state;state={level,turn:0,active:false,age:0,score:0,path:[],dots:[]}
 $('tip').textContent=data[stage-1][2];$('special').disabled=false;$('ratio').disabled=false;$('ratio').value=20
 $('special').textContent=['別の配置','新しい配置','進路ヒント','ヒント','胞子を飛ばす'][stage-1]
 const s=state
 if(stage===1){
 s.food=same&&past.layout?structuredClone(past.layout):[]
 if(!s.food.length)for(let i=0;i<12;i++){
 let x=R()*17-8.5,z=R()*7.6-3.8
 if(Math.hypot(x,z)<1.65)x+=x<0?-2:2
 for(let j=0;j<10;j++)s.food.push({x:clamp(x+R()*2-1,-9.65,9.65),z:clamp(z+R()*1.8-.9,-4.7,4.7),a:R()*tau})
 }
 s.layout=structuredClone(s.food);s.head=xy(0,0);s.dest=xy(0,0);s.dist=0;s.eaten=0;s.allies=[];s.path=[{...s.head}]
 }
 if(stage===2){
 s.N=[120,240,480][level];s.units=same&&past.layout?structuredClone(past.layout):[]
 const hubs=Array.from({length:8},()=>xy(R()*16-8,R()*7-3.5))
 while(s.units.length<s.N){
 let h=hubs[Math.floor(R()*8)],p
 for(let j=0;j<100;j++){
 p=j<12&&R()<.68?xy(h.x+2.6*(R()-R()),h.z+2.6*(R()-R())):xy(R()*19.2-9.6,R()*9.2-4.6)
 if(Math.abs(p.x)<9.7&&Math.abs(p.z)<4.7&&!s.units.some(b=>dist(p,b)<[.69,.52,.39][level]))break
 }
 s.units.push({...p,n:1})
 }
 s.layout=structuredClone(s.units);s.score=1
 }
 if(stage===3){
 s.head=pos(117,225);s.tail=Array.from({length:27},(_,i)=>pos(117-3.4*i,225));s.path=[{...s.head}];s.goal=pos(830,224)
 s.rocks=maps[level].map(([x,y,r])=>({...pos(x,y),r:r/45}))
 }
 if(stage===4){
 s.grid=Array.from({length:32},(_,i)=>i<8)
 do{for(let i=31;i>0;i--){let j=Math.floor(R()*(i+1));[s.grid[i],s.grid[j]]=[s.grid[j],s.grid[i]]}}while(correct()>4)
 s.min=minimum(s.grid);s.pick=-1;s.pair=[]
 }
 if(stage===5){s.zone=2.6;s.wind=7;s.flies=[];s.landed=[]}
}
function explain(){
 $('tag').textContent=stage?'STAGE 0'+stage:'ディクティの旅'
 $('mtitle').textContent=stage?data[stage-1][1]:'ディクティの旅'
 $('body').textContent=stage?data[stage-1][3]:'森の片隅で暮らす細胞性粘菌の一生を、5つのゲームで体験しよう。好きなステージからも始められます。'
 $('note').textContent=stage?data[stage-1][4]:'マウスとタッチに対応。数字キー1〜5でステージ選択。矢印キーで移動、Enterで決定、Cで視点切替、Vで観察。ゲームパッドは左スティックと下の決定ボタンで操作できます。音は右上からオンにできます。'
 $('mscore').textContent='';$('ok').textContent=stage?'ゲームに戻る':'旅を始める';$('again').hidden=true;$('back').hidden=!stage
 $('modal').showModal()
}
function finish(label,result,note){
 if(over)return
 over=true;doneTime=t+(stage===2?1.7:.85);[440,554,659,880].forEach((f,i)=>setTimeout(()=>tone(f,.45),i*100))
 $('tag').textContent='STAGE 0'+stage+'　 / 　RESULT';$('mtitle').textContent=label;$('mscore').textContent=result;$('body').textContent=note
 $('note').textContent=data[stage-1][4];$('ok').textContent=stage===5?'旅を終える':'次へ　'+data[stage][1]+'　→'
 $('again').hidden=false;$('back').hidden=stage===5
 try{localStorage.setItem('dicty3d-v1',JSON.stringify(bests))}catch{}
}
$('modal').oncancel=e=>{if(over)e.preventDefault()}
$('ok').onclick=()=>{if(over)choose(stage%5?stage+1:0);else if(!stage)choose(1);else $('modal').close()}
$('go').onclick=()=>choose(1);$('home').onclick=$('back').onclick=()=>choose(0)
$('guide').onclick=()=>{if(!over)explain()}
$('again').onclick=$('retry').onclick=()=>reset(true);$('level').onchange=()=>reset()
$('camera').onclick=()=>{high=!high;tone(320)}
function say(msg,delay=2.6){$('tip').textContent=msg;notice=t+delay}
function score(s,p){if($('score').textContent!==s)$('score').textContent=s;$('fill').style.width=clamp(p*100,0,100)+'%'}
function direction(p,b,v){
 const k=Math.min(1,v/(dist(p,b)||1));p.x+=(b.x-p.x)*k;p.z+=(b.z-p.z)*k
}
function mark(p,r,c,alpha=.6){fx.push(()=>halo(p.x,.32,p.z,r,c,alpha))}
function line(path,col='#b0fff1',w=2,dash=false,y=.06){
 if(!path.length)return
 fx.push(()=>{ctx.save();ctx.strokeStyle=col;ctx.lineWidth=w;ctx.beginPath();if(dash)ctx.setLineDash([6,7])
 for(let {x,z} of path){let [a,b]=project(x,y,z);ctx.lineTo(a,b)}
 ctx.stroke();ctx.restore()})
}
function ring(p,r,col,w=2){line(Array.from({length:49},(_,i)=>xy(p.x+r*Math.cos(i*tau/48),p.z+r*Math.sin(i*tau/48))),col,w)}
function label(p,s,h=.75,col='#fff'){
 huds.push(()=>{let [x,y]=project(p.x,h,p.z);ctx.font='bold '+Math.max(13,Math.min(20,innerWidth/75))+'px sans-serif';ctx.textAlign='center';ctx.textBaseline='middle';ctx.shadowColor='#052134';ctx.shadowBlur=6;ctx.fillStyle=col;ctx.fillText(s,x,y);ctx.shadowBlur=0})
}
function titleScene(){
 let portrait=innerWidth/innerHeight<.85,small=innerWidth/innerHeight<1.2
 let x=portrait?0:small?1.48:2.06,r=portrait?1.13:1.46
 camera(V(.22*Math.sin(.23*t),portrait?3.7:3.05,portrait?9.8:8.6),V(0,portrait?1.94:1.15,0),portrait?53:39)
 let z=portrait?1.15:0
 cell(x,.05,z,r,t,mint,true)
 for(let [dx,dz,size] of [[-1.74,.67,.41],[1.63,.98,.31],[-1.45,1.68,.21]])cell(x+dx,.03,z+dz,size,t+dx,'#7eecd1')
 for(let i=0;i<10;i++){
 let a=i*2.4+.12*t,X=x+Math.cos(a)*(1.97+i%3*.52),Z=z+Math.sin(a)*1.18,Y=1.56+Math.sin(t*.84+i)*.62+i%3*.44
 ball(X,Y,Z,.16,.078,.076,gold,a+.5*t)
 fx.push(()=>halo(X,Y,Z,.39,'#ffb846',.47))
 }
}
function feed(dt){
 let s=state,p=s.head
 if(s.active&&!over&&!observing){
 s.age+=dt
 const old={...p};direction(p,s.dest,4.7*dt);s.dist+=dist(old,p)
 if(dist(s.path.at(-1),p)>.08)s.path.push({...p})
 s.allies.forEach((b,i)=>{let a=i*2.4+t*.76,r=.43*Math.sqrt(i+1);direction(b,xy(clamp(p.x+r*Math.cos(a),-9.7,9.7),clamp(p.z+r*Math.sin(a),-4.7,4.7)),dt*6)})
 s.food=s.food.filter(b=>{
 if(s.eaten===60||dist(p,b)>.64&&!s.allies.some(a=>dist(a,b)<.41))return true
 s.eaten++;if(!(s.eaten%4)){burst(p,11,gold);s.allies.push({...p});tone(480+s.eaten*6)}return false
 })
 if(s.eaten===60){
 bests.time=Math.min(s.age,bests.time||Infinity);bests.dist=Math.min(s.dist*45,bests.dist||Infinity)
 finish('16細胞に増殖！',s.age.toFixed(2)+' 秒　距離 '+Math.round(s.dist*45),'自己記録　最速 '+bests.time.toFixed(2)+' 秒 ／ 最短 '+Math.round(bests.dist))
 }
 }
 line(s.path,'#79ffc5aa',2)
 for(let b of s.food){
 shadow(b.x,b.z,.21);ball(b.x,.14+.04*Math.sin(b.a+t*3),b.z,.114,.108,.24,gold,0,b.a);mark(b,.29,'#ffba51',.27)
 }
 for(let b of s.allies)cell(b.x,0,b.z,.235,t)
 cell(p.x,0,p.z,.52+s.eaten%4*.03,t)
 if(dist(p,s.dest)>.1)ring(s.dest,.31,'#a4ffe3')
 score('細菌 '+s.eaten+'/60　細胞 '+(s.allies.length+1)+'\n'+s.age.toFixed(2)+' 秒　距離 '+Math.round(s.dist*45),s.eaten/60)
}
const maps=[
 [[242,62,73],[263,205,60],[427,387,78],[450,242,51],[637,47,59],[656,181,72]],
 [[210,68,77],[211,217,47],[391,406,55],[360,294,51],[377,189,39],[533,60,70],[535,207,51],[698,413,48],[712,315,44],[696,208,55]],
 [[205,45,54],[205,149,36],[191,236,38],[331,398,58],[329,281,36],[332,183,34],[464,44,50],[462,137,33],[464,235,35],[601,405,53],[597,292,37],[598,186,35],[723,44,56],[735,150,34],[737,251,41]]
]
function hit(a,b){
 let x=b.x-a.x,z=b.z-a.z,d=x*x+z*z,min=Infinity
 if(!d)return null
 for(let p of state.rocks){
 let u=a.x-p.x,v=a.z-p.z,k=u*x+v*z
 if(k>=0)continue
 let disc=k*k-d*(u*u+v*v-(p.r+17/45)**2)
 if(disc<=0)continue
 let f=(-k-Math.sqrt(disc))/d
 if(f<=1)min=Math.min(min,Math.max(0,f-.0001))
 }
 return isFinite(min)?xy(a.x+x*min,a.z+z*min):null
}
function migrate(dt){
 let s=state,p=s.head
 if(s.active&&!over&&!observing){
 let old={...p};direction(p,s.dest,5.2*dt)
 let b=hit(old,p)
 if(b){Object.assign(p,b);s.active=false;say('岩で停止。横に光を置いて回り込もう！');tone(144)}
 if(dist(p,s.dest)<.001)s.active=false
 Object.assign(s.tail[0],p)
 s.tail.slice(1).forEach((b,i)=>direction(b,s.tail[i],Math.max(0,dist(b,s.tail[i])-.091)))
 if(dist(p,s.goal)<.96){
 const k='light'+s.level;bests[k]=Math.min(bests[k]||Infinity,s.turn)
 finish('光に到着！','光刺激 '+s.turn+' 回','岩 '+s.rocks.length+' 個　このレベルの最少記録 '+bests[k]+' 回')
 }
 }
 for(let b of s.rocks){rock(b.x,b.z,b.r,b.r*.87,b.x);if(s.hint)ring(b,b.r+.378,'#ffb2a2aa',1.4)}
 line([...s.path,p],'#a8f8ffaa')
 let target=cursor||drag!==null?pointer:s.active?s.dest:null
 if(target){
 const b=hit(p,target)
 line([p,b||target],'#fff',2,true,.55)
 if(b)ring(b,.17,'#ff786f',4)
 ball(target.x,.72,target.z,.13,.13,.13,'#ffffcc')
 mark(target,.88,'#ffeca0');ring(target,.36,'#fff9b1')
 }
 let a=s.goal
 ball(a.x,.78+.12*Math.sin(3*t),a.z,.55,.55,.55,'#ffe567');ring(a,.94,'#ffdf7b')
 fx.push(()=>halo(a.x,.82,a.z,1.98,'#ffad3c',.94));label(a,'GOAL',1.82,'#fff5ad')
 for(let i=s.tail.length-1;i>=0;i--){
 let b=s.tail[i],r=.18+.17*Math.sin(i/27*Math.PI)
 shadow(b.x,b.z,r*1.3);ball(b.x,r*.82,b.z,r,r,r,i<6?gold:mint)
 ball(b.x+.14*Math.cos(i),r*1.78,b.z,.07,.07,.07,'#baffe3')
 }
 cell(p.x,.04,p.z,.319,t,gold)
 score('光刺激 '+s.turn+' 回　岩 '+s.rocks.length+' 個',dist(p,s.goal)/16>1?0:1-dist(p,s.goal)/16)
}
function sortPos(i){return xy((i%8-3.5)*2.28,(Math.floor(i/8)-1.5)*2.23)}
function correct(){return state.grid.filter((v,i)=>v&&i%8<2).length}
function steps(a,b){
 return Math.ceil((Math.abs(a%8-b%8)+Math.abs((a>>3)-(b>>3)))/2)
}
// Minimum transport cost between the misplaced stars and vacant target cells.
// A shortest transport path always has a filled-to-empty edge that can move now.
function minimum(grid){
 const stars=[],gaps=[]
 grid.forEach((v,i)=>{if(v&&i%8>=2)stars.push(i);if(!v&&i%8<2)gaps.push(i)})
 const memo=new Int16Array(1<<stars.length)
 function assign(k,used){
  if(k===stars.length)return 0
  if(memo[used])return memo[used]
  let cost=99
  for(let j=0;j<gaps.length;j++)if(!(used&(1<<j)))
   cost=Math.min(cost,steps(stars[k],gaps[j])+assign(k+1,used|(1<<j)))
  return memo[used]=cost
 }
 return assign(0,0)
}
function hintPair(grid){
 const cost=minimum(grid)
 for(let i=0;i<32;i++)if(grid[i])for(let j=0;j<32;j++)if(!grid[j]&&steps(i,j)===1){
  const next=grid.slice();next[i]=false;next[j]=true
  if(minimum(next)===cost-1)return [i,j]
 }
 return []
}
function sort(){
 let s=state
 line([xy(-9.26,-4.58),xy(-4.56,-4.58),xy(-4.56,4.58),xy(-9.26,4.58),xy(-9.26,-4.58)],'#ffdb82',3,true)
 s.grid.forEach((v,i)=>{
 let a=sortPos(i)
 if(i===s.pick)ring(a,.98,'#ffffff',4)
 else if(s.pick>=0&&steps(i,s.pick)===1)ring(a,.94,'#74eeff',2.6)
 if(s.pair.includes(i))ring(a,1.06,'#ff9475',4)
 cell(a.x,.025+Math.sin(i+t*2)*.04,a.z,.68,t,v?gold:mint)
 if(v)label(a,'★',1.14,'#fff3ae')
 })
 score('前方 '+correct()+'/8　交換 '+s.turn+' 回',correct()/8)
}
function fire(){
 let s=state,n=+$('ratio').value
 if(s.flies.length||over)return
 tone(740);s.turn++;s.landed=[]
 s.flies=Array.from({length:100-n},()=>({x:-7.3+R()-.5,y:1.62+n*.102+R()-.5,z:R()-.5,vx:s.wind+R()*2-1,vy:1.25+R()*1.32,vz:R()*1.5-.75}))
 $('ratio').disabled=$('special').disabled=true
}
function scatter(dt){
 let s=state,n=+$('ratio').value,h=1.62+n*.102
 if(!s.flies.length&&!s.wait)s.wind=7.55+4.78*Math.sin(1.8*t)
 $('num').textContent=n+'%'
 for(let i=0;i<n;i++)ball(-7.3+.055*Math.sin(i),h*i/n,0,.22,h/n+.05,.22,gold)
 if(!s.flies.length&&!s.wait){
 for(let i=0;i<100-n;i++){
 let f=i/(100-n),a=i*2.4,r=.82*Math.sqrt(1-(f*2-1)**2)
 ball(-7.3+Math.sin(a)*r,h+(f-.5)*1.63,Math.cos(a)*r,.185,.21,.185,mint)
 }
 label(xy(-7.3,0),'胞子 '+(100-n),h+1.36)
 }
 for(let j=0;j<7;j++){
 let x=s.zone-1.58+j*.52
 ball(x,.1,0,.48,.21,1.03,'#4fcb70')
 for(let k=0;k<4;k++)ball(x-.14+k*.08,.36,.66,.04,.23,.045,'#b4f982',Math.sin(k+t)*.3)
 }
 label(xy(s.zone,0),'着地点',-.64,'#bdffbc')
 for(let i=0;i<11;i++){
 let x=((t*s.wind*.55+i*2.7)%15)-5,y=3.4+i*.36
 ball(x,y,-1,.038*s.wind,.018,.022,'#a4f6ff')
 }
 if(!over){
 s.flies=s.flies.filter(b=>{
 b.vy-=8.89*dt;b.x+=b.vx*dt;b.y+=b.vy*dt;b.z+=b.vz*dt
 if(b.y>.21)return true
 b.ok=Math.abs(b.x-s.zone)<1.86
 if(b.ok){s.score++;if(s.score%4===0)burst(b,4,gold)}
 s.landed.push(b);return false
 })
 if(!s.flies.length&&$('special').disabled&&!s.wait)s.wait=t+1.15
 if(t>s.wait){
 let n=s.landed.filter(b=>b.ok).length
 if(s.turn===3)finish(s.score>=100?'新しい大地へ！':'次は風を読もう',s.score+' 個が着地','目標は3回で100個。高い柄で遠くへ、低い柄でたくさんの胞子を送れます。')
 else {s.zone=s.turn===1?6.33:-.22;s.landed=[];s.wait=undefined;$('ratio').disabled=$('special').disabled=false;say('今回の着地は '+n+' 個。次の島を狙おう！')}
 }
 }
 for(let b of s.flies)ball(b.x,b.y,b.z,.088,.122,.088,'#c4ffd5',t*3+b.vx)
 for(let b of s.landed)ball(b.x,b.ok?.4:.1,b.z,.095,.1,.095,b.ok?gold:'#948575')
 score('風 → '+Math.round(s.wind*8)+'%　'+Math.min(3,s.turn+(s.wait||s.flies.length?0:1))+'/3 回\n着地 '+s.score+' / 100',s.wind/12.33)
}
const reach=a=>1.67+Math.min(1.11,Math.sqrt(Math.max(0,a.n-1))*.134)
function near(p){
 let a=null,d=Infinity
 for(let b of state.units){let l=dist(p,b);if(l<d&&l<(b.n>1?.91:.58)){d=l;a=b}}
 return a||(state.turn&&state.units.some(b=>b.n>1&&dist(p,b)<5.32)?{...p,n:0}:null)
}
function emit(a){
 let s=state
 if(!a||s.move||s.turn===5)return
 let r=reach(a),direct=s.units.filter(b=>b!==a&&dist(a,b)<=r)
 let amounts=new Map()
 for(let b of s.units){
 if(b===a)continue
 let d=dist(b,a),k=1-(d-r-1.44)/2.22
 let m=b.n>1?k>=1?b.n:k<=0?0:clamp(Math.round(b.n*k),1,b.n-1):+(d<=r||direct.some(c=>dist(c,b)<.98))
 if(m)amounts.set(b,m)
 }
 s.turn++;s.move={a,amounts,direct,start:t,r};tone(385);say('cAMPの合図をリレー中…',1.3)
}
function gather(){
 let s=state,m=s.move,u=m?t-m.start:0
 if(m&&u>1.32){
 let count=0
 burst(m.a,28,mint)
 if(!m.a.n)s.units.push(m.a)
 for(let [b,k] of m.amounts){b.n-=k;count+=k}
 m.a.n+=count;s.units=s.units.filter(b=>b.n>0);s.move=m=null
 s.score=Math.max(...s.units.map(b=>b.n))
 say(count+' 個が移動！　集団の間からも発信できるよ。')
 if(s.turn===5){
 s.final=s.units.find(b=>b.n===s.score);s.born=t
 let k='camp'+s.N;bests[k]=Math.max(bests[k]||0,s.score)
 finish('移動体の誕生',s.score+' 個が集合','全体の '+Math.round(s.score*100/s.N)+'%　このレベルの最高記録 '+bests[k]+' 個')
 }
 }
 if(over&&s.final){
 const a=s.final,f=clamp((t-s.born)*1.2,0,1),dir=a.x>0?-1:1
 for(let j=0;j<24;j++){let x=a.x+dir*j*.14*f,z=a.z+.23*Math.sin(t*5+j*.3)*f;ball(x,.28,z,.29,.32,.32,j<19?mint:gold)}
 cell(a.x+dir*3.3*f,.1,a.z+.23*Math.sin(t*5+6.9)*f,.34,t,gold)
 }
 if(m){
 ring(m.a,Math.min(m.r,u*3.4),'#fff3ab',3);mark(m.a,1.7,'#ffca4a')
 for(let b of m.direct){let f=u-dist(b,m.a)/3.4;if(f>0&&f<.48)ring(b,f*2,'#97ffe996',1.5)}
 }else if(pointer&&!over){let a=near(pointer);if(a)ring(a,reach(a),'#ffeb9d')}
 function unit(b,x,z,n){
 if(n===1){let r=[.265,.208,.157][s.level];shadow(x,z,r*1.3);ball(x,r*.84,z,r*1.1,r*.96,r,mint,.2*Math.sin(x+t));ball(x-.04,r*1.7,z,r*.34,r*.34,r*.34,'#a0ffe3');return}
 let r=Math.min(.78,.32+Math.sqrt(n)*.05)
 cell(x,0,z,r,t,n===s.score?gold:'#64cfff');label({x,z},n,r*1.6)
 }
 for(let b of s.units){
 if(over&&s.final===b)continue
 let n=m?.amounts.get(b)||0
 if(!n){unit(b,b.x,b.z,b.n);continue}
 let v=clamp((u-.17-Math.min(.52,dist(b,m.a)*.2))/.6,0,1)
 if(!v){unit(b,b.x,b.z,b.n);continue}
 if(n<b.n)unit(b,b.x,b.z,b.n-n)
 v=v*v*(3-2*v);unit(b,b.x+(m.a.x-b.x)*v,b.z+(m.a.z-b.z)*v,n)
 }
 score('最大 '+s.score+' 個　残り '+(5-s.turn)+' 回',s.turn/5)
}
function tap(p){
 let s=state
 if(stage===2)emit(near(p))
 if(stage===3){
 if(s.rocks.some(b=>dist(b,p)<b.r)||dist(p,s.head)<.04){say('岩の外に光を置こう。刺激は数えていません。');return}
 s.dest=p;burst(p,10,gold);s.turn++;s.active=true;s.path.push({...s.head});tone(825)
 }
 if(stage===4){
 let i=s.grid.findIndex((_,i)=>dist(sortPos(i),p)<1.12)
 if(i===-1)return
 tone(420+i*10)
 if(s.pick===-1){
  if(!s.pair.includes(i))s.pair=[]
  s.pick=i;say('水色の輪から交換相手を選ぼう。同じ細胞で解除。',Infinity);return
 }
 if(steps(s.pick,i)>1){say('そこは遠すぎるよ。縦横は2マス、斜めは1マスまで。',Infinity);return}
 s.pair=[];notice=0;$('tip').textContent=data[3][2]
 if(s.pick!==i){[s.grid[s.pick],s.grid[i]]=[s.grid[i],s.grid[s.pick]];s.turn++;burst(sortPos(i),8,gold);burst(sortPos(s.pick),8,mint)}
 s.pick=-1
 if(correct()===8)finish(s.turn===s.min?'最短手数で完成！':'並べ替え成功！',s.turn+' 回の交換','この配置での最短は '+s.min+' 回。前方の8個が柄に、後方の24個が胞子になる準備をします。')
 }
}
function where(e){
 const p=ground(e.clientX,e.clientY)
 if(!p)return null
 if(stage===4){
 let a=sortPos(0),d=Infinity
 for(let i=0;i<32;i++){let b=sortPos(i),[x,y]=project(b.x,.44,b.z),r=Math.hypot(x-e.clientX,y-e.clientY);if(r<d){d=r;a=b}}
 if(d<Math.min(innerWidth/21,innerHeight/16))return a
 }
 return xy(clamp(p.x,-9.75,9.75),clamp(p.z,-4.75,4.75))
}
$('view').onpointerdown=e=>{
 if(observing){hold={x:e.clientX,y:e.clientY};$('view').setPointerCapture(e.pointerId);return}
 if(!stage||over||stage===5||drag!==null||cinema-t>.52)return
 let p=where(e);if(!p)return
 cursor=null;drag=e.pointerId;$('view').setPointerCapture(drag);pointer=p
 if(stage===1){state.dest=p;state.active=true}
}
$('view').onpointermove=e=>{
 if(observing){if(hold){yaw-=(e.clientX-hold.x)*.009;pitch=clamp(pitch+(e.clientY-hold.y)*.008,.13,1.53);hold={x:e.clientX,y:e.clientY}}return}
 if(!stage||over)return
 if(e.pointerType==='mouse')cursor=null
 if(drag===e.pointerId||stage===2&&e.pointerType==='mouse')pointer=where(e)
 if(stage===1&&drag===e.pointerId&&pointer)state.dest=pointer
}
$('view').onpointerup=e=>{hold=null;if(e.pointerId!==drag)return;let p=where(e);drag=null;pointer=null;if(p&&!over)tap(p)}
$('view').onpointercancel=()=>drag=pointer=null
$('special').onclick=()=>{
 if(over)return
 if(stage<=2)return reset()
 if(stage===3){state.hint=!state.hint;$('special').textContent=state.hint?'ヒントを消す':'進路ヒント'}
 if(stage===4){state.pick=-1;state.pair=hintPair(state.grid);say('オレンジの輪の2個を交換すると、ゴールに一歩近づくよ。',Infinity)}
 if(stage===5)fire()
}
let keys=new Set(),cursor=null,lastBtns=[],choice=0,repeating=0,connected=false
const menuButtons=[...document.querySelectorAll('nav button')]
function menuChoice(delta){
 choice=(choice+delta+5)%5;menuButtons.forEach((e,i)=>e.classList.toggle('selected',choice===i));tone(300+choice*60)
}
function confirmInput(){
 if($('modal').open){$('ok').click();return}
 if(!stage){choose(choice+1);return}
 if(over)return
 if(stage===5){fire();return}
 if(!cursor)cursor=xy(0,0)
 if(stage===1){state.dest={...cursor};state.active=true;return}
 tap({...cursor})
}
function padControl(dt){
 let gp
 try{gp=Array.from(navigator.getGamepads?.()||[]).find(Boolean)}catch{}
 connected=!!gp
 const btn=gp?gp.buttons.map(b=>b.pressed):[]
 const down=i=>btn[i]&&!lastBtns[i]
 if(down(11)||observing&&down(1)){lastBtns=btn;observe(!observing);return}
 if(observing){if(btn[4])distanceAdjust(1+dt);if(btn[5])distanceAdjust(1-dt);lastBtns=btn;return}
 if(down(0))confirmInput()
 if(down(1)){if($('modal').open&&!over)$('modal').close();else choose(0)}
 if(!$('modal').open&&stage&&!over){
 if(down(2))$('special').click()
 if(down(3))$('camera').click()
 if(down(9))explain()
 if(down(8))reset(true)
 if((down(4)||down(5))&&[2,3].includes(stage)){$('level').value=(+$('level').value+(down(5)?1:2))%3;reset()}
 }
 if($('modal').open&&down(2)&&over)reset(true)
 lastBtns=btn
 const ax=v=>Math.abs(v)>.18?v:0
 const key=(...k)=>k.some(x=>keys.has(x))?1:0
 let x=ax(gp?.axes[0]||0)+key('d','arrowright')-key('a','arrowleft')+(+!!btn[15])-(+!!btn[14])
 let z=ax(gp?.axes[1]||0)+key('s','arrowdown')-key('w','arrowup')+(+!!btn[13])-(+!!btn[12])
 if(!x&&!z){repeating=0;return}
 if($('modal').open||over)return
 if(!stage||stage===5){
 if(x&&t>repeating){
 if(!stage)menuChoice(Math.sign(x))
 else if(!$('ratio').disabled)$('ratio').value=clamp(+$('ratio').value+Math.sign(x)*5,5,50)
 repeating=t+.21
 }
 return
 }
 if(!cursor)cursor={...(state.head||xy(0,0))}
 const speed=keys.has('shift')||btn[6]?2.2:8.8
 cursor.x=clamp(cursor.x+x*dt*speed,-9.75,9.75);cursor.z=clamp(cursor.z+z*dt*speed,-4.75,4.75)
 if(stage===1){state.dest={...cursor};state.active=true}
 pointer=cursor
}
function updatePad(){
 $('pad').hidden=!connected
 if(connected)$('pad').textContent=!stage?'← →　選択　　 ×　決定':stage===5?'← →　柄の調節　　×　飛ばす　　○　戻る':'左スティック　移動　　×　決定　　△　視点　　○　戻る'
}
addEventListener('keyup',e=>keys.delete(e.key.toLowerCase()))
addEventListener('blur',()=>keys.clear())
addEventListener('keydown',e=>{
 let k=e.key.toLowerCase()
 if($('modal').open||e.target.matches('select,input'))return
 if(['arrowup','arrowdown','arrowleft','arrowright','w','a','s','d','shift'].includes(k)){e.preventDefault();keys.add(k)}
 if(observing)return
 if(['enter',' '].includes(k)&&!e.repeat&&(cursor||!e.target.matches('button'))){e.preventDefault();confirmInput()}
})

function observe(active){
 if(over&&active)return
 observing=active;drag=pointer=cursor=hold=null
 $('observe').hidden=!active;document.body.classList.toggle('observing',active)
 if(active){
 let s=state
 yaw=0;pitch=stage===5?.26:.43
 let p=stage===2?s.units.reduce((a,b)=>a.n>b.n?a:b):stage===4?sortPos(s.pick<0?11:s.pick):s.head
 anchor=!stage?V(innerWidth/innerHeight<.85?0:innerWidth/innerHeight<1.2?1.48:2.06,1.1,innerWidth/innerHeight<.85?1.15:0):stage===5?V(-7.3,1+Number($('ratio').value)*.051,0):V(p.x,.41,p.z)
 zoom=stage===5?13:stage?5.4:7
 tone(690)
 }
}
$('inspect').onclick=()=>observe(true);$('return').onclick=()=>observe(false)
function distanceAdjust(k){zoom=clamp(zoom*k,stage&&stage!==5?2.2:4,22)}
$('plus').onclick=()=>distanceAdjust(.8);$('minus').onclick=()=>distanceAdjust(1.25)
$('view').addEventListener('wheel',e=>{if(observing){e.preventDefault();distanceAdjust(e.deltaY<0?.9:1.1)}},{passive:false})
function look(dt){
 const gp=navigator.getGamepads?.()?.[0]
 const key=k=>keys.has(k)?1:0
 yaw+=dt*1.6*(key('arrowright')-key('arrowleft')+(gp?.axes[0]||0))
 pitch=clamp(pitch+dt*(key('arrowdown')-key('arrowup')+(gp?.axes[1]||0)),.13,1.53)
 if(!hold&&!keys.size)yaw+=dt*.075
 const d=zoom*(innerWidth<innerHeight?1.34:1)
 camera(V(Math.sin(yaw)*d*Math.cos(pitch),d*Math.sin(pitch),Math.cos(yaw)*d*Math.cos(pitch)).add(anchor),anchor,43)
}
function frame(ms){
 requestAnimationFrame(frame)
 let dt=Math.min(.14,(ms-last)/1000||0);last=ms
 if(document.hidden)return
 padControl(dt);updatePad();if($('modal').open)return
 let elapsed=dt;if(observing)dt=0;t+=dt;fx=[];huds=[];begin(!stage)
 if(!stage)titleScene()
 else{
 if(notice&&t>notice){notice=0;$('tip').textContent=data[stage-1][2]}
 tilt+=((+high)-tilt)*Math.min(1,dt*6)
 let intro=clamp((cinema-t)/.92,0,1)**3
 let angle=stage===5?.23+tilt*.23:1.01+tilt*.48-.44*intro,d=stage===5?29:41
 let aspect=innerWidth/innerHeight
 let target=stage===5?V(0,3.4,0):V(0,.15,.26),eye=V(0,d*Math.sin(angle),d*Math.cos(angle)).add(target)
 let range=Math.max(stage===5?8.4:8.35+tilt*.33,11.55/aspect)
 camera(eye,target,Math.atan(range*(1-.32*intro)/d)*360/tau*2)
 for(let z of [-5.1,5.1])for(let i=-10;i<=10;i++)ball(i,.025,z,.035,.035,.035,'#7bc5aa')
 if(stage!==5)line([xy(-10,-5.1),xy(10,-5.1),xy(10,5.1),xy(-10,5.1),xy(-10,-5.1)],'#a2ffea48',1)
 ;[null,feed,gather,migrate,sort,scatter][stage](dt)
 }
 if(stage)sparkle(dt)
 if(cursor&&stage&&stage!==5&&!over){ring(cursor,.32,'white',3);ring(cursor,.39,'#052631',1.5)}
 if(observing)look(elapsed)
 render(t,observing);if(!observing)for(let call of [...fx,...huds])call()
 if(doneTime&&t>=doneTime){doneTime=0;$('modal').showModal()}
}
function route(){
 const n=+location.hash.slice(1)
 enter([1,2,3,4,5].includes(n)?n:0)
 $('ratio').disabled=false
}
addEventListener('hashchange',route)
addEventListener('keydown',e=>{if($('modal').open||e.target.matches('select,input'))return
 if(e.key.toLowerCase()==='v'||(observing&&e.key==='Escape')){observe(!observing);return}
 if(observing)return
 if(/^[1-5]$/.test(e.key))choose(+e.key)
 if(e.key==='Escape')choose(0)
 if(e.key==='c'&&stage)$('camera').click()
})
route();requestAnimationFrame(frame);$('loading').hidden=true
