// All points use the same scene coordinates as the two paths.
function easeBetween(value, start, end) {
  const t = clamp((value - start) / (end - start));
  return t * t * (3 - 2 * t);
}
function shape(path, color) {
  ctx.fillStyle = color;
  ctx.fill(new Path2D(path));
}
function oval(x, y, rx, ry, color) {
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.ellipse(x, y, rx, ry, 0, 0, Math.PI*2);
  ctx.fill();
}
function paper(light, shadow) {
  const g = ctx.createLinearGradient(-12,-40,14,-35);
  g.addColorStop(0,shadow); g.addColorStop(.6,light); g.addColorStop(1,shadow);
  return g;
}
function profile(girl, x, y) {
  ctx.save(); ctx.translate(x,y); ctx.scale(girl?-1:1,1);
  const hair=paper('#493a32','#272320');
  const coat=girl?paper('#fff3da','#c4b29d'):paper('#65716e','#374341');
  for(const dx of [-7,5]){
    oval(dx,-15,4.4,14,'#49443d');
    oval(dx+1,-2.8,6.1,2.8,girl?'#e8ddc9':'#59473b');
  }
  shape('M-7 -65 Q-15 -62 -14 -43 L-15 -25 Q-4 -21 12 -25 L11 -50 Q13 -65 4 -65 Z',coat);
  if(girl){
    for(let row=0;row<6;row++)for(let col=0;col<4;col++)
      oval(-10+col*5+(row%2)*1.5,-57+row*5, .65,.7,'#786e61');
  }else{
    shape('M6 -65 L9 -63 -9 -34 -12 -35 Z','#bf9256');
    shape('M-17 -43 Q-7 -45 0 -41 L-2 -27 Q-9 -25 -18 -29 Z','#bc8843');
    shape('M-18 -43 L0 -43 -1 -37 -18 -36 Z','#d3a05a');
    oval(-9,-40,2.6,.8,'#635039');
  }
  shape('M-4 -66 L-5 -75 5 -76 5 -65 Z','#b78c70');
  shape('M-9 -83 Q-8 -94 2 -92 Q11 -91 11 -83 L14 -79 11 -78 Q11 -71 5 -71 Q-5 -71 -9 -83Z',paper('#f3ccaa','#cda387'));
  shape('M-10 -76 Q-17 -93 -3 -96 Q9 -100 13 -88 L8 -88 6 -84 5 -89 Q0 -82 -5 -82 L-6 -75Z',hair);
  oval(8.7,-82,.8,.65,'#45362f');
  if(girl){
    shape('M-10 -92 Q-22 -99 -21 -83 Q-20 -73 -25 -67 Q-15 -69 -15 -82 Q-15 -90 -10 -89Z',hair);
    oval(-12,-91,2,2.7,'#dfcfb4');
  }
  ctx.restore();
}
function sleeve(sx,sy,hx,hy,girl){
  const direction=girl?-1:1;
  ctx.lineCap='round';ctx.lineJoin='round';ctx.lineWidth=7;
  ctx.strokeStyle=girl?'#e7d9c3':'#495651';
  ctx.beginPath();ctx.moveTo(sx,sy);
  ctx.quadraticCurveTo(sx+direction*3,Math.max(sy+10,hy+6),hx-direction*2.3,hy);
  ctx.stroke();
}
function encounter(feet){
  const [bx,by]=feet[0],[gx,gy]=feet[1];
  const pivot=easeBetween(finish,.07,.25);
  const offer=easeBetween(finish,.29,.50),take=easeBetween(finish,.42,.56);
  const release=easeBetween(finish,.66,.82),cradle=easeBetween(finish,.70,.87);
  const scale=1-.45*progress, walk=Math.sin(progress*20*Math.PI);
  for(const [i,key] of ['boy','girl'].entries()){
    const [x,y]=feet[i],sprite=art[key];
    ctx.save();ctx.translate(x,y-(reduced?0:Math.abs(walk)*2));ctx.rotate(reduced?0:walk*.025);
    ctx.globalAlpha=1-pivot;
    ctx.drawImage(sprite,-sprite.width*scale/2,-sprite.height*scale,sprite.width*scale,sprite.height*scale);
    ctx.restore();
  }
  const holdX=bx+34*scale,holdY=by-120*scale;
  const shared=(bx+gx)/2;
  const cupX=mix(mix(holdX,shared,offer),gx-15,cradle);
  const cupY=mix(holdY,by-54,pivot)+Math.sin(offer*Math.PI)*-2-cradle*3;
  if(pivot>0){
    ctx.save();ctx.globalAlpha=pivot;
    profile(false,bx,by);profile(true,gx,gy);
    const boyHand=mix(mix(holdX-3,shared-3,offer),bx+10,release);
    const girlHand=mix(gx-10,cupX+3,take);
    const boyY=mix(cupY+3,by-40,release),girlY=mix(gy-40,cupY+3,take);
    sleeve(bx+6,by-58,boyHand,boyY,false);
    sleeve(gx-6,gy-58,girlHand,girlY,true);
    ctx.restore();
    ctx.drawImage(art.cup,cupX-4,cupY-5.8,8,11.6);
    ctx.save();ctx.globalAlpha=pivot;
    oval(boyHand,boyY,2.5,1.9,'#e9ba94');oval(girlHand,girlY,2.5,1.9,'#edc3a1');
    if(take>.6)oval(girlHand-1,girlY+2.8,2.4,1.4,'#e3b594');
    ctx.restore();
  }else{
    ctx.drawImage(art.cup,holdX-art.cup.width*scale/2,holdY-art.cup.height*scale/2,art.cup.width*scale,art.cup.height*scale);
  }
}
function lights(){
  const lit=easeBetween(finish,.82,.99);
  ctx.drawImage(art.dim,450,346);
  if(!lit)return;
  ctx.save();
  const height=388*lit;
  ctx.beginPath();ctx.rect(450,734-height,230,height);ctx.clip();
  ctx.globalAlpha=lit;ctx.drawImage(art.winter,450,346,230,388,450,346,230,388);
  ctx.restore();
  const bulbs=[[478,699],[525,685],[596,688],[628,673],[553,653],[498,638],[605,620],[534,602],[580,582],[523,559],[583,540],[547,518],[571,497],[552,468],[562,369]];
  for(const [x,y] of bulbs){
    const intensity=easeBetween(lit,(710-y)/390,Math.min(1,(710-y)/390+.14));
    if(!intensity)continue;
    const radius=y<400?22:9;
    const halo=ctx.createRadialGradient(x,y,0,x,y,radius);
    halo.addColorStop(0,'rgba(255,243,187,'+intensity*.8+')');
    halo.addColorStop(.28,'rgba(255,195,96,'+intensity*.27+')');halo.addColorStop(1,'transparent');
    ctx.fillStyle=halo;ctx.fillRect(x-radius,y-radius,2*radius,2*radius);
  }
}
