const $=s=>document.querySelector(s), el=t=>document.createElement(t);
const tau=2*Math.PI, {sin,cos,abs,pow}=Math;
const names=['Saphir','Igna','Veil','Orbis','Halo','Neve','Rin','Niva','Mira','LyricVideo','Live','BGM'];
const displayNames=[...names.slice(0,9),'Shion','Flare','Laguna'];
const cats=['Profile','Lyrics','Journal','Web Apps','Music','Films','Album','EP','Music Video','Lyric Video','Live','BGM'];
const colors=['','ff6422','ffac95','edba76','7acaff','4978ca','b8b1ae','9bcbe8','3564cc','ceb5ff','ff9a50','54ddc5'];
const modal=$('dialog'),space=$('#space'),sky=$('#sky'),paths=$('#paths');
const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
let seed=77;
function rand(){seed=seed*16807%2147483647;return seed/2147483647}
const field=Float32Array.from({length:65536},()=>rand());
function noise(x,y){
 let u=Math.floor(x),v=Math.floor(y),a=x-u,b=y-v;
 a=a*a*(3-2*a);b=b*b*(3-2*b);
 const sample=(i,j)=>field[(i&255)+((j&255)<<8)];
 return (1-b)*((1-a)*sample(u,v)+a*sample(u+1,v))+b*((1-a)*sample(u,v+1)+a*sample(u+1,v+1));
}
function fb(x,y){
 let f=0;
 for(let k=1;k<96;k*=2)f+=(noise(x*k,y*k)-.5)/k;
 return f;
}
function sphere(i){
 const pic=new Image();
 pic.src=i?'worlds/'+i+'.jpg':'saphir.png';
 pic.alt='';pic.draggable=false;
 return pic;
}

