"use strict";
const $=s=>document.querySelector(s);
const canvas=$('#world');
let c=canvas.getContext('2d',{alpha:canvas.hasAttribute('data-transparent')}), W,H,dpr;
const PI=Math.PI, {sin,cos,abs,min,max,hypot}=Math;
const clamp=(x,a=0,b=1)=>max(a,min(b,x));
const mix=(a,b,k)=>a+(b-a)*k;
const rand=i=>{const v=sin(i*239.17+17.9)*87353.295;return v-Math.floor(v)};
function at(x,y,s=1,angle=0,sy=s){c.save();c.translate(x,y);if(angle)c.rotate(angle);c.scale(s,sy)}
function end(){c.restore()}
function paint(path,fill,line,w){
 if(fill){c.fillStyle=fill;c.fill(path)}
 if(line){c.lineWidth=w;c.strokeStyle=line;c.lineJoin=c.lineCap='round';c.stroke(path)}
}
function shape(d,...style){paint(new Path2D(d),...style)}
function oval(x,y,a,b,fill,angle=0,line,w){
 const path=new Path2D();path.ellipse(x,y,a,b,angle,0,2*PI);paint(path,fill,line,w)
}
function poly(v,...style){
 const path=new Path2D();path.moveTo(v[0],v[1]);
 for(let i=2;i<v.length;i+=2)path.lineTo(v[i],v[i+1]);
 path.closePath();paint(path,...style)
}
function gradient(a,b,...colors){
 const g=c.createLinearGradient(0,a,0,b);
 colors.forEach((v,i)=>g.addColorStop(i/(colors.length-1),v));return g
}
function rect(x,y,w,h,color){c.fillStyle=color;c.fillRect(x,y,w,h)}
function shine(x,y,r,color='#fff',rot=0){
 at(x,y,r,rot);shape("M0 -1 Q.07 -.1 .72 0 Q.07 .1 0 1 Q-.07 .1 -.72 0 Q-.07 -.1 0 -1",color);end()
}
function star(x,y,r,rot){
 at(x,y,r,rot);shape('M0 -.95 L.28 -.36 .94 -.3 .46 .16 .6 .82 0 .51 -.6 .82 -.46 .16 -.94 -.3 -.28 -.36Z','#ffd331','#fff',.26);end()
}
function heart(x,y,r){
 at(x,y,r);shape("M0 .92C-2 -.4 -.6 -1.46 0 -.56C.6 -1.46 2 -.4 0 .92Z","#ff5876","white",.18);end()
}
const kinds=[
 {name:'アデリー',pt:10,top:'#33496a',base:'#192c49',speed:178},
 {name:'ジェンツー',pt:20,top:'#355064',base:'#246783',speed:155},
 {name:'マカロニ',pt:30,top:'#3d4056',base:'#d88028',speed:143},
 {name:'コウテイ',pt:50,top:'#313951',base:'#ffc447',speed:129},
 {name:'こみっちー（青紫）',pt:40,base:'#8583ce',speed:139},
 {name:'こみっちー（ピンク）',pt:40,base:'#cf70a7',speed:139}
];
const ink='#202849';
const originals=[$('#mitchie'),$('#komitchie-a'),$('#komitchie-b')];
const ornaments=['ベレー帽','リボン','ゴーグル','マーガレット','ヘッドホン','麦わら帽子'];
function accessory(n){
 const line='#372f40',p=(path,fill,w=2)=>shape(path,fill,line,w);
 if(n===0){
  at(-10,-43,1,-.28);
  p('M-1 -6L-2 -15Q0 -17 2 -15L3 -7Z','#927349');
  p('M-19 2C-26 -2 -21 -11 -3 -12S26 -5 18 2L13 6H-14Z','#415777');
  p('M-15 2Q0 -1 15 2L14 7Q0 5 -14 7Z','#2e415e');
  oval(-11,-4,3.3,3.3,'#efc76d');end()
 }else if(n===1){
  at(15,-40,1,.3);
  for(const side of [-1,1]){
   at(0,0,side,0,1);
   p('M1 -3Q19 -19 19 -5Q23 17 4 5L0 2Z','#ac474a');
   shape('M4 0L12 -2',null,'#733841',1.6);end()
  }
  oval(0,0,5,6,'#e37d69',0,line,2);end()
 }else if(n===2){
  at(0,-41,.95);
  p('M-24 5L-18 -2H18L24 5L19 6H-19Z','#9f653c');
  for(const x of [-10,10]){
   oval(x,0,10,9,'#eab65d',0,line,2);
   oval(x,0,7,6,'#347889',0,line,1.5);
   at(x,0);shape('M-4 1L0 -3',null,'#e4fcff',1.8);end()
  }end()
 }else if(n===3){
  at(22,-43,.91,.17);
  p('M1 -2Q12 -15 21 -10Q17 3 1 2Z','#82aa83');
  for(let i=0;i<7;i++){
   const a=i*2*PI/7;
   oval(9*cos(a),9*sin(a),6.1,4.7,'#fffaf4',a,line,1.55)
  }
  oval(0,0,6,6,'#ffcb60',0,line,1.7);end()
 }else if(n===4){
  at(0,-15);
  const arch='M-30 2C-32 -43 32 -43 30 2';
  shape(arch,null,line,7);shape(arch,null,'#55928b',3.5);
  for(const side of [-1,1]){
   at(32*side,1,side,-.25*side,1);
   oval(0,0,7.5,12,'#326969',0,line,2.2);
   oval(3,0,5,8,'#8ec4aa',0,line,1.4);
   oval(3,0,2,2,'#fff4b6');end()
  }end()
 }else if(n===5){
  at(8,-39,1,.23);
  p('M-18 0L-16 -11Q-15 -18 0 -18Q15 -18 16 -11L18 0Z','#edc57a');
  p('M-17 -7Q0 -10 17 -7L18 0H-18Z','#ba6563',1.6);
  oval(0,0,28,5,'#ffda91',0,line,2);end()
 }
}
// One constant transform per illustration. Direction never mirrors the original markings.
const poseDelay=3,poseDuration=.75;
function bird(id,x,y,size,turn,step=0,tilt=0,flying=false,mood='',item=null,stride=0,dive=null,idle=Infinity){
 at(x,y,size/100,tilt);
 if(id===6)drawGuest(step,mood,dive);
 else if(id<0||id>=4)drawMitchie(id,item,step,stride,dive,idle);
 else penguin(id,step,flying,mood,dive);
 if(id!==6&&dive?.elapsed!==undefined)drawDiveBrows(id);
 end()
}
function drawDiveBrows(id){
 const dark=id>=0&&id<4;
 const x=id<0?10.6:dark?14:11.5;
 const y=id<0?-34.4:dark?(id===3?-23:id===0?-22:-20.6):-28.6;
 const brow='M-3.8 1.2Q0 .1 4 -1.4';
 for(const side of [-1,1]){
  at(side*x,y,side,0,1);
  if(dark)shape(brow,null,'#17223b',3.4);
  shape(brow,null,dark?'#fff6e5':'#302738',id<0?1.7:2);
  end()
 }
}
function footY(side,step){return 41+side*step*3}
function penguin(id,step,flying,mood,dive){
 const coat=gradient(-44,44,kinds[id].top,'#182339','#394960');
 const line='#17223b',beak=['#ad7369','#ff8137','#ed652c','#53526a'][id];
 const draw=(p,f,w=2.45)=>shape(p,f,line,w);
 const body=id===3?'M-31 2C-29 -25 -24 -46 0 -46C24 -46 29 -25 31 2C40 32 25 45 0 45C-25 45 -40 32 -31 2Z':
  'M-35 1C-34 -25 -22 -41 0 -41C22 -41 34 -25 35 1C43 27 31 44 0 44C-31 44 -43 27 -35 1Z';
 for(const side of [-1,1]){
  at(side*(dive?11:16),footY(side,step),side,(dive?.58:.1)*side,1);
  draw('M-9 -4Q-7 -8 4 -5L14 4Q15 6 10 6L6 6L4 9L0 7L-5 9Z',
   id===3?'#424c63':id===1?'#ff9738':'#e4aa99');end();
  const angle=dive?dive.fin(side):flying?-.86:.82+step*.3;
  at(side*(id===3?26:29),-1,side,side*angle,1);
  const fin=dive?['M-4 -6Q19 -9 35 0Q14 11 -4 6Z','M-4 -6Q19 -13 36 -4Q20 6 -4 6Z',
    'M-4 -6Q12 -9 34 4Q8 10 -4 6Z','M-4 -7Q22 -10 42 0Q19 11 -4 7Z'][id]:
    'M-4 -6Q14 -8 30 0Q18 11 -4 6Z';
  draw(fin,gradient(-8,7,'#52667c','#19253d','#101d32'));
  shape('M6 3Q13 4 23 1Q17 6 6 5Z','#d3e5f4');end()
 }
 draw(body,coat);
 c.save();c.clip(new Path2D(body));
 if(id===3){
  shape('M-35 -24Q-17 -25 -13 -9Q-8 0 0 0Q8 0 13 -9Q17 -25 35 -24V48H-35Z',
   gradient(-23,15,'#ffa32b','#ffdc77','#fffdf9'))
 }else{
  shape('M-29 49Q-33 -12 -14 -2Q0 6 14 -2Q33 -12 29 49Z','#fffefa')
 }
 if(id===1)shape('M-36 -15Q-25 -49 0 -48Q25 -49 36 -15Q22 -17 14 -26Q0 -37 -14 -26Q-22 -17 -36 -15Z','#fff');
 c.drawImage(lightMap(2),-50,-50,100,100);c.restore();
 shape(body,null,line,2.4);
 if(id===2){
  for(const side of [-1,1]){
   at(0,0,side,0,1);
   shape('M-1 -31Q14 -49 42 -41L27 -36L41 -32L27 -29L35 -22Q18 -27 5 -22Z',
    gradient(-46,-22,'#ff9320','#ffc52b','#ffe57c'),'#513339',1.8);
   shape('M3 -29Q19 -38 31 -38Q16 -34 3 -25Z','#ff9022');end()
  }
 }
 for(const side of [-1,1]){
  at(side*14,id===3?-15:-13);
  if(id===0)oval(0,0,7,7,'#fff');
  if(mood==='happy'||mood==='blink'){
   shape(mood==='happy'?'M-4 1Q0 -5 4 1':'M-4 0H4',null,id===0?line:'#fff',2.4)
  }else{
   oval(0,0,4.3,4.8,'#090f1b',0,id===0?line:'#607085',.9);
   oval(-1.1,-1.4,1.6,1.6,'white')
  }end()
 }
 at(0,id===3?-9:-8,id===1||id===2?1.23:1);
 draw('M-8 -1Q0 -8 8 -1Q1 9 -8 -1Z',gradient(-5,5,id===0?'#484052':beak,beak,id===3?'#ff9940':'#c05e3d'),1.55);
 shape('M-5 0Q0 2 5 0',null,id===3?'#ffab47':'#863c2b',1.1);end()
}
function birdIcon(el,id){
 const old=c;c=el.getContext('2d');
 c.save();
 if(id<0){
  // Give the thin original ink enough contrast at HUD size.
  c.shadowColor='#302738';c.shadowBlur=2
 }
 bird(id,50,54,id<0?88:id===6?59:80,0);
 c.restore();c=old
}
function heading(x,y,s){
 at(x,y,s);
 c.textAlign='center';c.textBaseline='middle';c.lineJoin='round';
 const words=[];
 function row(chars,positions,colors){
  [...chars].forEach((ch,i)=>words.push({ch,p:positions[i],colors:colors(i)}))
 }
 row('みっちーの',[[-132,-55,-.17,64],[-68,-60,-.12,58],[-5,-66,.01,65],[60,-64,-.13,62],[122,-55,.15,56]],()=>['#fffcff','#fff5fa','#ffefff']);
 row('あつめてダイブ',[[-373,64,-.14,131],[-249,54,-.1,126],[-127,43,-.065,131],[-4,44,0,121],[119,40,.05,132],[244,50,.1,126],[363,58,.14,132]],i=>i<4?['#81faff','#27d4fa','#1291eb']:['#fff777','#ffde34','#ff9925']);
 for(const [color,w,dy] of [['#207cb180',36,12],['white',36,5],['#173776',23,9],['#173776',21,0],['#ffffff',4,0],[null,0,0]]){
  for(const {ch,p:[px,py,rot,sz],colors} of words){
   const small=py<0;at(px,py+(small?.62:1)*dy,1,rot);
   c.font=sz+'px Pop,sans-serif';c.lineWidth=w*(small?.68:1);
   c.strokeStyle=small&&color==='#173776'?'#603d98':color;
   if(w)c.strokeText(ch,0,0);
   else{c.fillStyle=gradient(-sz*.42,sz*.46,...colors);c.fillText(ch,0,0)}
   end()
  }
 }
 star(-213,-59,25,-.32);star(206,-62,23,.24);
 for(let sign of [-1,1]){
  at(sign*254,-56,sign,.1*sign,1);
  shape('M0 6L29 -15M9 24L39 16',null,'#fff',12);
  shape('M0 6L29 -15M9 24L39 16',null,'#ffbe28',7);end()
 }
 end()
}
