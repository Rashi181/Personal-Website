// Original editorial motion illustrations. They depict the product concepts,
// not screenshots, clinical images, or measured results.
export type ProjectArt = (g: CanvasRenderingContext2D, t: number) => void;
const W = 600, H = 400;
const C = { white: '#e5e7e4', faded: '#7c8588', rule: '#30383a', blue: '#9eb9f2', mint: '#89c8b5', orange: '#e5ab71' };
const TAU = Math.PI * 2;
type Pt = [number,number];
function path(g: CanvasRenderingContext2D, p: Pt[], color: string, w=1.2) {
  g.beginPath(); p.forEach(([x,y],i)=>i?g.lineTo(x,y):g.moveTo(x,y));g.lineWidth=w;g.strokeStyle=color;g.lineJoin='round';g.lineCap='round';g.stroke();
}
function poly(g: CanvasRenderingContext2D,p:Pt[],fill:string,stroke?:string) {
  g.beginPath();p.forEach(([x,y],i)=>i?g.lineTo(x,y):g.moveTo(x,y));g.closePath();g.fillStyle=fill;g.fill();if(stroke){g.strokeStyle=stroke;g.lineWidth=1;g.stroke();}
}
function circle(g:CanvasRenderingContext2D,x:number,y:number,r:number,color:string|CanvasGradient) {
  g.fillStyle=color;g.beginPath();g.arc(x,y,r,0,TAU);g.fill();
}
function box(g:CanvasRenderingContext2D,x:number,y:number,w:number,h:number,fill:string,stroke?:string,r=0) {
  g.beginPath();g.roundRect(x,y,w,h,r);g.fillStyle=fill;g.fill();if(stroke){g.strokeStyle=stroke;g.lineWidth=1.1;g.stroke();}
}
function label(g:CanvasRenderingContext2D,s:string,x:number,y:number,color=C.faded, size=12, align:CanvasTextAlign='left') {
  g.font=`500 ${size}px monospace`;g.fillStyle=color;g.textAlign=align;g.textBaseline='middle';g.fillText(s,x,y);
}
function bg(g:CanvasRenderingContext2D, shade:string) {
  g.clearRect(0,0,W,H);g.fillStyle=shade;g.fillRect(0,0,W,H);
  // Quiet paper-like texture, deterministic and without a noisy glow.
  for(let y=0;y<H;y+=8)for(let x=0;x<W;x+=8){
    const n=(Math.sin(x*127.1+y*311.7)*43758.5453)%1;
    if(n>.45){g.fillStyle='rgba(255,255,255,.025)';g.fillRect(x,y,1,1);}
  }
}
function rule(g:CanvasRenderingContext2D,y=330){path(g,[[48,y],[552,y]],'#414849',1);}
function tick(g:CanvasRenderingContext2D,x:number,y:number,c=C.mint){path(g,[[x-4,y],[x-1,y+3],[x+5,y-4]],c,1.7);}

// An editorial three-frame storyboard with a timed playback marker.
const virality:ProjectArt=(g,t)=>{
  bg(g,'#171921');
  const cols=['#273648','#39364a','#383a32'];
  for(let i=0;i<3;i++){
    const x=60+i*166,y=64;
    box(g,x,y,147,226,'#202529','#536068',4);
    for(let j=0;j<8;j++) {box(g,x+5,y+10+j*27,5,13,'#78817e');box(g,x+137,y+10+j*27,5,13,'#78817e');}
    g.save();g.beginPath();g.rect(x+16,y+16,115,194);g.clip();
    g.fillStyle=cols[i];g.fillRect(x+16,y+16,115,194);
    // Three different film compositions. The film is stylized, not a fake product UI.
    if(i===0){
      circle(g,x+78,y+78,29,'#c6b7a0');poly(g,[[x+18,y+210],[x+54,y+122],[x+102,y+122],[x+135,y+210]],'#9aafca');
      path(g,[[x+31,y+36],[x+46,y+36]],'#d1d7d6',1);path(g,[[x+31,y+36],[x+31,y+51]],'#d1d7d6',1);
    }else if(i===1){
      circle(g,x+73,y+102,37,'#8778aa');circle(g,x+73,y+102,19,'#d8c5b1');
      for(let k=0;k<8;k++){const a=k*TAU/8;path(g,[[x+73+44*Math.cos(a),y+102+44*Math.sin(a)],[x+73+65*Math.cos(a),y+102+65*Math.sin(a)]],'#b3a2d9',1.4);}
      path(g,[[x+28,y+172],[x+119,y+172]],'#c6b5d2',1.5);
    }else{
      poly(g,[[x+18,y+175],[x+49,y+122],[x+78,y+153],[x+113,y+82],[x+132,y+113],[x+132,y+214],[x+18,y+214]],'#738f82');
      circle(g,x+94,y+70,20,'#d9c6a0');path(g,[[x+36,y+174],[x+62,y+153],[x+88,y+172],[x+116,y+132]],'#d2d1b9',1.6);
    }
    g.restore();
    label(g,['HOOK','STORY','PAYOFF'][i],x+73,307,C.white,12,'center');
  }
  rule(g,337);const p=(t%7)/7;path(g,[[60,337],[60+480*p,337]],C.orange,2.6);circle(g,60+480*p,337,4,C.orange);
  label(g,'REEL REVIEW',60,360,C.faded);label(g,'BEFORE PUBLISHING',540,360,C.faded,12,'right');
};