// Layered star dust and a broad, turbulent belt of interstellar gas.
function deepSky(bg){
 const cloud=el('canvas'),w=cloud.width=Math.min(960,Math.round(W*.72)),h=cloud.height=Math.round(w*H/W);
 const paint=cloud.getContext('2d'),buf=paint.createImageData(w,h);
 for(let j=0;j<w*h;j++){
  const u=j%w/w,v=Math.floor(j/w)/h;
  const x=u*4+8,y=v*3+9;
  const warp=fb(x,y),grain=fb(x*3+warp,y*4-warp*.6);
  const streak=v-.76+.59*u+warp*.22+grain*.08;
  const band=Math.exp(-streak*streak*19);
  const drift=Math.max(0,.54+grain*.85+warp*.5+fb(x*13,y*16)*.33);
  const haze=band*drift*drift;
  const blue=Math.max(0,1-Math.hypot((u-.5)*1.45,(v-.47)*1.6));
  const amber=Math.max(0,.43-u)*2;
  const n=rand()*2;
  buf.data[j*4]=3+n+blue*6+haze*(18+amber*48);
  buf.data[j*4+1]=6+n+blue*21+haze*(34+amber*7);
  buf.data[j*4+2]=14+n+blue*49+haze*(59-amber*30);
  buf.data[j*4+3]=255;
 }
 paint.putImageData(buf,0,0);bg.drawImage(cloud,0,0,W,H);
 for(let i=0;i<W*H/58;i++){
  const x=rand()*W,y=rand()*H;
  const belt=Math.exp(-pow(y/H-.76+.59*x/W,2)*22);
  if(rand()>.37+belt)continue;
  const r=rand()**14*1.25+.25;
  bg.fillStyle=(rand()<.12?'rgba(255,218,172,':'rgba(209,231,255,')+(.12+rand()*.65)+')';
  if(r>1.18){bg.shadowColor='#9ecdff';bg.shadowBlur=8}
  bg.beginPath();bg.arc(x,y,r,0,tau);bg.fill();bg.shadowBlur=0;
  if(r>1.46){bg.fillRect(x-5,y,10,.5);bg.fillRect(x,y-5,.5,10)}
 }
}
let W,H,portrait,R,cx,cy,cam,ctx;
function size(){
 W=innerWidth;H=innerHeight;portrait=H>W*1.12;
 R=portrait?Math.min(H*.355,W*.79):Math.min(W*.401,H*.76);
 cx=W/2;cy=H*.475;
 const d=Math.min(devicePixelRatio,2);
 for(const c of [sky,paths]){c.width=W*d;c.height=H*d;c.style.width=W+'px';c.style.height=H+'px';c.getContext('2d').scale(d,d)}
 ctx=paths.getContext('2d');
 cam=new THREE.PerspectiveCamera(2*Math.atan(H/(6*R))*180/Math.PI,W/H,.1,10000);
 cam.position.z=3*R;cam.updateMatrixWorld();
 seed=172;deepSky(sky.getContext('2d'));
}
const data={};
const base=new URL('../index.html',location.href);
const url=s=>new URL(s,base).href;
const ready=fetch(base).then(r=>r.text()).then(html=>{
 const doc=new DOMParser().parseFromString(html,'text/html');
 const cards=selector=>Array.from(doc.querySelectorAll(selector),a=>({
  name:a.querySelector('h3').textContent.trim(),src:url(a.querySelector('img').getAttribute('src')),
  href:url(a.querySelector('a').getAttribute('href')),date:a.dataset.releaseDate||'',type:a.querySelector('.meta-line')?.textContent.toLowerCase(),
  latest:a.classList.contains('latest-note')
 })).sort((a,b)=>b.date.localeCompare(a.date));
 data.Journal=cards('#writing .essay-card');
 const latest=data.Journal.find(item=>item.latest);
 if(latest)latest.date=latest.type?.match(/\d{4}\.\d{2}\.\d{2}/)?.[0]||'';
 data.Films=cards('#channel .video-card');
 data['Web Apps']=Array.from(doc.querySelectorAll('#works .work-entry'),a=>({name:a.dataset.title,href:url(a.dataset.url),src:url(a.dataset.image)}));
 data.Album=cards('#panel-album article');data.EP=cards('#panel-ep article');
 const mv=cards('#panel-mv article');
 data['Music Video']=mv.filter(a=>!a.type.includes('lyric'));
 data['Lyric Video']=mv.filter(a=>a.type.includes('lyric'));
 data.Live=cards('#panel-live article');data.BGM=cards('#panel-bgm article');
 data.Music=['Album','EP','Music Video','Lyric Video','Live','BGM'].flatMap(k=>data[k]).sort((a,b)=>b.date.localeCompare(a.date));
 data.Lyrics=songs.map(s=>({name:s.title,album:s.album,href:'../lyrics/index.html#'+s.id})).sort((a,b)=>Number(b.name==='Orbit')-Number(a.name==='Orbit'));
});
const groups=['Music','Album','EP','Music Video','Lyric Video','Live','BGM'];
let mode=0,angle=0,pitch=0,velocity=0,paused=reduced,drag=null,objects=[],tracks=[];
function latestMarker(item){
 const marker=el('small');
 marker.className='latest';
 marker.textContent=('最新　'+item.date).trim();
 return marker;
}
function openList(key){
 clearPreview();
 const menu=key==='Orbit';
 modal.dataset.view=menu?'index':groups.includes(key)?'gallery':'text';
 $('#title').textContent=key;
 $('#note-profile').hidden=key!=='Journal';
 const nav=$('nav'),list=$('#list');nav.replaceChildren();list.replaceChildren();
 if(groups.includes(key))for(const g of groups){
  const tab=el('button');tab.textContent=g;tab.setAttribute('aria-current',String(g===key));tab.onclick=()=>{openList(g);$('nav [aria-current=true]').focus({preventScroll:true})};nav.append(tab);
 }
 for(const item of menu?[...cats.slice(1,6),...groups.slice(1),'Profile'].map(name=>({name})):data[key]){
  const row=el(menu?'button':'a');
  if(menu)row.onclick=()=>{modal.close();go(item.name)};
  else{row.href=item.href;if(item.src){const img=new Image();img.alt='';img.loading='lazy';img.onerror=()=>img.remove();img.src=item.src;row.append(img)}}
  const name=el('span');name.textContent=item.name;row.append(name);list.append(row);
  if(item.latest)name.prepend(latestMarker(item));
  else if(item.date){const date=el('small');date.textContent=item.date.replaceAll('-','.');name.append(date)}
 }
 if(!modal.open)modal.showModal();modal.scrollTop=0;
}
function go(name){
 const i=cats.indexOf(name);
 if(i===0)location.href='../index.html#profile';
 else if(i>=1)location.hash=names[i];
 else openList(name);
}
const views=new Map();
const isMoon=()=>mode>=6;
function parentScene(id){return id>=6?4:0}
function back(){
 if(isMoon()&&new URLSearchParams(location.search).get('from')==='flight'){
  location.href='flight/#music';return;
 }
 location.hash=isMoon()?names[parentScene(mode)]:'Orbit';
}
const rail=$('.moon-rail');
fillMoonRail(rail,names.slice(6).map((name,i)=>{
 const a=el('a');a.href='#'+name;
 a.setAttribute('aria-label',displayNames[i+6]+' · '+cats[i+6]);
 return a;
}));
let gallery;
function refreshArt(){if(gallery&&isMoon())render()}
// Keep the title stationary, even for crowded video orbits.
const work=$('#work'),system=$('#system');
let preview=null,pinned=false,sceneCaption='';
function clearPreview(){
 if(!preview)return;
 preview.classList.remove('spotlight');
 preview=null;pinned=false;
 work.hidden=true;work.removeAttribute('href');
 system.textContent=sceneCaption;
 toggle();
 refreshArt();
}
function showPreview(b,item,pin=false){
 if(preview===b&&pinned)return;
 preview?.classList.remove('spotlight');
 preview=b;pinned=pin;velocity=0;
 b.classList.add('spotlight');
 system.textContent=cats[mode].toUpperCase();
 work.textContent=item.name+'\u00a0↗';
 work.href=item.href;
 work.hidden=false;
 toggle();
 refreshArt();
}
function bindArtwork(b,item){
 b.onpointerenter=e=>{
  if(e.pointerType==='mouse'&&!drag&&!pinned)showPreview(b,item);
 };
 b.onpointerleave=()=>{
  if(b===preview&&!pinned&&!b.matches(':focus-visible'))clearPreview();
 };
 b.onfocus=()=>{if(b.matches(':focus-visible'))showPreview(b,item)};
 b.onblur=()=>{if(b===preview&&!pinned)clearPreview()};
 b.onclick=e=>{
  if(!e.detail||e.ctrlKey||e.metaKey||e.shiftKey||e.altKey)return;
  if((e.pointerType||pointerType)==='mouse'||(pinned&&preview===b))return;
  e.preventDefault();
  showPreview(b,item,true);
 };
}
function build(){
 clearPreview();
 resetZoom();
 touches.clear();pinch=null;drag=null;
 const previous=mode;
 const prior=objects;
 const old=prior.map(o=>o.b.getBoundingClientRect());
 if(prior.length)views.set(previous,{angle,pitch});
 mode=Math.max(0,names.indexOf(location.hash.slice(1)));
 ({angle=0,pitch=0}=views.get(mode)||{});
 velocity=0;objects=[];tracks=[];
 const parent=$('#bodies');parent.replaceChildren();
 sceneCaption=mode?displayNames[mode].toUpperCase()+'  ／  '+String(data[cats[mode]].length).padStart(2,'0'):'SAPHIR SYSTEM';
 system.textContent=sceneCaption;
 $('h1').textContent=mode?cats[mode]:'Orbit';
 $('#back').hidden=!mode;
 $('#back').textContent='←　'+(isMoon()?names[parentScene(mode)]:'Orbit');
 $('#back').setAttribute('aria-label',(isMoon()?'Halo':'Orbit')+'に戻る');
 space.classList.toggle('catalog',isMoon());
 rail.hidden=!isMoon();
 Array.from(rail.children).forEach((link,j)=>{
  if(j+6===mode)link.setAttribute('aria-current','page');
  else link.removeAttribute('aria-current');
 });
 space.dataset.scene=names[mode];
 const add=(i,r,a,s,item)=>{
  const b=el(item?'a':'button');b.className='body';
  const label=el('span'),tag=el('small');
  if(item){
   b.classList.add('item');b.href=item.href;
   if(item.src){
    const img=new Image();img.alt='';img.draggable=false;
    if(isMoon()&&new URL(item.src).origin!==location.origin)img.crossOrigin='anonymous';
    if(!isMoon())img.onerror=()=>img.replaceWith(el('i'));
    img.src=item.src;b.append(img);
   }else{const dot=el('i');b.append(dot)}
   label.textContent=item.name;b.setAttribute('aria-label',item.name);
   if(item.latest){
    const marker=latestMarker(item);
    b.prepend(marker);
    b.setAttribute('aria-label',marker.textContent+'　'+item.name);
   }
   if(isMoon())bindArtwork(b,item);
  }else{
   b.style.setProperty('--tint','#'+(colors[i]||'61bfff'));b.dataset.id=i;
   const pic=sphere(i);pic.className='world w'+i;pic.alt='';b.append(pic);
   const name=!r&&mode?'All '+(isMoon()&&i<=9?cats[i]+'s':cats[i]):cats[i];
   label.append(name);
   tag.textContent=displayNames[i].toUpperCase();label.append(tag);
   if(i>8&&r)b.classList.add('satellite');
   b.setAttribute('aria-label',name);
   b.onclick=()=>!r&&mode?openList(cats[i]):go(cats[i]);
  }
  b.append(label);parent.append(b);
  objects.push({b,i,r,a,s,item,label});if(r&&!tracks.includes(r))tracks.push(r);
 };
 add(mode,0,0,mode?(mode===4 ? .42:.38):.29);
 if(!mode){
  [.39,.53,.68,.82,1].forEach((r,j)=>add(j+1,r,[5.98,3.68,2.38,.41,4.87][j],[.112,.156,.193,.255,.185][j]));
 }else if(mode===1){
  addSongs(parent);
 }else if(mode===4){
  // Six independent paths, in order from Rin to the outermost moon.
  const radii=[.61,.69,.77,.85,.925,1];
  [6,9,7,10,8,11].forEach((id,j)=>add(id,radii[id-6],3.57+j*tau/6,id>8 ? .19:.34));
 }else{
  const items=isMoon()?data[cats[mode]]:data[cats[mode]].slice(0,6);
  items.forEach((item,j)=>add(mode,.93,tau*j/items.length+.28,.19,item));
 }
 gallery?.clear();
 if(isMoon()){
  gallery??=createGallery($('#artSpace'),refreshArt,()=>{
   gallery=null;space.classList.remove('spatial');build();
  });
  gallery?.populate(objects,mode);
 }
 space.classList.toggle('spatial',!!gallery&&isMoon());
 render();
 if(!reduced&&!(gallery&&isMoon())){
  const id=previous&&mode===parentScene(previous)?previous:mode||previous;
  const start=old[prior.findIndex(o=>o.i===id&&!o.item)];
  const hero=objects.find(o=>o.i===id&&!o.item);
  const easing='cubic-bezier(.22,.76,.22,1)';
  if(hero&&start){
   const end=hero.b.getBoundingClientRect();
   const x=start.x-end.x+(start.width-end.width)/2,y=start.y-end.y+(start.height-end.height)/2;
   hero.b.animate([{translate:x+'px '+y+'px',scale:start.width/end.width},{translate:'0px 0px',scale:1}],{duration:680,easing});
   hero.label.animate([{opacity:0},{opacity:1}],{duration:350,delay:350,fill:'backwards'});
  }
  for(const [index,o] of objects.entries()){
   if(o===hero&&start)continue;
   const rect=o.b.getBoundingClientRect();
   o.b.animate([{opacity:0,translate:(cx-rect.x-rect.width/2)*.45+'px '+(cy-rect.y-rect.height/2)*.45+'px',scale:.42},{opacity:1,translate:'0px 0px',scale:1}],{duration:620,delay:60+Math.min(360,index*(mode===1?7:38)),fill:'backwards',easing});
  }
  paths.animate([{opacity:0,scale:.6},{opacity:1,scale:1}],{duration:650,easing});
 }
 if(prior.length){
  const origin=previous&&mode===parentScene(previous)?parent.querySelector('[data-id="'+previous+'"]'):null;
  (origin||space).focus({preventScroll:true});
 }
}
const pos=new THREE.Vector3();
function project(r,a){
 const tilt=(portrait ? .57:.54)+pitch,roll=portrait?1.37:-.21;
 pos.set(r*R*cos(a),-r*R*sin(a)*sin(tilt),r*R*sin(a)*cos(tilt));
 const scale=3*R/(3*R-pos.z);
 pos.applyAxisAngle(axis,-roll).project(cam);
 return [cx+pos.x*W/2,cy-pos.y*H/2,scale];
}
const axis=new THREE.Vector3(0,0,1);
// Project the orbit and its luminous wake in the same plane as the bodies.
function drawTrack(r){
 const active=objects.find(o=>o.r===r);
 const a=active.a+angle;
 const color=colors[active.i];
 const p=project(r,a);
 const grad=ctx.createRadialGradient(p[0],p[1],0,p[0],p[1],R*r*1.6);
 grad.addColorStop(0,'#'+color+'de');grad.addColorStop(.34,'#b4ddff56');grad.addColorStop(1,'#adcfff29');
 ctx.beginPath();
 for(let j=0;j<=150;j++){
  const [x,y]=project(r,tau*j/150);ctx.lineTo(x,y);
 }
 ctx.strokeStyle=grad;ctx.lineWidth=1;ctx.stroke();
 if(active.item)return;
 for(let j=0;j<46;j++){
  const [x,y]=project(r,a-.02*j);
  ctx.globalAlpha=.4*(1-j/46);
  ctx.fillStyle='#'+color;ctx.fillRect(x-1,y-1,2,2);
 }
 ctx.globalAlpha=1;
}
// At a moon, distribute the entire catalog around one inclined orbit.
// Measure arc length in artwork units so wide video stills have room at the poles.
let ring;
function mediaRing(){
 const ratio=mode>=8?9/16:1;
 const mobile=W<700;
 const cap=mode===6?Math.min(W*.246,H*.19,184):
           mode===7?Math.min(W*.184,H*.14,124):
           mode===11?Math.min(W*.31,H*.24,280):Math.min(W*.292,H*.24,212);
 // Reserve space for the enlarged cover and its focus ring at both extremes.
 const rx=Math.min(W*.5-12-cap*.62,H*.91);
 const ry=Math.min(H*.46-(H<=540?56:mobile?74:82)-cap*ratio*.45,W*.78);
 const roll=portrait ? .09 : -.088;
 const rx2=Math.max(80,rx),ry2=Math.max(60,ry);
 const key=[W,H,mode,ratio].join();
 if(ring?.key===key)return ring;
 const samples=[],count=360;
 let length=0;
 for(let j=0;j<=count;j++){
  const t=j*tau/count;
  const x=rx2*cos(t)*cos(roll)-ry2*sin(t)*sin(roll);
  const y=rx2*cos(t)*sin(roll)+ry2*sin(t)*cos(roll);
  if(j)length+=Math.hypot(x-samples[j-1].x,(y-samples[j-1].y)/ratio);
  samples.push({x,y,length});
 }
 return ring={key,ratio,cap,rx:rx2,ry:ry2,roll,length,samples};
}
function drawMedia(){
 const {ratio,cap,rx,ry,roll,length,samples}=mediaRing();
 const art=objects.filter(o=>o.item);
 const glow=ctx.createLinearGradient(cx,cy-ry,cx,cy+ry);
 glow.addColorStop(0,'#b9dcff42');glow.addColorStop(1,'#'+colors[mode]+'d9');
 ctx.strokeStyle=glow;ctx.lineWidth=1;
 ctx.beginPath();ctx.ellipse(cx,cy,rx,ry,roll,0,tau);ctx.stroke();
 const points=art.map(o=>{
  const arc=((o.a+angle)%tau+tau)%tau/tau*length;
  const j=Math.max(1,samples.findIndex(s=>s.length>=arc));
  const a=samples[j-1],b=samples[j],f=(arc-a.length)/(b.length-a.length);
  return {x:a.x+(b.x-a.x)*f,y:a.y+(b.y-a.y)*f};
 });

 const moon=Math.max(44,Math.min(rx,ry)*.60);
 const center=objects[0];
 center.b.style.width=center.b.style.height=moon+'px';
 const moonY=cy-(ry<144?16:0);
 center.b.style.transform='translate3d('+(cx-moon/2)+'px,'+(moonY-moon/2)+'px,0)';
 center.label.style.top=(moon+8)+'px';
 for(const [j,o] of art.entries()){
  const {x,y}=points[j];
  const near=[points[(j+1)%art.length],points[(j+art.length-1)%art.length]];
  const gap=Math.min(...near.map(p=>Math.max(abs(p.x-x),abs(p.y-y)/ratio)));
  const z=portrait?-x/rx:y/ry;
  const w=Math.max(44,Math.min(cap*(.91+.16*z),gap*.82));
  const h=Math.max(44,w*ratio);
  o.b.style.width=w+'px';o.b.style.height=h+'px';
  o.b.style.zIndex=Math.round(30+10*z);
  o.b.style.transform='translate3d('+(cx+x-w/2)+'px,'+(cy+y-h/2)+'px,0) perspective(800px) rotateY('+(-x/rx*12)+'deg)';
  o.b.style.setProperty('--light',.9+z*.12);
  o.label.style.top=(h+8)+'px';
 }
}
const songGroups=['EP & Video','ELPIS',"Dreamin' Glory",'ORBITAL WORLD :novus'];
const hues=['#ffb479','#e7a4eb','#7df2dc','#8bbdff'];
let selectedSong, currentLink;
function addSongs(parent){
 let confirmed=false;
 currentLink=el('a');
 currentLink.id='currentSong';currentLink.setAttribute('aria-live','polite');
 $('h1').replaceChildren(currentLink);
 function select(o){
  selectedSong?.b.removeAttribute('aria-current');
  selectedSong=o;
  o.b.setAttribute('aria-current','true');
  const action=el('span');action.textContent='歌詞を読む ↗';
  currentLink.replaceChildren(o.item.name,action);
  currentLink.href=o.item.href;
  currentLink.setAttribute('aria-label',o.item.name+' の歌詞を読む');
  currentLink.style.color=hues[o.band];
  $('#system').textContent=o.item.album.toUpperCase()+'　／　LYRICS';
 }
 songGroups.forEach((album,band)=>{
  const entries=data.Lyrics.filter(s=>s.album===album);
  entries.forEach((item,j)=>{
   const b=el('button'),label=el('span'),dot=el('i');
   const o={item,b,label,i:1,band,a:tau*j/entries.length+band*.74};
   b.className='body song';
   b.style.setProperty('--tone',hues[band]);
   b.setAttribute('aria-label',item.name);
   label.textContent=item.name;
   b.append(dot,label);parent.append(b);objects.push(o);
   b.onfocus=()=>{
    if(b.matches(':focus-visible')){
     if(zoom!==1)resetZoom();
     confirmed=false;select(o);render();
    }
   };
   b.onclick=e=>{
    let target=o;
    if(e.detail){
     // On compact screens neighbouring buttons share a few pixels.
     let distance=Infinity;
     for(const other of objects.slice(1)){
      const d=Math.hypot(e.clientX-other.x,e.clientY-other.y);
      if(d<distance){distance=d;target=other}
     }
    }
    if(!e.detail||(confirmed&&selectedSong===target))location.href=target.item.href;
    else{confirmed=true;select(target);render()}
   };
   if(item.href.endsWith('#orbit'))select(o);
  });
 });
}
let zoom=1,panX=0,panY=0,pinch=null;
const touches=new Map();
const fit=$('#fit');
function resetZoom(){
 zoom=1;panX=panY=0;
 fit.hidden=true;
 space.classList.remove('magnified');
}
function changeZoom(value,x,y,fromX=x,fromY=y){
 const next=Math.max(.65,Math.min(4,value));
 const limit=(v,extent)=>Math.sign(v)*Math.min(Math.abs(v),Math.max(0,next-1)*extent);
 // Keep the point beneath the cursor or pinch midpoint stationary.
 panX=limit(x-cx-(fromX-cx-panX)*next/zoom,W/2);
 panY=limit(y-cy-(fromY-cy-panY)*next/zoom,Math.max(cy,H-cy));
 zoom=next;
 velocity=0;
 fit.hidden=Math.abs(zoom-1)<.001;
 fit.textContent=Math.round(zoom*100)+'%';
 space.classList.toggle('magnified',zoom>1.05);
 render();
}
fit.onclick=()=>{resetZoom();render()};
space.addEventListener('wheel',e=>{
 if(mode!==1||modal.open||!e.deltaY)return;
 e.preventDefault();
 const pixels=e.deltaY*(e.deltaMode===1?16:e.deltaMode===2?H:1);
 changeZoom(zoom*Math.exp(-pixels*(e.ctrlKey ? .009 : .002)),e.clientX,e.clientY);
},{passive:false});
function gesture(){
 const [a,b]=touches.values();
 return {x:(a.x+b.x)/2,y:(a.y+b.y)/2,distance:Math.max(1,Math.hypot(a.x-b.x,a.y-b.y))};
}
function drawSongs(){
 const rx=Math.min(W*.5-24,H*.83)*zoom,ry=Math.min(H*.465-(H<500?56:84),W*.86)*zoom;
 const ox=cx+panX,oy=cy+panY;
 const tilt=portrait ? .06:-.096;
 const narrow=Math.min(rx,ry)/zoom;
 const size=Math.max(44,Math.min(narrow*.38,126)*Math.sqrt(zoom));
 const center=objects[0];
 center.b.style.width=center.b.style.height=size+'px';
 center.b.style.transform='translate3d('+(ox-size/2)+'px,'+(oy-size/2)+'px,0)';
 center.label.style.top=(size+4)+'px';
 const bands=[.39,.59,.79,.99];
 bands.forEach((r,i)=>{
  ctx.beginPath();ctx.ellipse(ox,oy,rx*r,ry*r,tilt,0,tau);
  ctx.lineWidth=1;ctx.strokeStyle=hues[i]+(selectedSong.band===i?'99':'55');ctx.stroke();
 });
 const filled=[{x:ox-size/2-20,y:oy-size/2,w:size+40,h:size+48}];
 if(!fit.hidden){
  const {x,y,width:w,height:h}=fit.getBoundingClientRect();
  filled.push({x,y,w,h});
 }
 const points=[];
 // Measure together before moving any of the fifty title elements.
 for(const o of objects.slice(1))o.width=o.label.offsetWidth;
 for(const o of objects.slice(1)){
  const r=bands[o.band],a=o.a+angle*(1.45-.22*o.band);
  const dx=rx*r*cos(a),dy=ry*r*sin(a);
  const x=ox+dx*cos(tilt)-dy*sin(tilt),y=oy+dx*sin(tilt)+dy*cos(tilt);
  const depth=portrait?-dx/rx:dy/ry;
  o.x=x;o.y=y;
  const d=Math.min(34,Math.min(24,Math.max(13,narrow*.087))*(1+.22*depth)*Math.sqrt(zoom));
  o.b.style.transform='translate3d('+(x-22)+'px,'+(y-22)+'px,0)';
  o.b.style.setProperty('--d',d+'px');
  o.b.style.zIndex=String(Math.round(10+depth*4));
  const radius=d/2+5;
  filled.push({x:x-radius,y:y-radius,w:radius*2,h:radius*2});
  points.push({o,x,y,d});
 }
 // Keep captions off the planets and let the selected title take priority.
 points.sort((a,b)=>Number(b.o===selectedSong)-Number(a.o===selectedSong));
 for(const {o,x,y,d} of points){
  const label=o.label,w=o.width,h=19;
  const visible=(o===selectedSong||W>700||zoom>1.05)&&x>=0&&x<=W&&y>=0&&y<=H;
  let box;
  if(visible)for(const top of [y+d/2+8,y-d/2-26]){
   const left=Math.min(W-w-8,Math.max(8,x-w/2));
   if(top<60||top>H-110||filled.some(p=>left<p.x+p.w+4&&left+w+4>p.x&&top<p.y+p.h&&top+h>p.y))continue;
   box={x:left,y:top,w,h};break;
  }
  label.style.visibility=box?'visible':'hidden';
  if(box){label.style.top=(22+box.y-y)+'px';label.style.left=(22+box.x-x)+'px';filled.push(box)}
 }
}
function drawHalo(){
 const rx=Math.min(W*.36,H*.72),ry=Math.max(80,Math.min(H*.307,W*.72));
 const roll=portrait ? .07:-.105;
 const major=Math.min(rx,ry);
 for(const r of tracks){
  ctx.beginPath();ctx.ellipse(cx,cy,rx*r,ry*r,roll,0,tau);
  const body=objects.find(o=>o.r===r);
  ctx.strokeStyle='#'+colors[body.i]+'58';ctx.lineWidth=.9;ctx.stroke();
 }
 for(const {b,i,r,a,label,s} of objects){
  const t=a+angle,dx=rx*r*cos(t),dy=ry*r*sin(t);
  const x=dx*cos(roll)-dy*sin(roll),y=dy*cos(roll)+dx*sin(roll);
  const z=portrait?-x/rx:y/ry;
  const diam=i===4?major*(portrait ? .48:.60):Math.min(i>8?52:104,major*s)*(1+.15*z);
  const size=Math.max(44,diam);
  b.style.width=b.style.height=size+'px';
  b.firstElementChild.style.width=(i===4?260.7:218)*diam/size+'%';
  b.style.transform='translate3d('+(cx+x-size/2)+'px,'+(cy+y-size/2)+'px,0)';
  b.style.zIndex=Math.round(20+z*10);
  label.style.top=((size+diam)/2+6)+'px';
 }
}
function render(){
 ctx.clearRect(0,0,W,H);

 sky.style.transform='scale(1.08) translate('+sin(angle)*1.8+'%,'+pitch*6+'%)';
 if(mode===1)return drawSongs();
 if(mode===4)return drawHalo();
 if(isMoon())return gallery?gallery.draw(W,H,angle,pitch,preview,pinned):drawMedia();
 for(const r of tracks)drawTrack(r);
 // Keep both the artwork and its caption inside the space between the controls.
 const top=$('header').getBoundingClientRect().bottom+8;
 const bottom=$('footer').getBoundingClientRect().top-12;
 const itemWidth=Math.min(W*.275,H*.24,164);
 for(const o of objects)if(o.item)o.b.style.width=itemWidth+'px';
 const nodes=objects.map(o=>{
  const [px,py,k]=project(o.r,o.a+angle);
  const dim=Math.max(o.item?40:44,o.s*R*k);
  const w=o.item?itemWidth:dim;
  const marker=o.item?.latest?o.b.querySelector('.latest'):null;
  const above=marker?marker.offsetHeight+4:0;
  const width=Math.max(w,o.label.offsetWidth,marker?.offsetWidth||0);
  const h=o.item?Math.max(44,o.b.querySelector('img')?w*.55:44):dim;
  const extra=8+o.label.offsetHeight;
  return {...o,x:px,y:py,px,py,k,w,h,width,above,extra,minY:top+above+h/2,maxY:bottom-extra-h/2};
 });
 for(let t=0;t<10;t++){
  for(const [j,n] of nodes.entries()){
   if(!j)continue;
   for(let m=0;m<j;m++){
    const p=nodes[m],dx=n.x-p.x,dy=n.y+(n.extra-n.above)/2-p.y-(p.extra-p.above)/2;
    const sx=(n.width+p.width)/2+12-abs(dx),sy=(n.h+p.h+n.extra+p.extra+n.above+p.above)/2+8-abs(dy);
    if(sx<=0||sy<=0)continue;
    const sign=dx>=0?1:-1;
    const room=sign>0?W-n.x-n.width/2:n.x-n.width/2;
    const f=m ? .52:1;
    const verticalRoom=dy>=0?n.maxY-n.y:n.y-n.minY;
    if((sx<sy*1.35||verticalRoom<sy*f-1)&&room>=sx-1){n.x+=sign*sx*f;p.x-=sign*sx*(1-f)}
    else{const d=dy>=0?sy:-sy;n.y+=d*f;p.y-=d*(1-f)}
   }
   n.x=Math.min(W-n.width/2-6,Math.max(n.width/2+6,n.x));
   n.y=Math.min(n.maxY,Math.max(n.minY,n.y));
  }
 }
 for(const [j,n] of nodes.entries()){
  const {b,px,py,w,h,k,label}=n;
  const obj=objects[j];
  // Soften changes in label clearance as two orbits cross.
  const ease=drag||reduced||paused ? 1 : .24;
  obj.dx=(obj.dx??(n.x-px))*(1-ease)+(n.x-px)*ease;
  obj.dy=(obj.dy??(n.y-py))*(1-ease)+(n.y-py)*ease;
  const x=Math.max(n.width/2+6,Math.min(W-n.width/2-6,px+obj.dx));
  const y=Math.min(n.maxY,Math.max(n.minY,py+obj.dy));
  if(Math.hypot(px-x,py-y)>12){
   ctx.beginPath();ctx.moveTo(px,py);ctx.lineTo(x,y);ctx.strokeStyle='#bce3ff54';ctx.stroke();
   ctx.beginPath();ctx.arc(px,py,2,0,tau);ctx.fillStyle='#bce3ff';ctx.fill();
  }
  b.style.width=w+'px';b.style.height=h+'px';
  b.style.transform='translate3d('+(x-w/2)+'px,'+(y-h/2)+'px,0)';
  b.style.zIndex=Math.round(k*90);
  label.style.top=(h+8)+'px';
 }
}
let time=0;
function loop(t){
 const dt=Math.min(40,t-time);time=t;
 if(!drag&&!preview&&!modal.open&&!space.querySelector('.body:focus-visible')&&!(matchMedia('(hover:hover)').matches&&space.querySelector('.body:hover')&&abs(velocity)<.00002)&&(!paused||abs(velocity)>.00002)){
  angle+=dt*((paused?0:.000045)+velocity);velocity*=Math.exp(-dt/320);render();
 }
 requestAnimationFrame(loop);
}
let suppress=false,pointerType='';
// Invert the projected ellipse so a circular swipe follows the touched planet.
function bearing(x,y){
 if(mode===4||mode===1){
  const tilt=mode===4?(portrait ? .07 : -.105):(portrait ? .06 : -.096);
  const rx=mode===4?Math.min(W*.36,H*.72):Math.min(W*.5-24,H*.83);
  const ry=mode===4?Math.max(80,Math.min(H*.307,W*.72)):Math.min(H*.465-(H<500?56:84),W*.86);
  return Math.atan2(((y-cy)*cos(tilt)-(x-cx)*sin(tilt))/ry,((x-cx)*cos(tilt)+(y-cy)*sin(tilt))/rx);
 }
 if(isMoon()){
  const {roll,rx,ry,length,samples}=mediaRing();
  const t=Math.atan2(((y-cy)*cos(roll)-(x-cx)*sin(roll))/ry,((x-cx)*cos(roll)+(y-cy)*sin(roll))/rx);
  const offset=((t+tau)%tau)/tau*(samples.length-1);
  const j=Math.floor(offset),f=offset-j;
  return tau*(samples[j].length*(1-f)+samples[j+1].length*f)/length;
 }
 const roll=portrait?1.37:-.21;
 const u=(x-cx)*cos(roll)+(y-cy)*sin(roll);
 const v=((y-cy)*cos(roll)-(x-cx)*sin(roll))/sin((portrait ? .57:.54)+pitch);
 return Math.atan2(v,u);
}
space.onpointerdown=e=>{
 pointerType=e.pointerType;
 if(!e.target.closest('.item'))clearPreview();
 if(mode===1&&e.pointerType==='touch'){
  if(touches.size>=2)return;
  touches.set(e.pointerId,{x:e.clientX,y:e.clientY});
  if(touches.size===2){
   pinch=gesture();suppress=true;velocity=0;
   space.setPointerCapture(e.pointerId);
   return;
  }
 }
 if(drag||e.button!==0)return;
 suppress=false;velocity=0;
 const orbital=Math.hypot(e.clientX-cx,e.clientY-cy)>R*.22;
 drag={x:e.clientX,y:e.clientY,id:e.pointerId,t:e.timeStamp,orbital};
 e.target.setPointerCapture(e.pointerId);
};
space.onpointermove=e=>{
 if(touches.has(e.pointerId)){
  touches.set(e.pointerId,{x:e.clientX,y:e.clientY});
  if(pinch){
   const next=gesture();
   changeZoom(zoom*next.distance/pinch.distance,next.x,next.y,pinch.x,pinch.y);
   pinch=next;
   return;
  }
 }
 if(!drag||e.pointerId!==drag.id)return;
 let dx=e.clientX-drag.x,dy=e.clientY-drag.y;
 if(!suppress&&Math.hypot(dx,dy)<6)return;
 clearPreview();
 suppress=true;space.setPointerCapture(e.pointerId);
 if(mode===1&&zoom>1){
  changeZoom(zoom,e.clientX,e.clientY,drag.x,drag.y);
  Object.assign(drag,{x:e.clientX,y:e.clientY,t:e.timeStamp});
  return;
 }
 let da;
 if(isMoon()&&gallery){
  da=(portrait?dy:-dx)*1.55/R;
  pitch=Math.max(-.55,Math.min(.55,pitch+(portrait?dx:dy)/R));
 }else if(drag.orbital){
  const delta=bearing(e.clientX,e.clientY)-bearing(drag.x,drag.y);
  const strength=Math.min(1,Math.hypot(e.clientX-cx,e.clientY-cy)/(.27*R));
  da=Math.max(-.32,Math.min(.32,Math.atan2(sin(delta),cos(delta))))*strength;
 }else{
  da=(isMoon()?dx+dy:portrait?dy:dx)*1.85/R;
  pitch=Math.max(-.16,Math.min(.29,pitch+(portrait?dx:dy)/R));
 }
 angle+=da;
 velocity=reduced?0:Math.max(-.004,Math.min(.004,da/Math.max(12,e.timeStamp-drag.t)));
 Object.assign(drag,{x:e.clientX,y:e.clientY,t:e.timeStamp});render();
};
space.addEventListener('click',e=>{if(suppress&&e.detail){e.preventDefault();e.stopPropagation()}},true);
function end(e){
 if(touches.delete(e.pointerId)&&pinch){
  pinch=null;
  const [id,p]=touches.entries().next().value;
  drag={...p,id,t:e.timeStamp,orbital:true};
  return;
 }
 if(e.pointerId===drag?.id){if(suppress)document.activeElement.blur();if(e.timeStamp-drag.t>85)velocity=0;drag=null}
}
window.addEventListener('pointerup',end);window.addEventListener('pointercancel',end);
function toggle(){
 const stopped=paused||pinned;
 $('#pause').textContent=stopped?'▷':'Ⅱ';$('#pause').setAttribute('aria-label',stopped?'公転を再開':'公転を停止');
}
$('#pause').onclick=()=>{paused=!(paused||pinned);clearPreview();velocity=0;toggle()};toggle();
$('#back').onclick=back;
document.addEventListener('keydown',e=>{
 if(modal.open)return;
 if(mode===1&&!e.ctrlKey&&!e.metaKey){
  if(e.key==='0'){resetZoom();render();return}
  if(['+','=','-'].includes(e.key)){changeZoom(zoom*(e.key==='-' ? .8 : 1.25),cx,cy);return}
 }
 if(e.key==='Escape'&&mode){
  if(pinned)clearPreview();
  else back();
 }
 if(e.key==='ArrowLeft'||e.key==='ArrowRight'){angle+=e.key==='ArrowLeft'?-.24:.24;render()}
});
modal.addEventListener('click',e=>{
 if(e.target!==modal)return;
 const r=modal.getBoundingClientRect();
 if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)modal.close();
});
size();ready.then(()=>{
 $('#menu').onclick=()=>openList('Orbit');
 addEventListener('hashchange',build);addEventListener('resize',()=>{size();render()});
 build();requestAnimationFrame(loop);
});
