'use strict';
const $=s=>document.querySelector(s),canvas=$('canvas'),ctx=canvas.getContext('2d');
const card=$('dialog'),motion=matchMedia('(prefers-reduced-motion: reduce)');
const TAU=Math.PI*2,tiers=[],snow=[],stars=[];
let seed=25122026;
function random(){seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296}
const fir=new Image();
fir.src=asset('fir');
function asset(name){return name+'.webp'}
const needles=[];
function texture(tint){
 const c=document.createElement('canvas');c.width=fir.width;c.height=fir.height;
 const g=c.getContext('2d');g.drawImage(fir,0,0);g.globalCompositeOperation='source-atop';g.fillStyle=tint;g.fillRect(0,0,c.width,c.height);return c
}
const N=23;
for(let level=0;level<N;level++){
 const t=(level+.6)/N,n=Math.round(7+t*11),branches=[],offset=random()*TAU;
 for(let i=0;i<n;i++)branches.push({a:offset+i*TAU/n+(random()-.5)*.15,len:.85+.18*random(),twist:random()*.16-.08});
 for(const b of branches)b.radius=t**.8*b.len;
 tiers.push({t,branches});
}
for(let i=0;i<100;i++)snow.push([random(),random(),random(),random()]);
for(let i=0;i<420;i++){
 const x=random(),band=i%3!==0;
 const y=band?.55-.34*x+(random()+random()+random()-1.5)*.13:random();
 stars.push([x,y,random(),random()*TAU]);
}
function stamp(draw,size=96){const c=document.createElement('canvas');c.width=c.height=size;const g=c.getContext('2d');g.translate(size/2,size/2);draw(g,size/2);return c}
const flare=stamp((g,r)=>{const a=g.createRadialGradient(0,0,0,0,0,r);for(const [p,col] of [[0,'#ffffee'],[.05,'#fff3c2'],[.14,'#ffc974dc'],[.31,'#ffad494d'],[1,'#ef852700']])a.addColorStop(p,col);g.fillStyle=a;g.fillRect(-r,-r,r*2,r*2)});
const metals=[['#fff1c7','#c79452','#705135'],['#ffb0a0','#a13c3a','#491e24'],['#fff2da','#c9bcb0','#625e62']].map(([hi,mid,lo])=>stamp((g,r)=>{
 const q=r*.73,gr=g.createRadialGradient(-q*.33,-q*.46,1,0,0,q);gr.addColorStop(0,hi);gr.addColorStop(.24,mid);gr.addColorStop(.69,lo);gr.addColorStop(.95,mid);gr.addColorStop(1,lo);g.fillStyle=gr;g.beginPath();g.arc(0,0,q,0,TAU);g.fill();
 g.fillStyle='#ffe6bf';g.fillRect(-q*.20,-q*1.14,q*.40,q*.17);
 g.fillStyle='#fff9';g.beginPath();g.ellipse(-q*.33,-q*.43,q*.09,q*.18,.6,0,TAU);g.fill();
}));
const backdrop=document.createElement('canvas');
let w,h,H,R,cx,topY,scaleX,scaleY,angle=.38,velocity=0,last=0,raf,held=null;
let frameInterval=1000/30;
let elapsed=0;
let nextPaint=0;
function layout(){
 const width=canvas.clientWidth,height=canvas.clientHeight;
 if(width===w&&height===h)return;
 w=width;h=height;
 const portrait=w<=h;
 // Cap the backing store on high-DPI and large displays.
 const density=Math.min(portrait?1.5:2,devicePixelRatio||1,Math.sqrt(1800000/(w*h)));
 canvas.width=Math.max(1,Math.round(w*density));
 canvas.height=Math.max(1,Math.round(h*density));
 scaleX=canvas.width/w;scaleY=canvas.height/h;
 ctx.setTransform(scaleX,0,0,scaleY,0,0);
 H=portrait?Math.min(h*.58,w*1.22):Math.min(h*.73,w*.63);
 R=H*.40;cx=w*(portrait?.5:.66);topY=portrait?h*.23:h*.13;
 backdrop.width=Math.min(w,canvas.width);backdrop.height=Math.min(h,canvas.height);
 const sky=backdrop.getContext('2d');
 sky.setTransform(backdrop.width/w,0,0,backdrop.height/h,0,0);
 drawStars(sky,stars);
 floorGlow(sky);
 frameInterval=portrait?1000/30:1000/45;
 for(const k of keepsakes){
  const ratio=['us','dragons','garden-doll','december-gifts'].includes(k.img)?.145:.12;
  k.button.style.setProperty('--width',Math.min(84,Math.max(34,H*ratio))+'px');
 }
 refresh();
}
function pos(a,t,r){return [cx+Math.cos(a)*r,topY+t*H+Math.sin(a)*r*.18]}
function spire(x,y,r){
 ctx.drawImage(flare,x-r*3,y-r*3,r*6,r*6);
 for(let i=0;i<8;i++){
  const a=i*Math.PI/4-Math.PI/2,rr=i%2?r*.54:r;
  const tip=[x+rr*Math.cos(a),y+rr*Math.sin(a)];
  for(const sign of [-1,1]){ctx.fillStyle=sign<0?'#fff3c6':'#b68b54';ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(...tip);ctx.lineTo(x+r*.18*Math.cos(a+sign*Math.PI/8),y+r*.18*Math.sin(a+sign*Math.PI/8));ctx.fill()}
 }
}
function floorGlow(ctx){
 ctx.save();ctx.translate(cx,topY+H*1.045);ctx.scale(1,.12);
 const gr=ctx.createRadialGradient(0,0,0,0,0,R*1.55);gr.addColorStop(0,'#e6c28d48');gr.addColorStop(.45,'#93aaa12a');gr.addColorStop(1,'#abbcb500');
 ctx.fillStyle=gr;ctx.fillRect(-R*1.6,-R*1.6,R*3.2,R*3.2);ctx.restore();
}
function branch(b,t){
 const c=b.cos,z=b.depth,r=R*b.radius;
 const dx=c*r,dy=H*(.033+.044*t)+z*r*.18, startY=topY+H*t-H*.048;
 // Project the bough's long axis and its lateral axis independently.
 const breadth=r*(.36+.10*t),crossX=-z*breadth,crossY=c*breadth*.22+b.twist*r;
 const shade=Math.max(0,Math.min(3,Math.round(1.5+z*1.15-c*.45)));
 ctx.setTransform(scaleX*dx/520,scaleY*dy/520,scaleX*crossX/172,scaleY*crossY/172,scaleX*cx,scaleY*startY);
 ctx.drawImage(needles[shade],0,-86,520,172);
}
const ornaments=[],lamps=[];
for(let i=0;i<23;i++){let t=.13+.84*Math.sqrt(random());ornaments.push({a:i*2.39996,t,r:t**.8*(.79+.09*random()),size:.010+.011*random(),type:i%3})}
for(let i=0;i<181;i++){let t=.03+.95*i/181;lamps.push({t,a:t*TAU*5.2,r:t**.8*(.81+.045*Math.sin(t*TAU*11)),twinkle:random()*TAU})}
function trims(t,limit,time){
 for(const p of ornaments){if(p.t<t||p.t>=limit)continue;const a=p.a+angle;if(Math.sin(a)<-.08)continue;
  const [x,y]=pos(a,p.t,R*p.r),s=H*p.size*2;ctx.drawImage(metals[p.type],x-s/2,y-s/2,s,s)}
 for(const p of lamps){if(p.t<t||p.t>=limit)continue;const a=p.a+angle,z=Math.sin(a);if(z<-.15)continue;
  const [x,y]=pos(a,p.t,R*p.r),s=H*(.034+.010*Math.sin(p.twinkle+time*1.6));ctx.globalAlpha=.63+.33*Math.max(0,z);ctx.drawImage(flare,x-s/2,y-s/2,s,s);
 }ctx.globalAlpha=1;
}
// Screen-space sky sits behind all geometry, so sparks cannot cover a hanging keepsake.
const show=[
 [0,.23,.39,1.0,43], [1.5,.82,.32,.74,339], [3.8,.13,.52,.79,354],
 [4.5,.79,.45,.97,38], [7,.36,.31,.77,280], [8.6,.88,.38,.72,23],
 [10,.18,.39,1.06,343], [10.45,.76,.31,1.04,43]
].map(([at,x,y,size,hue])=>({at,x,y,size,hue,rays:Array.from({length:68},(_,i)=>{
 const a=TAU*i/68+random()*.05,reach=(i%3===0?.65:1)*(.84+.16*random());
 const sparkle=random();
 return [Math.cos(a)*reach,Math.sin(a)*reach,sparkle,`hsl(${hue} 91% ${65+sparkle*18}%)`];
})}));
function drawStars(ctx,points){
 for(const [x,y,v,phase] of points){
  ctx.globalAlpha=(.46+.17*Math.sin(phase))*(.3+.7*v);
  ctx.fillStyle=v>.78?'#ffdeb0':'#d6e6ff';
  const r=.45+v*.95;ctx.fillRect(x*w,y*h,r,r);
  if(v>.96){ctx.fillRect(x*w-2,y*h+.45,5,.65);ctx.fillRect(x*w+.45,y*h-2,.65,5)}
 }
 ctx.globalAlpha=1;
}
function fireworks(seconds){
 ctx.save();
 if(!motion.matches){
  const cycle=seconds%15, scale=Math.min(w*.16,h*.112);
  ctx.globalCompositeOperation='screen';ctx.lineCap='round';
  for(const shell of show){
   const age=cycle-shell.at;if(age<0||age>2.85)continue;
   const x=w*shell.x,y=h*shell.y,r=scale*shell.size;
   if(age<.48){
    const u=age/.48,px=x+(1-u)*r*.17,py=y+(1-u)*r*1.35;
    const tail=ctx.createLinearGradient(px,py,px,py+r*.36);
    tail.addColorStop(0,'#ffe8b7');tail.addColorStop(1,'transparent');
    ctx.strokeStyle=tail;ctx.lineWidth=1.35;ctx.beginPath();ctx.moveTo(px,py);ctx.lineTo(px+2,py+r*.36);ctx.stroke();continue;
   }
   const t=(age-.48)/2.37,lag=Math.max(0,t-.095);
   const head=1-Math.exp(-3.6*t),tail=1-Math.exp(-3.6*lag);
   for(const [dx,dy,seed,color] of shell.rays){
    const ex=x+r*dx*head,ey=y+r*(dy*head+.44*t*t);
    ctx.globalAlpha=(1-t)**1.25*(.63+.35*Math.cos(seed*8+t*13));
    ctx.strokeStyle=color;
    ctx.lineWidth=.85+seed*.65;ctx.beginPath();ctx.moveTo(x+r*dx*tail,y+r*(dy*tail+.44*lag*lag));ctx.lineTo(ex,ey);ctx.stroke();
    if(seed>.62){ctx.fillStyle='#fff0ce';ctx.fillRect(ex,ey,1.4,1.4)}
   }
   ctx.globalAlpha=1;
  }
 }
 ctx.restore();
}
function tick(ms){
 if(ms+0.5>=nextPaint||held!==null){
  paint(ms);
  nextPaint=held===null?Math.max(nextPaint+frameInterval,ms):ms+frameInterval;
 }
 raf=requestAnimationFrame(tick);
}
function paint(ms){
 const dt=last?Math.min(.1,(ms-last)/1000):0;
 last=ms;
 if(!motion.matches){
  elapsed+=dt;
  if(held===null){angle+=(.054+velocity)*dt;velocity*=Math.exp(-3.7*dt)}
 }
 const time=motion.matches?0:elapsed;
 ctx.clearRect(0,0,w,h);
 ctx.drawImage(backdrop,0,0,w,h);
 if(needles.length){
  fireworks(time+.52);
  // Compute depth once per branch before sorting each tier for occlusion.
  for(let j=N-1;j>=0;j--){
   const tier=tiers[j];
   for(const b of tier.branches){b.depth=Math.sin(b.a+angle);b.cos=Math.cos(b.a+angle)}
   tier.branches.sort((a,b)=>a.depth-b.depth);
   for(const b of tier.branches)branch(b,tier.t);
  }
  ctx.setTransform(scaleX,0,0,scaleY,0,0);
  trims(0,1,time);
  spire(cx,topY-H*.037,H*.036);
  ctx.fillStyle='#e8e8dc';
  for(const [sx,sy,k,p] of snow){
   const x=(sx*w+Math.sin(time*.24+p*12)*9+w)%w,y=(sy*h+time*(4+k*12))%h;
   ctx.globalAlpha=.13+k*.42;ctx.beginPath();ctx.arc(x,y,.45+k*k*1.85,0,TAU);ctx.fill();
  }
  ctx.globalAlpha=1;
 }
 drawCharms(time);
}
function refresh(){
 cancelAnimationFrame(raf);
 last=0;
 if(!w||!h||document.hidden)return;
 paint(performance.now());
 nextPaint=performance.now()+frameInterval;
 if(needles.length&&!motion.matches&&!card.open)raf=requestAnimationFrame(tick);
}
fir.decode().then(()=>{
 for(const tint of ['#0a1f2bd1','#132c32a0','#25423b55','#83928128'])needles.push(texture(tint));
 refresh();
}).catch(()=>{});
new ResizeObserver(layout).observe(canvas);
motion.addEventListener('change',refresh);
canvas.onpointerdown=e=>{held=e.pointerId;canvas.setPointerCapture(held);canvas.dataset.x=e.clientX;velocity=0};
canvas.onpointermove=e=>{if(held!==e.pointerId)return;const dx=e.clientX-Number(canvas.dataset.x);canvas.dataset.x=e.clientX;angle+=dx*.009;velocity=Math.max(-2,Math.min(2,dx*.08));if(motion.matches)refresh()};
canvas.onlostpointercapture=()=>{held=null};
const keepsakes=[
 {img:'squish',name:'彩色方糖捏捏',line:'捏一下试试',t:.28,a:1.05},
 {img:'taro',name:'香芋味优乐美',line:'这杯优乐美给你。',t:.44,a:2.28},
 {img:'dragons',name:'无牙仔和光煞',line:'你的 LO，我的 VE。凑在一起，刚刚好。',t:.56,a:.04},
 {img:'roses',name:'给你的红玫瑰',line:'2026.11.22',t:.70,a:2.57},
 {img:'us',name:'我们两个',line:'cfh❤wmq',t:.79,a:1.15},
 {img:'garden-doll',detail:'garden-photo',name:'合肥植物园',line:'2026.11.15',t:.88,a:-.20},
 {img:'bento',detail:'bento-chat',name:'打不碎的爱心便当',line:'2026.12.02',t:.93,a:2.34},
 {img:'december-gifts',name:'2026.12.05',line:'谢谢你像填满了我的心一样填满了我的包',t:.56,a:1.29},
];
let selected=0;
for(const [i,k] of keepsakes.entries()){
 const button=document.createElement('button');button.className='charm';button.dataset.item=k.img;button.setAttribute('aria-label',k.name);
 const img=new Image();img.decoding='async';img.src=asset(k.img+'-thumb');img.alt='';button.hidden=true;button.append(img);
 button.onclick=()=>openKeepsake(i);$('#charms').append(button);k.button=button;
}
function drawCharms(time){
 for(const k of keepsakes){
  const a=k.a+angle,z=Math.sin(a),[x,y]=pos(a,k.t,R*Math.pow(k.t,.8)*.83);
  k.button.hidden=z<-.23;
  if(k.button.hidden)continue;
  k.button.style.transform=`translate(${x}px,${y}px) translate(-50%,-20%)`;
  k.button.style.setProperty('--sway',(.7+Math.sin(time*.85+k.t*17)*2.4)+'deg');
 }
}
function showItem(i){
 selected=(i+keepsakes.length)%keepsakes.length;const k=keepsakes[selected];
 const photo=$('.object');photo.src=asset(k.detail||k.img);photo.alt=k.name;
 card.dataset.item=k.img;$('#detail-title').textContent=k.name;$('.caption p').textContent=k.line;
 $('.counter').textContent=(selected+1)+' / '+keepsakes.length;
}
function openKeepsake(i){showItem(i);card.showModal();cancelAnimationFrame(raf)}
$('.close').onclick=()=>card.close();
$('.previous').onclick=()=>showItem(selected-1);$('.next').onclick=()=>showItem(selected+1);
$('.object').onclick=()=>{if(card.dataset.item==='squish'&&!motion.matches)$('.object').animate([{transform:'scale(1)'},{transform:'rotate(-13deg) skewX(-8deg) scale(1.06,.94)'},{transform:'rotate(8deg) skewX(4deg)'},{transform:'scale(1)'}],{duration:540})};
card.onclose=refresh;
const music=document.querySelector(".music");
let audio,timer,enabled=false,index=0;
const melody=[523,659,784,0,698,659,587,0,523,587,659,784,659,587,523,0];
function bell(){const hz=melody[index++%melody.length];if(!hz||!audio||audio.state!=='running')return;
 const t=audio.currentTime,o=audio.createOscillator(),g=audio.createGain();
 o.frequency.value=hz;g.gain.setValueAtTime(.001,t);g.gain.exponentialRampToValueAtTime(.08,t+.018);g.gain.exponentialRampToValueAtTime(.0001,t+1.3);
 o.connect(g);g.connect(audio.destination);o.onended=()=>{o.disconnect();g.disconnect()};o.start();o.stop(t+1.31)}
function stopMusic(){enabled=false;clearInterval(timer);music.setAttribute('aria-label','开启八音盒');music.setAttribute('aria-pressed','false');if(audio)audio.suspend().catch(()=>{})}
music.onclick=async()=>{if(enabled){stopMusic();return}try{const Engine=window.AudioContext||window.webkitAudioContext;audio=audio||new Engine();enabled=true;await audio.resume();if(!enabled)return;music.setAttribute('aria-label','关闭八音盒');music.setAttribute('aria-pressed','true');bell();timer=setInterval(bell,560)}catch{stopMusic()}};
document.addEventListener('visibilitychange',()=>{if(document.hidden){cancelAnimationFrame(raf);stopMusic()}else refresh()});