// Large monochrome diagnostic-film illustration with a restrained heat overlay.
const medecho:ProjectArt=(g,t)=>{
  bg(g,'#10191b');
  box(g,83,43,298,306,'#172225','#556467',2);
  g.save();g.beginPath();g.rect(89,49,286,294);g.clip();
  const cx=232,cy=192;
  const lung=(side:number)=>{
    g.beginPath();g.moveTo(cx+side*17,88);g.bezierCurveTo(cx+side*59,74,cx+side*99,120,cx+side*99,183);
    g.bezierCurveTo(cx+side*110,236,cx+side*89,278,cx+side*30,289);
    g.bezierCurveTo(cx+side*13,272,cx+side*19,237,cx+side*15,192);
    g.bezierCurveTo(cx+side*9,148,cx+side*10,103,cx+side*17,88);g.closePath();
    g.fillStyle='#223033';g.fill();g.strokeStyle='#91a6a5';g.lineWidth=1.5;g.stroke();
    for(let k=0;k<8;k++){
      const yy=113+k*20;g.beginPath();g.moveTo(cx+side*8,yy);g.bezierCurveTo(cx+side*39,yy-24,cx+side*90,yy-13,cx+side*102,yy+9);g.strokeStyle='rgba(189,207,205,.22)';g.lineWidth=4;g.stroke();
    }
    path(g,[[cx,89],[cx+side*35,75],[cx+side*91,93]],'#819797',3);
  };
  lung(-1);lung(1);
  path(g,[[cx,68],[cx,295]],'#a4b7b4',5);for(let j=0;j<12;j++)box(g,cx-5,95+j*15,10,6,'#6c817e',undefined,1);
  const r=48+3*Math.sin(t*1.5),grad=g.createRadialGradient(277,221,1,277,221,r);
  grad.addColorStop(0,'#e7c982eb');grad.addColorStop(.36,'#db916c99');grad.addColorStop(.8,'#a95d550e');grad.addColorStop(1,'#a95d5500');circle(g,277,221,r,grad);
  g.strokeStyle='#e6b57d';g.setLineDash([4,5]);g.beginPath();g.arc(277,221,31,0,TAU);g.stroke();g.setLineDash([]);
  const scan=65+(Math.sin(t*.45)+1)*132;path(g,[[90,scan],[374,scan]],'#b2d9cd80',1);g.restore();
  path(g,[[307,221],[407,221],[428,200]],C.orange,1.2);circle(g,307,221,2.5,C.orange);
  label(g,'GRAD-CAM',436,194,C.orange,13);
  label(g,'REVIEW REGION',436,211,C.faded,10);
  label(g,'ILLUSTRATIVE',83,371,C.faded,11);label(g,'NOT A CLINICAL SCAN',550,371,C.faded,11,'right');
};

// Criteria flow through a screening gate into an illustrative cohort.
const trialmax:ProjectArt=(g,t)=>{
  bg(g,'#171a20');
  const ys=[118,166,214,262];const names=['AGE','DIAGNOSIS','THERAPY','LABS'];
  ys.forEach((y,i)=>{label(g,names[i],62,y,C.faded,13);path(g,[[155,y],[220,y],[265,190]],'#515d6b',1.1);circle(g,155,y,3.5,C.blue);});
  box(g,253,151,54,78,'#243343','#91afd9',3);
  for(let i=0;i<3;i++)path(g,[[270,167+i*18],[290,167+i*18]],'#9eb9f2',1.5);
  path(g,[[308,190],[353,190]],'#8c9da7',1.5);const p=(t%3)/3;circle(g,308+45*p,190,3,C.blue);
  for(let i=0;i<32;i++){
    const x=380+(i%8)*20,y=149+Math.floor(i/8)*27;
    const match=(i%5!==0&&i%7!==0),wave=(Math.floor(t*3)+i)%32===0;
    if(match)circle(g,x,y,wave?6:4.2,C.mint);else {circle(g,x,y,3.6,'#3c4149');g.strokeStyle='#b08872';g.beginPath();g.arc(x,y,5,0,TAU);g.stroke();}
  }
  label(g,'CRITERIA',60,80,C.white,14);label(g,'SIMULATED COHORT',380,80,C.white,14);
  rule(g,331);circle(g,66,355,4,C.mint);label(g,'MATCH',78,355,C.faded);circle(g,184,355,4,'#b08872');label(g,'EXCLUDED / REVIEW',196,355,C.faded);label(g,'SCHEMATIC',544,355,C.faded,10,'right');
};

