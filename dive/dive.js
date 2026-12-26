"use strict";
// Local coordinates follow the centre of the bird. The water surface is y=0.
// The illustrator's front view stays attached to a rigid body throughout the arc.
const strokes=[
 // wing spread at takeoff, sweep at entry, bank, underwater travel, jump height
 [-.35,1.17, .02,136,130], // みっちー
 [ .07,1.20,-.08, 92, 95], // アデリー
 [-.67,1.38, .07,114, 83], // ジェンツー
 [-.31, .93, .17, 88,114], // マカロニ
 [-.15,1.15, .01,100,108], // コウテイ
 [-.61, .85,-.09, 87,101], // 青紫
 [ .13,1.04, .13, 93, 96], // ピンク
 [-.78,1.27,-.18,132,152] // ゲスト
];
const entryTime=.94,emergeTime=1.78,finishTime=3.15;
const smooth=k=>clamp(k)**2*(3-2*clamp(k));
function divePose(id,item,elapsed,size,distance,drop=85){
 const [open,tuck,bank,travel,apex]=strokes[id+1];
 const f=clamp(elapsed),q=clamp(elapsed,0,1.14),rise=clamp((elapsed-emergeTime)/.46);
 const swim=clamp((elapsed-1)/1.14);
 const variant=(item??-1)*.57;
 const extra=id>3?sin(variant)*.16:0;
 const pitch=.14+2.64*smooth(.05+.91*f)+(bank+extra)*sin(f*PI);
 const slide=distance*(1-(1-f)**1.45);
 const dx=slide+travel*(swim*(2-swim));
 // Smooth polynomial arc with forward speed falling as the swimmer tips in.
 const y=-(drop+size*.5)*(1-q*q)-4*q*(1-q)*(apex+extra*45);
 const fin=side=>mix(open+side*(bank+extra),tuck,smooth((f-.21)/.65))
   +(id>3?.19*sin(variant+f*10):0)*sin(f*PI);
 return {id,item,elapsed,size,dx,y,rise,swim,travel,pitch,fin}
}
function froth(x,y,size,age){
 const k=clamp(age/.6);
 if(!k||k===1)return;
 at(x,y,size/80);
 c.globalAlpha=clamp((1-k)*1.8);
 oval(0,0,6+58*k,3+12*k,null,0,'#efffff',4*(1-k)+1);
 for(let i=0;i<15;i++){
  const sign=i%2?-1:1,u=sign*(4+k*(15+rand(i+5)*53));
  const v=-4*k*(1-k)*(16+rand(i)*42);
  oval(u,v,2+rand(i+3)*2,3+6*(1-k),i%3?'white':'#b0f8ff',u*.014)
 }
 end()
}
function drawSwimmer(pose,x,waterY){
 const {id,item,elapsed,size,dx,y,rise,swim,travel,pitch}=pose;
 const under=elapsed>=1.13&&elapsed<emergeTime;
 const age=elapsed-entryTime;
 at(x,waterY);
 if(elapsed>.5){
  c.save();c.globalAlpha=clamp((elapsed-.5)*2.7)*(1-rise);
  oval(0,0,size*.45,size*.105,'#02599642');
  c.restore()
 }
 if(age>0&&rise<1){
  for(let i=0;i<12;i++){
   const delay=i*.038,k=(elapsed-1-delay);
   if(k<=0||k>.84)continue;
   const past=clamp(k/1.14);
   const bx=travel*(past*(2-past)-swim*(2-swim))+sin(i*5+elapsed*6)*4;
   const by=sin(PI*clamp(k/.88))*9+cos(3*i)*6;
   const r=1.4+rand(i+4)*2.6;
   oval(bx,by,r,r,'#a0f5ff88',0,'#e8ffff',1)
  }
 }
 if(!under){
  c.save();
  c.beginPath();c.rect(-size*1.4,-size*10,size*2.8,size*10+.5);c.clip();
  if(elapsed<emergeTime){
   bird(id,0,y,size,0,0,pitch,true,elapsed>.83?'blink':'',item,0,pose)
  }else{
   const lift=smooth(rise);
   const bob=sin((elapsed-emergeTime)*6)*size*.032;
   const cy=size*(.64-.78*lift)-sin(PI*rise)*size*.13+bob;
   bird(id,0,cy,size,0,0,.06*sin(elapsed*5),false,'happy',item,1,{fin:()=>.24+.18*cos(elapsed*8)})
  }
  c.restore()
 }
 if(rise>0){
  const k=smooth(rise*2);
  oval(0,1,size*.58*k,size*.102*k,null,0,'#d5fcff',2.2);
  oval(0,3,size*.48*k,3,'#92ecf7');
  oval(-size*.2,1,size*.22*k,1.6,'white');
 }
 froth(-travel*swim*(2-swim),0,size,age);
 end()
}
