"use strict";
// Store the still layers at display resolution. Moving snow, birds and ripples stay live.
function layer(draw){
 const old=c,buf=document.createElement('canvas');
 buf.width=canvas.width;buf.height=canvas.height;c=buf.getContext('2d');
 c.scale(dpr,dpr);draw();c=old;return buf
}
function cloud(x,y,s){
 at(x,y,s);
 shape("M-180 0 Q-162 -10 -119 -13 Q-116 -37 -69 -30 C-53 -109 43 -105 61 -45 Q107 -54 127 -21 Q164 -21 191 0Z",gradient(-85,0,'#ffffff','#e5faff'));
 shape("M-69 -30Q-26 -85 12 -45Q57 -52 61 -25 Q19 -43 0 -21Q-27 -52 -69 -30Z","#fff");
 oval(38,7,95,3,'#ffffffa8');oval(-135,15,46,2.5,'#fff');end()
}
function mountain(x,y,s,light,shade){
 at(x,y,s);
 poly([-240,5,-160,-65,-132,-73,-66,-132,-49,-130,-12,-177,4,-183,60,-125,90,-112,136,-63,166,-57,235,5],light);
 poly([-12,-177,4,-183,60,-125,90,-112,136,-63,166,-57,235,5,68,5,31,-65,56,-43,21,-108,1,-120,-27,-85],shade);
 poly([-134,-72,-66,-132,-49,-130,-93,-90,-82,-89,-134,-29,-99,-76,-146,-55],shade);
 poly([4,-175,87,-78,70,-86,122,-29,62,-73],light);
 poly([-39,-125,-31,-133,-53,-91,-41,-96,-104,-20],shade);
 end()
}
function berg(x,y,s){
 at(x,y,s);
 oval(2,6,101,9,'#fff9');
 poly([-92,2,-83,-32,-52,-45,-42,-84,-8,-96,26,-86,34,-64,56,-57,75,-27,92,-18,97,1,12,8],gradient(-95,5,'#faffff','#88e6ff'));
 poly([-42,-84,-8,-96,26,-86,34,-64,56,-57,75,-27,92,-18,65,-22,45,-48,14,-54,4,-78,-27,-74,-51,-39,-67,-39], '#fff');
 poly([4,-78,14,-54,45,-48,65,-22,92,-18,97,1,12,8,22,-39,0,-15],gradient(-78,7,'#91e4ff','#418fdd'));
 poly([-25,-72,-35,-10,-42,-30],'#f5ffff');
 poly([45,-48,48,-22,40,-7,36,-16],'#a9e7ff');
 end()
}
function floe(x,y,s){
 at(x,y,s);
 oval(0,5,82,14,'#b7ffff8c');
 poly([-70,-5,-65,6,-32,13,36,13,69,5,70,-6],gradient(-6,12,'#88ebff','#479fe0'));
 poly([-70,-5,-23,-13,45,-11,70,-6,31,4,-39,3],'#f6ffff');
 end()
}
function water(y,h,w){
 rect(0,y,w,h,gradient(y,y+h,'#71eff9','#21cfeb','#139ae1','#1370ca'));
 for(let i=0;i<480;i++){
  let f=rand(i+2),s=(.3+f)*w/1300;
  oval(rand(i*8.1)*w,y+f*h,(4+rand(i+1)*37)*s,(.4+rand(i+7)*2)*s,['#fff8','#bdfbff77','#117dd035','#7dfff983'][i%4])
 }
}
function sky(horizon,unit){
 rect(0,0,W,horizon+1,gradient(0,horizon,'#248ef6','#55cfff','#9beaff','#fff7d6'));
 const glow=c.createRadialGradient(.76*W,.75*horizon,1,.76*W,.75*horizon,horizon*.96);
 glow.addColorStop(0,'#ffffd58a');glow.addColorStop(1,'#ffffef00');
 rect(0,0,W,horizon,glow);
 cloud(.04*W,horizon*.58,unit*.92);cloud(.92*W,horizon*.64,unit*1.08);
 cloud(.2*W,horizon*.37,unit*.23);cloud(.78*W,horizon*.25,unit*.21);
 for(let i=0;i<13;i++){
  const j=i%2===0;
  mountain(W*i/12,horizon,(.32+rand(i)*.36)*unit,j?'#e6fbff':'#fff','#b4dcfa')
 }
 mountain(.035*W,horizon,unit*1.07,'#f7ffff','#89c9f6');
 mountain(.90*W,horizon,unit*.88,'#fbffff','#8fcbfa');
 mountain(.992*W,horizon,unit*1.18,'#f8ffff','#73b6ee');
}
function snow(t,num=95){
 for(let i=0;i<num;i++){
  const f=rand(i+17);
  let x=(rand(i*5.4)*W+t*(6+10*f)+13*sin(i+t))%(W+20)-10;
  let y=(rand(i*12)*H+t*(12+f*15))%(H+20)-10;
  if(i%10===0)shine(x,y,5+4*sin(i+t*2),'#ffffffe0');
  else oval(x,y,.8+f*2.5,.8+f*2.5,'#ffffffa1')
 }
}
function crystal(x,y,s){
 at(x,y,s);
 oval(-14,1,60,13,'#6caae83d');
 for(let [xx,a,h] of [[-18,-.43,.62],[26,.42,.51],[7,.14,.88],[-2,-.12,1]]){
  at(xx,0,h,a);
  poly([-17,-2,-19,-60,-1,-92,20,-68,17,-3,5,3],gradient(-90,0,'#aefeff','#51caff','#428dec'),'#c2fbff',2);
  poly([-19,-60,-1,-92,1,-54,5,3,-17,-2],'#a3f8ff95');
  poly([-19,-60,-1,-92,20,-68,1,-54],'#dffeff');
  poly([-1,-92,20,-68,1,-54],'#fff');
  poly([1,-54,5,3,5,-52],'white');end()
 }
 oval(-33,3,23,10,'#f6ffff');oval(9,10,42,8,'#fbffff');end()
}
function coverLayout(){
 const tall=W/H<.97;
 const u=min(W/(tall?780:1330),H/(tall?995:850));
 return {u,tall,edge:W*.5+u*(tall?54:92),surface:H*(tall?.62:.646),horizon:H*(tall?.53:.52)}
}
function cover(){
 const {u,tall,edge,surface,horizon}=coverLayout(),m=max(u,W/1750);
 sky(horizon,m);water(horizon,H-horizon,W);
 berg(W*.15,horizon+26*u,1.18*u);berg(W*.825,horizon+38*u,.95*u);berg(W*.64,horizon+12*u,.43*u);
 berg(W*1.02,horizon+112*u,1.46*u);
 floe(W*.79,H*.72,.52*m);floe(W*.92,H*.84,1.1*m);floe(W*.67,H*.91,.45*m);
 floe(W*.72,H*.597,.34*m);
 at(edge,surface,u);
 const l=-edge/u-50,b=(H-surface)/u+100;
 // Striated vertical face of the ice shelf.
 const face=new Path2D('M'+l+' -44 L-46 -10 L20 23 L5 76 L-22 101 L-66 '+b+' H'+l+'Z');
 paint(face,gradient(0,340,'#5bdcfb','#3889e7','#315eb8'));
 c.save();c.clip(face);
 for(let i=0;i<42;i++){
  const x=30-i*43;
  poly([x,0,x-67,b,x-94,b,x-15,0],i%2?'#ffffff31':'#1751b23a');
  poly([x-5,0,x-20,0,x-31,80+rand(i)*168],'#94fbff68')
 }
 c.restore();
 const shelf='M'+l+' -35 Q-520 -66 -346 -45 Q-225 -28 -151 -31 Q-47 -41 5 -7 Q43 21 8 38 L-70 54 L-112 78 L-243 93 L-293 115 L-525 136 L'+l+' 198Z';
 at(0,19);shape(shelf,'#95f0ff');end();
 for(let i=0;i<30;i++){
  let x=-i*22,y=38+min(99,i*4.6),h=rand(i)*60;
  poly([x-14,y-4,x+4,y-8,x-10,y+h+13],gradient(y,y+h+13,'#b2fbff','#7ed8ff'));
 }
 shape(shelf,gradient(-51,114,'#daf6ff','#fff','#d4f2ff'));
 shape('M'+l+' 186L-525 122L-294 104L-239 78L-117 69L-71 45L5 31Q30 16 5 -7 Q43 21 8 38 L-70 54 L-112 78 L-243 93 L-293 115 L-525 136 L'+l+' 198Z','#fff');
 for(let i=0;i<50;i++)oval(-56-rand(i)*660,rand(i+100)*52,rand(i+40)*10+2,2.6,'#92cff24a');
 crystal(tall?-384:-662,-39,tall?.81:1.38);crystal(tall?-335:-570,-32,.52);
 end();
 for(let i=0;i<14;i++){
  const x=rand(i+12)*W,y=rand(i+34)*horizon;
  if(y<horizon*.67&&x>.19*W&&x<.81*W)continue;
  shine(x,y,(6+rand(i)*12)*m)
 }
}
function splashLines(x,y,s){
 at(x,y,s);
 for(let j=0;j<13;j++){
  let f=rand(j),a=-.82+rand(j+5)*1.25;
  oval(-f*89,-f*44+sin(j*4)*22,3+rand(j+7)*10,2+f*3,'#fff',a)
 }
 end()
}
function coverMitchie(x,y,size){
 bird(-1,x,y,size,0,0,.23,true,'',undefined,0,{fin:()=>-.35})
}
function coverActors(t){
 const {u,tall,edge,surface,horizon}=coverLayout();
 for(let i=0;i<26;i++){
  shine(W*(.54+.45*rand(i+4)),mix(horizon,H,rand(i+30)),max(.01,4+8*sin(i+t*2))*u)
 }
 at(edge,surface,u);
 // Back row, front row, then the two unadorned chicks at the lip.
 const line=tall?[
  [3,-329,-12,101],[2,-227,-6,98],[1,-364,85,99],[0,-263,78,100],
  [5,-161,53,120],[4,-46,22,135]
 ]:[
  [3,-551,-15,132],[2,-371,-9,129],[1,-637,88,146],[0,-458,76,146],
  [5,-277,55,169],[4,-100,25,183]
 ];
 splashLines(-22,-5,1);
 for(const [,x,y,h] of line)splashLines(x-h*.36,y-5,h/163);
 line.forEach(([id,x,y,h],i)=>{
  const p=t*5+i*4,air=id===4?15:0;
  contact(x,y,h);
  bird(id,x,y-h*.49-air-abs(sin(p))*5,h,.75,sin(p),.10+.045*cos(p),false,id===1?'happy':sin(p*.46)>.991?'blink':'',null,1)
 });
 const x=tall?138:129,y=-128+8*sin(2.4*t);
 coverMitchie(x,y,266);
 end();
 snow(t,62)
}