// A carefully spaced Gaussian-process diagram, no fictitious performance data.
const simopt:ProjectArt=(g,t)=>{
  bg(g,'#151a23');
  const xs=Array.from({length:101},(_,i)=>75+i*4.55);
  const mean=(x:number)=>208+Math.sin((x-70)*.013)*55+Math.cos((x-70)*.023)*17;
  const points=[102,177,250,360,472];
  const sd=(x:number)=>20+Math.min(35,Math.min(...points.map(p=>Math.abs(p-x)))*.5);
  for(let j=0;j<5;j++)path(g,[[75,85+j*50],[530,85+j*50]],'#2c333d',1);
  path(g,[[75,75],[75,306],[530,306]],'#7d8998',1.2);
  g.beginPath();xs.forEach((x,i)=>i?g.lineTo(x,mean(x)-sd(x)):g.moveTo(x,mean(x)-sd(x)));[...xs].reverse().forEach(x=>g.lineTo(x,mean(x)+sd(x)));g.closePath();g.fillStyle='#839de335';g.fill();
  path(g,xs.map(x=>[x,mean(x)-sd(x)]),'#7489bf',1);path(g,xs.map(x=>[x,mean(x)+sd(x)]),'#7489bf',1);path(g,xs.map(x=>[x,mean(x)]),C.blue,2.4);
  points.forEach((x,i)=>circle(g,x,mean(x)+(i%2?10:-9),4.8,C.white));
  const x=287+33*Math.sin(t*.65);g.setLineDash([4,6]);path(g,[[x,80],[x,306]],C.orange,1.1);g.setLineDash([]);circle(g,x,mean(x),6,C.orange);
  label(g,'GAUSSIAN PROCESS',76,51,C.white,14);label(g,'NEXT SAMPLE',x,320,C.orange,11,'center');label(g,'ILLUSTRATIVE SURROGATE',530,367,C.faded,11,'right');
};

