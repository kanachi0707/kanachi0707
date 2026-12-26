"use strict";
// Orthographic lighting on a surface of revolution. The original drawing supplies
// all colours and the exact silhouette, including the asymmetric white marking.
const lights=[], portraits=new Map();
const profiles=[
 [0,15,20,22.6,24.4,25.7,26.7,27.7,29.1,31,33,35,35.9,36.1,35.6,33.5,29.7,23,0],
 [0,14.5,21,25.9,29,31.5,33,34,35,36,38,40,39,36,32,25,15,0],
 [0,16,22,27,30,32,34,35,35,36,37,37,36,33,28,20,0]
];
function lightMap(type){
 if(lights[type])return lights[type];
 const buf=document.createElement('canvas'),n=type===0?600:type===1?400:240;
 buf.width=buf.height=n;
 const ctx=buf.getContext('2d'),map=ctx.createImageData(n,n),v=map.data;
 const radii=profiles[type],top=[-46.6,-43.4,-41][type],bottom=[45.7,45.7,44][type];
 // Interpolate squared radius, avoiding a pointed pole at either end.
 function r2(y){
  const u=clamp((y-top)/(bottom-top))*(radii.length-1),i=Math.floor(u),f=u-i;
  const sample=j=>radii[clamp(j,0,radii.length-1)]**2;
  const a=sample(i-1),b=sample(i),d=sample(i+1),e=sample(i+2);
  return b+.5*f*(d-a+f*(2*a-5*b+4*d-e+f*(3*b-3*d+e-a)))
 }
 for(let j=0;j<n;j++){
  const y=100*(j+.5)/n-50,rr=r2(y),r=Math.sqrt(rr);
  const ny=(r2(y-5)-r2(y+5))/20;
  for(let i=0;i<n;i++){
   const x=100*(i+.5)/n-50,z=Math.sqrt(max(0,rr-x*x)),idx=4*(j*n+i);
   const inv=1/(Math.sqrt(rr+ny*ny)||1);
   const diffuse=(-.56*x-.63*ny+.54*z)*inv;
   const spec=max(0,(-.4*x-.43*ny+.81*z)*inv)**18;
   const key=clamp((diffuse-.51)*.36+spec*.10);
   const shade=clamp((.55-diffuse)*.38)*.84;
   const bounce=clamp((.39-z*inv)*2)*.28;
   const alpha=key+shade+bounce;
   if(!alpha)continue;
   v[idx]=(255*key+47*shade+145*bounce)/alpha;
   v[idx+1]=(244*key+43*shade+217*bounce)/alpha;
   v[idx+2]=(238*key+102*shade+255*bounce)/alpha;
   const eye=Math.hypot(abs(x)-(type?11.5:10.5),y+(type?22.4:29.4));
   const mask=type===2?1:clamp((eye-(type?4:2.3))/.45);
   v[idx+3]=255*alpha*clamp((r-abs(x))*.38)*mask
  }
 }
 ctx.putImageData(map,0,0);lights[type]=buf;return buf
}
function portrait(id,item,armsFree,walking){
 const key=[id,item,armsFree,walking].join('/');
 if(portraits.has(key))return portraits.get(key);
 const adult=id<0,old=c,b=document.createElement('canvas');
 const scale=adult?6:3.5;b.width=b.height=124*scale;
 c=b.getContext('2d');c.scale(scale,scale);c.translate(62,62);
 c.imageSmoothingQuality='high';
 const k=adult?100/2248:100/1848;
 c.save();
 if(armsFree){
  // Follow the ink down both sides of the torso. Only the outstretched
  // flippers are outside this mask. The two little ones have opposite tufts.
  if(id===5)c.scale(-1,1);
  const cut=adult?'M-60 -60H60V-20H26Q27.5 -8 31 0L60 1V60H-60V12H-35Q-30 -2 -28 -8L-60 -9Z':
    'M-60 -60H60V-18H31L34 1H60V60H-60V11H-37L-35 8L-34 -6H-60Z';
  c.clip(new Path2D(cut));
  if(id===5)c.scale(-1,1)
 }
 // Separate the feet along the ink of the belly only while walking.
 const belly=adult?'M13 43.4Q26 40.4 31 32':'M12 42.7Q25 38.8 32 29';
 if(walking){
  for(const side of [-1,1]){
   c.scale(side,1);
   c.clip(new Path2D(belly+'H62V-62H-62V62H'+(adult?13:12)+'Z'));
   c.scale(side,1)
  }
 }
 c.drawImage(originals[adult?0:id-3],-1500*k,-(adult?1453:1560)*k,3000*k,3000*k);
 c.restore();
 if(walking){
  for(const side of [-1,1]){
   at(0,0,side,0,1);shape(belly,null,'#302738',adult?1.75:3);end()
  }
 }
 if(armsFree){
  c.save();
  if(id===5)c.scale(-1,1);
  const contour=adult?'M25.6 -18Q27 -8 30.7 1M-27.9 -6Q-31 2 -34.1 12':
   'M30.3 -14Q32.6 -6 34.2 1M-32.7 -6L-34.6 8L-38 11';
  shape(contour,null,'#302738',adult?1.75:2.8);c.restore()
 }
 c.globalCompositeOperation='source-atop';
 c.drawImage(lightMap(adult?0:1),-50,-50,100,100);
 // Short contact shadows below the bill, straps and feet.
 const by=adult?-22:-17;
 const g=c.createRadialGradient(0,by,0,0,by,adult?5:3);
 g.addColorStop(0,'#36204b2b');g.addColorStop(1,'#36204b00');
 oval(0,by,6,6,g);
 if(!adult){
  for(const side of [-1,1]){
   at(side*19,18,side,0,1);
   shape('M-4 0L-1 -1L9 -23L8 -16L5 1Q1 9 -5 4Z','#57365324');
   oval(-1,-1,1.3,1,'#fff8');end()
  }
 }
 c.globalCompositeOperation='source-over';
 if(!adult&&item!=null){
  c.save();c.shadowColor='#22144b45';c.shadowBlur=scale*1.2;c.shadowOffsetY=scale;
  accessory(item);c.restore()
 }
 portraits.set(key,b);c=old;return b
}
function mitchieFin(id,side,angle,diving){
 const parent=id<0,fill=parent?'#bf94e5':id===4?'#a6a9f7':'#e992be';
 at(side*(parent?26:30),-5,side,side*angle,1);
 const fin=diving?(parent?'M-4 -5Q10 -6 24 -2Q27 -1 24 1Q13 8 -4 6Z':
   id===4?'M-4 -5Q12 -6 22 1Q9 8 -4 6Z':'M-4 -5Q10 -7 21 -3Q16 6 -4 6Z'):
   'M-4 -4 Q6 -5 17 -1 Q20 0 16 3 Q9 8 -3 6Z';
 shape(fin,
  gradient(-4,7,'#e7d9ff',fill,fill,'#614e86'),'#302738',parent?1.78:2.75);end()
}
function poseSparkle(id,age){
 at(0,0,id===5?-1:1,0,1);
 const flash=(x,y,r,delay)=>{
  const k=clamp((age-delay)/.5);
  if(!k||k===1)return;
  const size=r*Math.sin(PI*k**.65);
  at(x,y-6*k,size,(k-.35)*.65);
  shape('M0 -1Q.09 -.12 .8 0Q.09 .12 0 1Q-.09 .12 -.8 0Q-.09 -.12 0 -1Z','#ffcf37','#fff',.15);
  shine(0,0,.54);end()
 };
 flash(49,-23,13,0);flash(40,-32,5.5,.11);flash(59,-16,4,.16);
 end()
}
function drawMitchie(id,item,step,stride,dive,idle){
 const walking=stride>0&&!dive;
 const age=idle-poseDelay;
 const lift=walking?0:1-(1-clamp(age/.14))**3;
 const free=lift<1||!!dive;
 if(walking){
  const foot=id<0?'M-7 -10L0 -10Q1 -3 8 1L5.5 1.5L6.2 5L2 4.6L1 8Q-3 7.5 -7 0Z':
   'M-7 -12L0 -12Q1 -3 9 1L5 2L5.5 6L1 5L-2 7.5Q-6 5 -7 1Z';
  for(const side of [-1,1]){
   at(side*20,footY(side,step*stride),side,0,1);
   shape(foot,'#ffce2a','#302738',id<0?1.95:3);end()
  }
 }
 if(free){
  for(const side of [-1,1]){
   const raised=id===5?side<0:side>0;
   const angle=dive?dive.fin(side):mix(.55+step*.24*stride,raised?-.78:.72,lift);
   mitchieFin(id,side,angle,dive&&dive.elapsed!==undefined)
  }
 }
 c.imageSmoothingQuality='high';
 c.drawImage(portrait(id,item,free,walking),-62,-62,124,124);
 if(!walking&&!dive&&age>.09&&age<poseDuration)poseSparkle(id,age-.09)
}
function contact(x,y,size){
 at(x,y,size,0,size*.23);
 const shadow=c.createRadialGradient(0,0,0,0,0,.58);
 shadow.addColorStop(0,'#28548078');shadow.addColorStop(.58,'#518bc445');shadow.addColorStop(1,'#498fbb00');
 oval(0,0,.58,.58,shadow);end()
}
