"use strict";
(()=>{
const reduced=matchMedia('(prefers-reduced-motion: reduce)');
const two=n=>String(n).padStart(2,'0');
const map=$('.map'),zoom=$('#zoom'),profile=$('#portrait');
let level=0,chosen=0,pose=0,ready=false;
function paint(el,width,fn){
 const prev=c;
 c=el.getContext('2d');c.clearRect(0,0,el.width,el.height);
 c.save();c.scale(el.width/width,el.width/width);
 try{fn()}finally{c.restore();c=prev}
}
function thumb(parent,w,h,fn){
 const el=document.createElement('canvas');el.width=w*2;el.height=h*2;
 el.setAttribute('aria-hidden','true');parent.append(el);paint(el,w,fn)
}
function choose(group,n){
 [...group.children].forEach((b,i)=>b.setAttribute('aria-pressed',i===n))
}
function dots(x,y,s){
 at(x,y,s);
 for(let k=0;k<6;k++){
  c.rotate(PI/3);
  shape('M0 0V-18M-5 -13L0 -9L5 -13',null,'#fff9',2.6)
 }
 end()
}
function splash(x,y,s){
 at(x,y,s);
 for(const side of [-1,1]){
  at(0,0,side,0,1);
  shape('M-2 9C38 -18 55 -102 98 -93Q116 -88 89 -64L60 -34Q128 -69 141 -46Q144 -34 117 -30Q69 -21 56 1L32 9Z','#ffffffed');
  for(const [a,b,w,h] of [[124,-90,7,11],[153,-63,5,6],[78,-120,4,6],[153,-24,10,5]])oval(a,b,w,h,'white',.72);
  end()
 }
 for(let i=0;i<30;i++)oval(-154+rand(i)*308,6+rand(i+7)*25,6+rand(i+5)*29,2+rand(i+44)*12,'white');
 end()
}
function cliff(){
 shape('M337 370L839 285L818 454L757 482L669 496L623 518L594 506L485 529L373 473L338 455Z',gradient(356,529,'#affcff','#4ebafa','#3271d9'));
 for(let i=0;i<14;i++){
  const x=371+i*27,y=465+sin(i)*14;
  poly([x-17,377,x+31,365,x+5,y+rand(i)*24,x-10,y-25],'#e1ffff73')
 }
 shape('M357 351Q342 315 488 273Q694 215 794 244L848 317L791 408L697 421Q650 447 598 441L523 461L451 443Q392 430 344 399Q321 377 357 351Z','#91ecfe');
 shape('M357 351Q342 315 488 273Q694 215 794 244L848 317L791 395L697 408Q650 432 598 428L523 448L451 430Q392 418 344 387Q321 369 357 351Z',gradient(258,429,'#e2faff','#fff','#ceefff'),'white',8);
 for(let i=0;i<23;i++)oval(434+rand(i)*289,365+rand(i+9)*47,rand(i+42)*13+4,2.2,'#99dafa78');
 crystal(735,289,1.48)
}
function coverGroup(){
 oval(585,480,247,25,'#064ea934');cliff();
 for(const [id,x,y,size,angle] of [[3,646,263,151,-.08],[2,525,290,112,.04],[1,611,396,122,.1],[0,486,422,121,-.06]]){
  contact(x,y,size);bird(id,x,y-size*.51,size,0,.5,angle,id===1,id===1?'happy':'')
 }
 splashLines(372,365,1.02);splashLines(434,302,.69);
 for(const [id,x,y,size,angle] of [[5,397,201,141,.13],[4,342,348,152,-.16]]){
  bird(id,x,y,size,0,0,angle,true,'',null,0,{fin:()=>-.41})
 }
 splash(166,469,.89);
 bird(-1,165,195,310,0,0,-.245,true,'',null,0,{fin:()=>-.35});
 for(const [x,y,r] of [[30,102,19],[283,81,22],[317,116,10],[495,171,15],[258,227,13],[520,474,21],[284,414,14],[650,83,20],[46,312,13]])shine(x,y,r);
 star(305,174,19,.26);star(57,366,13,-.2)
}
function panorama(){
 const mobile=innerWidth<=760;
 const box=canvas.getBoundingClientRect();
 W=box.width;H=box.height;
 const ratio=min(2,devicePixelRatio);
 canvas.width=W*ratio;canvas.height=H*ratio;
 const u=min(W/(mobile?792:1490),H/(mobile?1330:560));
 const baseX=mobile?W*.5-u*365:W*.74-345*u;
 const baseY=mobile?H*.552-u*262:H*.48-269*u;
 const horizon=mobile?H*.62:H*.645;
 paint(canvas,W,()=>{
  rect(0,0,W,horizon+1,gradient(0,horizon,'#26aaf8','#63d7ff','#b9f2ff','#e8faff'));
  const glow=c.createRadialGradient(W*.28,horizon*.76,1,W*.28,horizon*.76,horizon*.84);
  glow.addColorStop(0,'#ffffffaa');glow.addColorStop(1,'#ffffff00');
  rect(0,0,W,horizon,glow);
  cloud(-35*u,horizon*.53,u*.98);
  cloud(W*.47,horizon*.26,u*.43);cloud(W*.91,horizon*.4,u*1.16);
  cloud(W*.14,horizon*.23,u*.3);cloud(W*.67,horizon*.54,u*.68);
  for(let j=0;j<=15;j++)mountain(W*j/15,horizon,(.22+.19*rand(j))*u,'#f6ffff','#b1e2fc');
  mountain(.01*W,horizon,.99*u,'#fff','#8accfa');
  mountain(.115*W,horizon,.49*u,'#fff','#a7dcf9');
  mountain(.448*W,horizon,.56*u,'#fff','#96d9fa');
  mountain(.52*W,horizon,.94*u,'#fff','#77bef6');
  mountain(W*.976,horizon,1.47*u,'white','#74b7f6');
  water(horizon,H-horizon,W);
  berg(W*.068,horizon+55*u,1.1*u);berg(W*.423,horizon+25*u,.6*u);
  floe(W*.147,horizon+138*u,.72*u);floe(W*.37,horizon+104*u,.46*u);
  floe(W*.03,horizon+186*u,1.05*u);floe(W*.54,H-39*u,.56*u);
  for(let i=0;i<62;i++){
   const x=rand(i+28)*W,y=rand(4*i+1)*H;
   if(i%6===0)shine(x,y,(6+rand(i)*13)*u);
   else oval(x,y,(2+rand(i)*3)*u,(2+rand(i)*3)*u,'#ffffffbc')
  }
  dots(.05*W,.16*H,u);dots(.93*W,.14*H,u*1.08);dots(.425*W,.1*H,u*.65);
  at(baseX,baseY,u);coverGroup();end()
 })
}
function instructions(){
 for(const [i,id] of ['join','call','jump'].entries())paint($('#'+id),390,()=>{
  const prev=W;W=390;sky(120,.46);water(120,110,390);W=prev;
  if(i===2){
   berg(340,132,.34);
   shape('M-4 115L151 132L139 230H-4Z',gradient(125,230,'#dcf9ff','#419dea'));
   shape('M-4 100Q82 98 150 120L135 174L-3 197Z','#effaff','#fff',5);
   at(60,132,.82);shape('M0 0V-111',null,'#113769',6);
   shape('M0 -107Q24 -118 48 -106T91 -104L70 -83L90 -61Q75 -52 45 -64T0 -63Z','#ff4e58','#9d3548',2.5);
   star(27,-88,16,0);oval(0,-112,6,6,'#ffbd27');end();
   contact(90,164,83);bird(1,90,123,81,0,.4,.05,false,'happy');
   bird(4,165,80,83,0,0,.21,true,'',null,0,{fin:()=>-.38});
   coverMitchie(263,92,134);splash(269,203,.53);shine(350,176,13);return
  }
  shape('M-5 100Q130 85 403 114V240H-5Z',gradient(100,230,'#fbffff','#d3f1ff'),'#fff',5);
  crystal(12,145,.61);crystal(370,147,.5);
  for(let k=0;k<32;k++)oval(rand(k)*390,121+rand(k+2)*103,4+rand(k+14)*8,1.8,'#8ac5ee45');
  if(!i){
   for(let j=0;j<7;j++)oval(17*j,175+9*sin(j*3+1),5,3,'#81badc');
   contact(128,181,126);bird(-1,128,115,132,0,.9,.09,false,'',null,1);
   contact(251,175,86);bird(0,251,123,91,0,0,-.12,true,'happy');heart(254,52,19);
   shine(192,85,12);shine(306,142,11)
  }else{
   for(let k=0;k<2;k++)oval(252,157,81+54*k,31+17*k,null,0,'#28b3bf',3);
   for(const [j,x,y,h] of [[0,56,139,73],[2,137,144,79],[5,95,194,80],[4,184,197,84],[-1,270,166,128]]){
    contact(x,y,h);bird(j,x,y-h*.52,h,0,sin(x),.1,false,j===2?'happy':'',null,1)
   }
   at(319,57,.88,-.32);shape('M-7 0V-25L20 -32V-8',null,'#0e85df',5);oval(-13,0,9,7,'#0e85df');oval(14,-7,9,7,'#0e85df');end()
  }
 })
}
function night(){
 paint($('#sky'),1920,()=>{
  rect(0,0,1920,540,gradient(0,540,'#101d54','#30438e','#836dd2'));
  for(let i=0;i<3;i++){
   at(0,40*i);
   shape('M0 10Q350 220 730 88T1460 87T1960 24V-200H-5Z',gradient(-40,126,'#22ffde00','#23ebd71c','#63ffda56'));end()
  }
  for(let i=0;i<160;i++)shine(rand(i)*1920,rand(i+17)*460,2+rand(i+20)*8,'#ffffffbf');
  for(let i=0;i<=14;i++)mountain(140*i,550,.32+.68*rand(i+44),'#aac6ff','#5f7dc4');
  for(let j=0;j<2;j++)mountain(j*1920,560,1.85,'#cee0ff','#748ad7')
 })
}
const guides=[
 ['まずは、すぐそばの1羽と','スタートの右にいるアデリーに近づこう。赤い旗まで歩いて、飛び込む場所を覚えよう。氷の上で滑りそうなら、集合を長押し。'],
 ['行きと帰りで道を変えよう','雪原が横に15％広がり、全6種が1羽ずつ増えたよ。上側を通って「旗で待機」。帰りは下側を歩いて、まだ会っていない子を探そう。'],
 ['湖に入る前から笛を吹こう','氷に乗ってから急に曲がると、後ろの子が離れがち。集合を長押ししたまま湖を横切ろう。雪の岸を回っても大丈夫。'],
 ['行き止まりにも寄り道しよう','探偵姿のふたりは、左上と中央下の行き止まりにいるよ。曲がり角では最後の子を待とう。最後の分かれ道は上下どちらも赤い旗につながるよ。'],
 ['風が強いときは、ぴたっ','吹雪が来ても、立ち止まれば押し戻されないよ。氷の壁の左側で風をよけて、やんだら次のすき間を目指そう。'],
 ['矢印の前でお迎えを待とう','水路のオレンジの矢印に合わせて待つと、流氷が岸に寄ってくるよ。向こう岸に向かって進めば、仲間も一緒に乗り込むよ。'],
 ['橋がまんなかでつながったら','矢印の前に立つと、両岸から氷が伸びてくるよ。つながったらまっすぐ進もう。橋の上で立ち止まっても氷は消えないよ。'],
 ['流氷の次は氷の橋','2つの水路を渡ったら、赤い旗で「旗で待機」を選ぼう。先に集めた子たちはそのまま待っていてくれるから、身軽に迎えに行けるよ。'],
 ['上は光の道、下は近道','上の灯りに沿うと吹雪や水路を避けられるよ。下には流氷と氷の橋。片方の道で旗まで行き、もう片方で迎えに戻ろう。'],
 ['100羽を少しずつ赤い旗へ','雪原を上・中央・下に分けて探そう。「旗で待機」を使えば何往復しても大丈夫。最後はみっちーだけで旗に戻っても、待っていた子と一緒に飛び込めるよ。']
];
function selectStage(n){
 level=(n+voyage.length)%voyage.length;
 const v=voyage[level],title='STAGE '+two(v.number);
 choose($('#route'),level);
 map.querySelectorAll('img').forEach((img,i)=>img.hidden=i!==level);
 $('#number').textContent=title+'　｜　広さ '+v.area.toFixed(2)+'倍（1面比）';$('#stage').textContent=v.name;
 $('#numbers').textContent=v.total+'羽　／　全員＋星3つで '+v.maxScore.toLocaleString('ja-JP')+' pt';
 $('#advice').textContent=guides[level][0];$('#strategy').textContent=guides[level][1];
 $('#map-title').textContent=title+'　'+v.name;
 map.setAttribute('aria-label',v.name+'の地図を拡大')
}
function wire(){
 voyage.forEach((v,i)=>{
  const b=document.createElement('button');b.textContent=two(v.number);
  b.setAttribute('aria-label','ステージ'+v.number+' '+v.name);
  b.onclick=()=>selectStage(i);$('#route').append(b)
 });
 $('#prev').onclick=()=>selectStage(level-1);$('#next').onclick=()=>selectStage(level+1);
 selectStage(0);
 map.onclick=()=>{
  const img=$('#zoom img');img.src=map.querySelector('img:not([hidden])').src;
  img.alt=voyage[level].name+'の仲間と地形。左からスタートして右の赤い旗へ。';
  zoom.showModal();img.parentElement.scrollTo(0,0)
 };
 $('#zoom button').onclick=()=>zoom.close();
 zoom.onclick=e=>{if(e.target===zoom)zoom.close()}
}
const cast=[
 [-1,'みっちー','頭にちょこんと飛び出た羽と、波のようにとがった白いおなかが目印。歩くときは両手を少し下げてぱたぱた。3秒ひと休みすると、片手を上げてきゅぴーん！',['#c294e4','#fff','#ffce2a','#302738']],
 [4,'こみっちー（青紫）','卵の殻から黄色い足をのぞかせて、みっちーの後ろをぺたぺた。頭の右に小さな羽があるよ。決めポーズでは向かって右の手を上げるんだ。',['#aaaaf5','#dffbff','#bf825d','#ffda39']],
 [5,'こみっちー（ピンク）','卵の殻をふたつの肩ひもで留めたピンクの子。頭の羽も、決めポーズで上げる手も、青紫の子とは左右が逆だよ。',['#ec93bb','#dffbff','#bf825d','#ffda39']],
 [0,'アデリーペンギン','目の周りにくっきり白い輪。小さなくちばしにも注目。仲間の中でいちばん足が速く、みっちーを追いかけるのが得意だよ。',['#293f60','#fffefa','#ad7369','#17223b']],
 [1,'ジェンツーペンギン','頭を横切る白い帯と、オレンジ色のくちばしと足が目印。ダイブでは翼をぐっと上げて、低い軌道で水面へ。',['#355064','#fffefa','#ff8137','#17223b']],
 [2,'マカロニペンギン','眉毛みたいに見えるのは、金色の飾り羽。群れの後ろからでもわかるように、大きな束になっているよ。飛び込みでは高くジャンプ！',['#3d4056','#fffefa','#ffc52b','#ed652c']],
 [3,'コウテイペンギン','背が高く、耳のあたりから胸にかけて黄橙色の模様があるよ。いちばんゆっくり歩くから、ときどき立ち止まって待ってあげよう。',['#313951','#fffefa','#ffc447','#424c63']]
];
let frame=0,started=0,inView=false;
function drawProfile(now){
 const id=cast[chosen][0],t=(now-started)/1000;
 paint(profile,470,()=>{
  if(pose===2){
   const phase=reduced.matches ? .34 : t%3.65;
   const dive=divePose(id,null,phase,94,182,31);
   rect(0,267,470,76,gradient(267,340,'#63efff','#169de6'));
   shape('M0 236H79L66 340H0Z',gradient(206,325,'white','#5298e6'));
   rect(0,236,79,10,'#fff');
   drawSwimmer(dive,53+dive.dx,267);return
  }
  const step=pose===1?(reduced.matches ? .9 : sin(t*10)):0;
  const size=id<0?265:239;
  at(232,166);
  contact(0,size*.5,size*.95);
  if(pose===3){
   const k=size/(id<0?2248:1848);
   c.drawImage(originals[id<0?0:id-3],-1500*k,-(id<0?1453:1560)*k,3000*k,3000*k)
  }else bird(id,0,-abs(step)*7,size,0,step,0,false,'',null,pose===1?1:0,null,pose===0?poseDelay+.32:0);
  end()
 });
 if(inView&&!reduced.matches&&(pose===1||pose===2))frame=requestAnimationFrame(drawProfile)
}
function redraw(){
 cancelAnimationFrame(frame);drawProfile(performance.now())
}
function setPose(n){
 pose=n;started=performance.now();choose($('#poses'),n);
 profile.setAttribute('aria-label',cast[chosen][1]+'の'+$('#poses').children[n].textContent);
 redraw()
}
function selectCast(i){
 chosen=i;choose($('#cast'),i);
 const [id,name,detail,colors]=cast[i],original=id===-1||id===4||id===5;
 $('#file-no').textContent='FILE '+two(i+1)+'　/　'+(id<0?'PLAYER':kinds[id].pt+' pt');
 $('#name').textContent=name;$('#bio').textContent=detail;
 $('#palette').replaceChildren();
 for(const col of colors){
  thumb($('#palette'),32,32,()=>rect(0,0,32,32,col));
  $('#palette').lastChild.title=col
 }
 $('#poses').lastElementChild.hidden=!original;
 setPose(!original&&pose===3?0:pose)
}
const firstNotes=['ベレー帽の金色のボタンは、殻の留め具とおそろい。','深い赤のリボンを、小さな羽の反対側に。','おでこにのせたゴーグルは、青緑色のレンズが目印。','白い花びらが目にかからないように、少し上に。','丸いイヤーパッドが、動く手に当たらない位置に。','広いつばの麦わら帽子に、赤茶色の帯をひと巻き。'];
const looks=ornaments.map((ornament,i)=>({stage:1,ornament,caption:firstNotes[i]})).concat(newChicks);
function pickPair(index){
 choose($('#pairs'),index);
 $('#notes').replaceChildren(...looks.slice(2*index,2*index+2).map(({ornament,caption},i)=>{
  const box=document.createElement('div'),name=document.createElement('h4'),detail=document.createElement('p');
  name.textContent=(i?'ピンク':'青紫')+'・'+ornament;
  detail.textContent=caption.replace(/^ステージ\d+・[^。]+。/,'');
  box.append(name,detail);return box
 }))
}
function library(){
 cast.forEach(([id,name],i)=>{
  const b=document.createElement('button');
  b.setAttribute('aria-label',name);b.title=name;
  thumb(b,100,100,()=>bird(id,50,52,79,0,0,0,false,'',null,0,null,0));
  b.onclick=()=>selectCast(i);$('#cast').append(b)
 });
 [...$('#poses').children].forEach((b,i)=>b.onclick=()=>setPose(i));
 selectCast(0);
 new IntersectionObserver(([entry])=>{inView=entry.isIntersecting;redraw()}).observe(profile);
 reduced.addEventListener('change',redraw);
 for(let i=0;i<looks.length/2;i++){
  const b=document.createElement('button');
  const a=looks[i*2],label='STAGE '+two(a.stage);
  b.setAttribute('aria-label',label+' '+a.ornament+'と'+looks[i*2+1].ornament);
  thumb(b,160,108,()=>{
   for(let j=0;j<2;j++)bird(4+j,43+j*74,68,70,0,0,0,false,'',2*i+j,0,null,0)
  });
  b.append(label);b.onclick=()=>pickPair(i);$('#pairs').append(b)
 }
 pickPair(0)
}
wire();night();
Promise.all([document.fonts.load('54px Pop','みっちーのあつめてダイブ'),...originals.map(img=>img.decode())]).then(()=>{
 paint($('#mini'),124,()=>coverMitchie(58,52,110));
 paint($('#logo'),950,()=>heading(475,119,1));
 panorama();instructions();library();ready=true;
 new ResizeObserver(()=>{if(ready)panorama()}).observe(canvas);
 document.body.dataset.ready='yes'
})
})();