// Architectural isometric form with a small energy/return trajectory.
const eco:ProjectArt=(g,t)=>{
  bg(g,'#17201c');
  const a:Pt=[78,164],b:Pt=[239,105],c:Pt=[349,169],d:Pt=[187,228],h=91;
  poly(g,[a,d,[d[0],d[1]+h],[a[0],a[1]+h]],'#42534c','#89958a');
  poly(g,[d,c,[c[0],c[1]+h],[d[0],d[1]+h]],'#2c3d36','#89958a');poly(g,[a,b,c,d],'#798b7f','#b7bdac');
  for(let row=0;row<2;row++)for(let col=0;col<4;col++){
    const x=100+col*32,y=185+col*12+row*28;poly(g,[[x,y],[x+19,y+7],[x+19,y+20],[x,y+13]],'#b9c9b5');
    const xx=207+col*31,yy=234-col*11+row*27;poly(g,[[xx,yy],[xx+20,yy-7],[xx+20,yy+6],[xx,yy+13]],'#718e8b');
  }
  // Rooftop photovoltaic array, aligned to the roof's perspective.
  for(let i=0;i<3;i++)for(let j=0;j<2;j++){
    const x=124+i*43+j*32,y=164-i*15+j*20;
    poly(g,[[x,y],[x+40,y-14],[x+67,y+2],[x+27,y+16]],'#243f46','#a5c5ba');
    path(g,[[x+13,y-4],[x+40,y+12]],'#6b9b9d',.8);
  }
  const cx=426,cy=111;circle(g,cx,cy,18,'#d9b47d');for(let i=0;i<8;i++){const a=i*TAU/8+t*.12;path(g,[[cx+24*Math.cos(a),cy+24*Math.sin(a)],[cx+29*Math.cos(a),cy+29*Math.sin(a)]],'#bda980',1.1);}
  path(g,[[390,304],[390,203],[543,203]],'#6a8577',1);const p:Pt[]=[[394,288],[422,275],[451,264],[478,238],[510,228],[541,211]];path(g,p,C.mint,2.4);path(g,[[394,279],[435,271],[475,268],[541,253]],'#81928a',1.3);const j=Math.floor(t*1.5)%p.length;circle(g,p[j][0],p[j][1],4.5,C.orange);
  label(g,'SOLAR UPGRADE',78,67,C.white,14);label(g,'RETURN OVER TIME',389,184,C.white,11);rule(g,339);label(g,'COST  /  ROI  /  CARBON',78,361,C.faded,12);
};
// Grocery shelf and a focused AR product anchor, inspired by Brocery's in-store workflow.
const brocery:ProjectArt=(g,t)=>{
  bg(g,'#18201e');
  const shelf='#77877e';
  // Quiet shelf drawing with individually shaped, unbranded packaging.
  box(g,61,91,478,229,'#202b27','#35473e',3);
  path(g,[[74,299],[526,299]],shelf,3);
  path(g,[[76,307],[524,307]],'#394b42',2);
  box(g,91,175,63,116,'#6b7f72','#9da899',3);
  box(g,98,187,49,36,'#3a5045',undefined,2);
  label(g,'CEREAL',122,205,'#c9d2c2',11,'center');
  for(let j=0;j<3;j++)path(g,[[103,247+j*10],[141,247+j*10]],'#9eaf98',1.5);
  // Jar and lid.
  box(g,170,215,52,76,'#826d52','#af9f82',8);
  box(g,175,206,42,12,'#98a396',undefined,2);
  box(g,176,239,40,30,'#c9bb9b',undefined,2);
  label(g,'JAR',196,254,'#4e4938',10,'center');
  // The requested carton is deliberately the most legible shape.
  poly(g,[[252,151],[270,129],[316,129],[335,151],[335,291],[252,291]],'#c3d3b9','#dfe7d4');
  poly(g,[[252,151],[270,129],[316,129],[335,151]],'#9eaf96','#d5dfcb');
  poly(g,[[335,151],[350,140],[350,280],[335,291]],'#748d79','#a5bba8');
  path(g,[[270,129],[285,119],[330,119],[350,140],[335,151]],'#a2b3a0',1.2);
  box(g,303,117,22,11,'#e6e3cc','#bacbb4',2);
  label(g,'OAT',293,187,'#263f33',20,'center');
  label(g,'MILK',293,210,'#263f33',20,'center');
  label(g,'UNSWEETENED',293,246,'#3a5044',9,'center');
  // Bottle and tin.
  poly(g,[[390,181],[390,165],[410,165],[410,181],[421,197],[421,291],[379,291],[379,197]],'#708e86','#9ab1a4');
  box(g,390,156,20,12,'#acb9a8');
  box(g,383,224,34,36,'#ccd0b2',undefined,2);
  label(g,'OIL',400,242,'#4b6253',11,'center');
  box(g,448,225,53,66,'#697b82','#a1aca8',4);
  box(g,452,230,45,7,'#9ea7a1',undefined,2);
  box(g,454,246,41,26,'#b0bfb6',undefined,2);
  label(g,'TIN',475,259,'#42504c',10,'center');
  // Animated scan corners and a shelf-position anchor, not an actual screenshot.
  const bright=0.68+0.28*Math.sin(t*1.4);
  g.save();g.globalAlpha=bright;
  const x=239,y=106,r=365,b=296,l=18;
  for(const ps of [
    [[x,y+l],[x,y],[x+l,y]],[[r-l,y],[r,y],[r,y+l]],
    [[x,b-l],[x,b],[x+l,b]],[[r-l,b],[r,b],[r,b-l]]
  ] as Pt[][])path(g,ps,C.mint,2.4);
  g.restore();
  const scan=155+(Math.sin(t*.8)+1)*64;
  path(g,[[244,scan],[360,scan]],'#89c8b580',1.1);
  path(g,[[350,152],[387,111],[469,111]],C.mint,1.2);
  circle(g,350,152,3,C.mint);tick(g,477,111,C.mint);
  label(g,'MATCH',491,111,C.mint,13,'left');
  label(g,'GROUP REQUEST',62,59,C.white,14);
  label(g,'OAT MILK',538,59,C.faded,13,'right');
  rule(g,340);label(g,'AR SHELF GUIDANCE',62,365,C.mint,12);
  label(g,'ILLUSTRATIVE',538,365,C.faded,11,'right');
};
export const projectArt = { virality, brocery, medecho, trialmax, simopt, eco };
