'use strict';
const find=s=>document.querySelector(s);
const canvas=find('canvas'), ctx=canvas.getContext('2d'), crown=find('.crown'), hint=find('.hint'), turn=find('.turn'), back=find('.back'), house=find('.house'), dialog=find('dialog');
const reduced=matchMedia('(prefers-reduced-motion:reduce)').matches;
const art={};
let progress=0, finish=0, phase='loading', drag=null, frame=0;
const mix=(a,b,t)=>a+(b-a)*t;
const clamp=x=>Math.max(0,Math.min(1,x));
function point(side,t){
  const a=side===0?[337,970,515,883,308,814,533,750]:[766,970,714,872,756,808,591,750];
  const u=1-t;
  return [0,1].map(i=>u*u*u*a[i]+3*u*u*t*a[i+2]+3*u*t*t*a[i+4]+t*t*t*a[i+6]);
}
function scene(){
 ctx.drawImage(art.winter,0,0);
 ctx.save();ctx.beginPath();ctx.ellipse(551,701,423,441,0,0,Math.PI*2);ctx.clip();
 const zoom=1+(reduced?0:.42*easeBetween(finish,.02,.15)*(1-easeBetween(finish,.35,.48)));
 ctx.translate(561,733);ctx.scale(zoom,zoom);ctx.translate(-561,-733);
 ctx.drawImage(art.winter,0,0);
 lights();
 for(let side=0;side<2;side++){
  for(let step=1;step/20<progress;step++){
   const t=step/20,[x,y]=point(side,t);
   ctx.beginPath();ctx.ellipse(x+(step%2?3:-3),y,3.6-t,6-2*t,side?.43:-.43,0,Math.PI*2);ctx.fillStyle='rgba(104,84,62,.30)';ctx.fill();
  }
 }
 encounter([point(0,progress),point(1,progress)]);
 ctx.restore();
 fireworks(finish);
 if(progress>0&&progress<1){ctx.save();ctx.beginPath();ctx.roundRect(491,1166,112,34,8);ctx.clip();const shift=Math.floor(progress*240)%9;ctx.drawImage(art.winter,486,1166,124,34,486+shift,1166,124,34);ctx.restore()}
}
function message(v){hint.textContent=v;find('.sr').textContent=v}
function advance(delta){
 if(phase!=='walk')return;
 const previous=progress;progress=clamp(progress+delta);if(Math.floor(previous*15)!==Math.floor(progress*15))sound.tick();scene();
 if(progress===1){
  phase='giving';message('这杯优乐美给你');const start=performance.now();
  function give(now){const previousFinish=finish,elapsed=now-start;
    finish=reduced?clamp(elapsed/1000):elapsed<4100?.43*elapsed/4100:.43+.57*clamp((elapsed-4100)/10400);
    sound.cue(previousFinish,finish);
    if(finish>=.46 && !find('main').classList.contains('celebrating')){
      find('main').classList.add('celebrating');
      message('美琪圣诞快乐');
    }
    scene();if(finish<1)frame=requestAnimationFrame(give);else{phase='ready';find('main').classList.add('show-flip');message('再点一下旋钮')}}
  frame=requestAnimationFrame(give);
 }
}
function flip(){
 find('main').classList.remove('celebrating','show-flip');const opening=phase==='ready';phase='turning';house.hidden=true;turn.classList.add('flipping');
 setTimeout(()=>{back.hidden=!opening;if(!opening){finish=progress=0;scene()}turn.classList.remove('flipping');
 setTimeout(()=>{phase=opening?'back':'walk';house.hidden=opening;message(opening?'再走一次':'按住旋钮，向右滑 →')},reduced?0:380)},reduced?0:380)
}
function activate(){if(phase==='walk')advance(1/3+.00001);else if(phase==='ready'||phase==='back')flip()}
for(const el of [hint,crown]){
 el.addEventListener('pointerdown',e=>{if(drag||phase==='giving'||phase==='turning')return;sound.unlock();el.setPointerCapture(e.pointerId);drag={id:e.pointerId,x:e.clientX,distance:0}});
 el.addEventListener('pointermove',e=>{if(drag?.id!==e.pointerId)return;const dx=e.clientX-drag.x;drag.x=e.clientX;drag.distance+=Math.abs(dx);if(dx>0)advance(dx/(find('.stage').clientWidth*.65))});
 el.addEventListener('pointerup',e=>{if(drag?.id===e.pointerId){const tap=drag.distance<5;drag=null;if(tap)activate()}});
 el.addEventListener('lostpointercapture',()=>{drag=null});
 el.addEventListener('click',e=>{if(e.detail===0){sound.unlock();activate()}});
}
house.onclick=()=>dialog.showModal();dialog.querySelector('button').onclick=()=>dialog.close();
Promise.all(['winter','dim','boy','girl','cup','boy-side','girl-side'].map(async k=>{let img=new Image();img.src=k+'.webp';await img.decode();art[k]=img})).then(()=>{phase='walk';scene()}).catch(()=>message('画面加载失败，请刷新重试'));
// Set the image source only when a letter has been supplied.
const handwritten=find('#handwriting');
if(handwritten.hasAttribute('src')){
  const showLetter=()=>{handwritten.hidden=false;back.classList.add('signed')};
  if(handwritten.complete && handwritten.naturalWidth)showLetter();
  else handwritten.addEventListener('load',showLetter,{once:true});
}
