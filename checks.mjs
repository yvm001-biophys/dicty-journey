import vm from 'node:vm'
import fs from 'node:fs'
import assert from 'node:assert/strict'
const source=fs.readFileSync('game.js','utf8').replace(/^import .*\n/,'').split('route();requestAnimationFrame')[0]
const elements={},noop=()=>{},document={getElementById:id=>elements[id]??={style:{},addEventListener:noop,close:noop,showModal:noop},querySelector:()=>({}),querySelectorAll:()=>[],body:{classList:{toggle:noop}}}
let sandbox={document,console,structuredClone,addEventListener:noop,ball:noop,cell:noop,halo:noop,shadow:noop,rock:noop,setTimeout:noop,assert}
let tests=`
function tick(fn,n){for(let i=0;i<n&&!over;i++){t+=.02;fx=[];huds=[];fn(.02)}}
enter(1)
state.active=true
for(let j=0;j<5000&&!over;j++){let p=state.head;state.dest=state.food.reduce((a,b)=>dist(a,p)<dist(b,p)?a:b);tick(feed,1)}
assert.equal(state.eaten,60);assert.equal(state.allies.length,15);assert(over);reset(true);assert.equal(state.food.length,120)
enter(2)
for(let i=0;i<3;i++){
 $('level').value=i;reset()
 for(let j=0;j<5;j++){
 tap(state.units[Math.floor(R()*state.units.length)]);tick(gather,72)
 assert.equal(state.units.reduce((n,a)=>n+a.n,0),state.N)
 }
 assert(over);assert.equal(state.turn,5)
}
enter(3)
 let routes=[[[249,285],[297,281],[473,129],[613,265],[657,273],[701,265],[797,213]],[[185,281],[229,285],[265,261],[337,145],[389,117],[433,165],[485,261],[533,281],[581,265],[605,225],[637,161],[705,109],[801,205]],[[153,281],[189,297],[225,285],[249,253],[289,149],[341,113],[385,165],[417,269],[457,293],[497,281],[521,249],[553,153],[605,113],[649,161],[685,289],[725,313],[765,309],[821,257]]]
for(let i=0;i<3;i++){
 $('level').value=i;reset()
 tap(state.goal);tick(migrate,160);assert.equal(state.active,false);assert(!over)
 reset()
 for(const [x,y] of routes[i]){tap(pos(x,y));tick(migrate,90)}
 assert(over);assert.equal(state.turn,routes[i].length)
}
enter(4)
for(let a=0;a<32;a++)for(let b=0;b<32;b++){
 const grid=state.grid.slice(),before=state.turn
 const d=Math.abs(a%8-b%8)+Math.abs(Math.floor(a/8)-Math.floor(b/8))
 tap(sortPos(a));tap(sortPos(b))
 if(d>2){assert.equal(state.pick,a);tap(sortPos(a))}
 assert.equal(state.pick,-1)
 assert.equal(state.turn,before+Number(d>0&&d<=2))
 if(d<=2)[grid[a],grid[b]]=[grid[b],grid[a]]
 assert.deepEqual(state.grid,grid)
 reset(true)
}
for(let k=0;k<50;k++){
 reset(true)
 for(let j=0;j<41&&!over;j++){
  const [a,b]=hintPair(state.grid)
  assert.equal(steps(a,b),1)
  tap(sortPos(a));tap(sortPos(b))
 }
 assert(over);assert.equal(state.turn,state.min);assert.equal(correct(),8)
}
console.log('Stage 4: 1024 pairs and 50 shortest paths passed')
enter(5)
for(let i=0;i<3;i++){
 $('ratio').value=i===1?45:20
 const h=1.62+.102*+$('ratio').value
 state.wind=(state.zone+7.3)/(.21+Math.sqrt(.21**2+2*(h-.21)/8.89))
 fire();tick(scatter,190)
}
assert(over);assert(state.score>=100)
console.log('All 5 stages passed')
`
vm.runInNewContext(source+tests,sandbox,{timeout:20000})
