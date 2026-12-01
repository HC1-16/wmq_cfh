// All points use the same scene coordinates as the two paths.
function easeBetween(value, start, end) {
  const t = clamp((value - start) / (end - start));
  return t * t * (3 - 2 * t);
}
// The heel, fingertips and cheek are registered in each cropped portrait.
function encounter(feet){
  const pivot=easeBetween(finish,.045,.14);
  const offer=easeBetween(finish,.14,.27);
  const settle=easeBetween(finish,.31,.40);
  const scale=1-.45*progress;
  const walk=reduced?0:Math.sin(progress*20*Math.PI);
  const palms=[];
  for(const [i,key] of ['boy','girl'].entries()){
    const [x,y]=feet[i], backPose=art[key], sidePose=art[key+'-side'];
    const height=backPose.height*scale;
    const width=height*sidePose.width/sidePose.height;
    const lean=i===0?3*offer-5*settle:-3*offer+3*settle;
    const left=x-width*(i===0?.40:.68)+lean;
    const top=y-height;
    ctx.save();ctx.translate(x,y-Math.abs(walk)*2);ctx.rotate(walk*.025);
    ctx.globalAlpha=1-pivot;
    ctx.drawImage(backPose,-backPose.width*scale/2,-height,backPose.width*scale,height);
    ctx.restore();
    ctx.save();ctx.globalAlpha=pivot;
    ctx.drawImage(sidePose,left,top,width,height);
    if(i===1 && finish>.30){
      const cx=left+width*.53,cy=top+height*.166;
      const blush=ctx.createRadialGradient(cx,cy,0,cx,cy,3.0);
      blush.addColorStop(0,'rgba(205,99,93,'+(.47*easeBetween(finish,.30,.39))+')');
      blush.addColorStop(1,'rgba(205,99,93,0)');
      ctx.fillStyle=blush;ctx.fillRect(cx-3,cy-3,6,6);
    }
    ctx.restore();
    palms.push([left+width*(i===0?.93:.09),top+height*(i===0?.39:.384)]);
  }
  const handover=easeBetween(finish,.265,.325);
  const cupX=mix(feet[0][0]+34*scale,mix(palms[0][0],palms[1][0],handover),pivot);
  const cupY=mix(feet[0][1]-120*scale,mix(palms[0][1],palms[1][1],handover)-4,pivot);
  ctx.drawImage(art.cup,cupX-7*scale,cupY-8*scale,14*scale,16*scale);
}
function lights(){
  const lit=easeBetween(finish,.34,.49);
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

// Shell coordinates follow the open sky of the ornament. Every launch is repeatable.
const salutes=[];
function volley(start, shells, duration=.18){
  shells.forEach(([x,y,r,h],i)=>salutes.push({start:start+i*.005,x,y,r,h,duration}));
}
volley(.43,[[393,446,81,39],[702,428,84,344]]);
volley(.49,[[331,483,58,15],[460,390,82,350],[647,375,88,43],[773,468,60,23]]);
volley(.56,[[340,435,70,340],[507,356,82,40],[599,360,86,18],[744,421,74,350]]);
volley(.63,[[281,494,58,36],[386,412,78,18],[537,351,92,349],[693,395,83,36],[800,494,63,38]]);
volley(.695,[[314,468,76,345],[432,384,81,40],[562,348,89,18],[673,386,85,340],[774,458,75,35]]);
volley(.76,[[331,455,93,37],[424,390,102,344],[542,362,108,43],[654,389,103,354],[759,457,96,39]],.208);
const shells=salutes.map(({start,x,y,r,h,duration},id)=>{
  const rays=Array.from({length:64},(_,j)=>{
    const angle=j*2.399963+id;
    const speed=r*(.44+.56*(.5+.5*Math.sin(j*27.43+id)));
    return {vx:Math.cos(angle)*speed,vy:Math.sin(angle)*speed,
      ink:'hsl('+(h+(j%5)*2)+' 96% '+(64+j%4*6)+'%)'};
  });
  return {start,x,y,r,duration,rays};
});
function fireworks(time){
  if(reduced || time<.43 || time>=1)return;
  ctx.save();ctx.beginPath();ctx.ellipse(551,701,409,428,0,0,Math.PI*2);ctx.clip();
  ctx.globalCompositeOperation='screen';ctx.lineCap='round';
  for(const {start,x,y,r,duration,rays} of shells){
    const t=(time-start)/duration;
    if(t<0 || t>=1)continue;
    if(t<.19){
      const u=t/.19, offset=(x-552)*.11;
      const px=x-offset*(1-u),py=mix(559,y,u);
      const tail=ctx.createLinearGradient(px,py,px,py+34);
      tail.addColorStop(0,'#fffcdf');tail.addColorStop(.3,'#ffc078');tail.addColorStop(1,'transparent');
      ctx.strokeStyle=tail;ctx.lineWidth=2;ctx.beginPath();ctx.moveTo(px,py);ctx.lineTo(px-offset*.12,py+34);ctx.stroke();continue;
    }
    const age=(t-.19)/.81, lag=Math.max(0,age-.115);
    const dist=1-Math.exp(-3*age),trail=1-Math.exp(-3*lag);
    const fall=r*.48*age*age, trailFall=r*.48*lag*lag;
    for(const [j,ray] of rays.entries()){
      const ex=x+ray.vx*dist,ey=y+ray.vy*dist+fall;
      ctx.globalAlpha=(1-age)**.68*(.8+.2*Math.sin(j+age*14));
      ctx.strokeStyle=ray.ink;ctx.lineWidth=j%4?1.65:2.5;
      ctx.beginPath();ctx.moveTo(x+ray.vx*trail,y+ray.vy*trail+trailFall);ctx.lineTo(ex,ey);ctx.stroke();
      if(j%3===0){ctx.fillStyle='#fff4cc';ctx.fillRect(ex-1,ey-1,2,2)}
      if(age>.48 && j%5===0){
        ctx.fillStyle='#ffddb2';const d=(age-.48)*12;
        ctx.fillRect(ex+d,ey+d,1.8,1.8);ctx.fillRect(ex-d,ey+d*.8,1.8,1.8);
      }
    }
    ctx.globalAlpha=1;
  }
  ctx.restore();
}
