(()=>{
 const $=sel=>document.querySelector(sel);
 const root=document.documentElement, canvas=$('canvas'), chapters=[...document.querySelectorAll('section')];
 const dialog=$('dialog'), dots=[...document.querySelectorAll('#rail a')], next=$('#next'), pause=$('#pause');
 const reduced=matchMedia('(prefers-reduced-motion: reduce)');
 const moons=$('.moons'),links=[...moons.children];
 const moonIndex=$('#moon-index'),music=$('#music');
 let holdOrbit=false,drag=null;
 const rail=$('.moon-rail');
 for(const link of links)link.search="?from=flight";
 fillMoonRail(rail,links);
 for(const link of links){
  moonIndex.querySelector('nav').append(link.cloneNode(true));
  const caption=document.createElement('span');
  caption.append(...link.childNodes);link.append(caption);
  link.draggable=false;
  link.onpointerenter=()=>{holdOrbit=true};
  link.onpointerleave=link.onpointercancel=()=>{holdOrbit=false};
 }
 // Keep vertical swipes and pinch zoom native. Capture only deliberate horizontal drags.
 music.onpointerdown=e=>{
  if(!engine||!e.isPrimary||e.button||e.target.closest('.copy'))return;
  drag={id:e.pointerId,x:e.clientX,y:e.clientY,moving:false};
 };
 music.onpointermove=e=>{
  if(!drag||drag.id!==e.pointerId)return;
  const dx=e.clientX-drag.x,dy=e.clientY-drag.y;
  if(!drag.moving){
   if(Math.max(Math.abs(dx),Math.abs(dy))<6)return;
   if(Math.abs(dx)<Math.abs(dy)){drag=null;return}
   drag.moving=true;music.setPointerCapture(e.pointerId);
  }
  state.view+=dx*.009;drag.x=e.clientX;dirty=true;
 };
 const release=e=>{if(drag?.id===e.pointerId)drag=null};
 window.addEventListener('pointerup',release);
 window.addEventListener('pointercancel',release);
 music.onkeydown=e=>{
  if(engine&&['ArrowLeft','ArrowRight'].includes(e.key)){
   state.view+=e.key==='ArrowLeft'?-.2:.2;dirty=true;e.preventDefault();
  }
 };
 const items=chapters.map((section,i)=>{
  const link=dots[i].cloneNode();
  link.textContent=section.querySelector('h1,h2').textContent;
  const small=document.createElement('small');
  small.textContent=section.querySelector('.kicker').textContent;
  link.append(small);dialog.querySelector('nav').append(link);
  return link;
 });
 const count=chapters.length-1;
 const currentHash=()=>dots.findIndex(a=>a.hash===location.hash);
 let active=-1,engine,lenis,trigger,paused=false,elapsed=0,dirty=true;
 let ratio,cap,width,height,slow=0,frames=0,hashTimer;
 const state={x:0,y:0,z:8,fov:38,roll:0,travel:0,phase:0,view:0};
 function compose(pos){
  const i=Math.round(pos);
  if(active!==i){
   chapters.forEach((section,j)=>{
    if(engine){
     if(j!==i&&section.contains(document.activeElement))$('#menu').focus({preventScroll:true});
     section.inert=j!==i;
     section.classList.toggle('active',j===i);
    }
    for(const a of [dots[j],items[j]]){
     if(j===i)a.setAttribute('aria-current','step');else a.removeAttribute('aria-current');
    }
   });
   active=i;
   rail.hidden=i!==1;
   clearTimeout(hashTimer);
   hashTimer=setTimeout(()=>{
    if(location.hash!==dots[i].hash&&(i||location.hash))history.replaceState(null,'',dots[i].hash);
   },320);
   $('#num').textContent='0'+(i+1);
   next.href=dots[(i+1)%chapters.length].hash;
   next.querySelector('b').textContent=i===count?'Orbit':'Scroll';
   next.querySelector('span').textContent=i===count?'↑':'↓';
   next.setAttribute('aria-label',dots[(i+1)%chapters.length].getAttribute('aria-label')+' へ');
  }
  $('#rail').style.setProperty('--pct',pos/count*100+'%');
  if(engine){
   const d=Math.min(1,Math.max(0,(Math.abs(pos-i)-.23)/.27));
   chapters[i].style.opacity=1-d*d*(3-2*d);
   chapters[i].inert=d>.76;
   const target=i===1?chapters[i].querySelector('.copy'):chapters[i];
   target.style.transform='translateY('+((pos>i?-1:1)*d*28)+'px)';
   if(i===1){
    const fade=gsap.utils.clamp(0,1,(.36-Math.abs(pos-1))/.05);
    moons.style.opacity=fade;
    moons.inert=fade<.65;
   }else holdOrbit=false;
   dirty=true;
  }
 }
 function nativeScroll(){
  if(engine)return;
  const pos=chapters.reduce((n,s,i)=>s.getBoundingClientRect().top<=innerHeight*.5?i:n,0);
  compose(pos);
 }
 function go(i,instant=false){
  if(i<0)return;
  if(engine){
   lenis.scrollTo(trigger.start+(trigger.end-trigger.start)*i/count,{immediate:instant,duration:instant?0:.65+Math.abs(active-i)*.18,
    easing:t=>.5-.5*Math.cos(t*Math.PI)});
  }else chapters[i].scrollIntoView();
 }
 $('#menu').onclick=()=>{dialog.showModal();lenis?.stop()};
 $('#moon-list').onclick=()=>{moonIndex.showModal();lenis?.stop()};
 const resume=()=>{if(lenis?.isStopped)lenis.start();dirty=true};
 for(const modal of [dialog,moonIndex]){
  modal.onclose=resume;
  modal.onclick=e=>{if(e.target===modal&&e.clientX<modal.getBoundingClientRect().left)modal.close()};
 }
 document.addEventListener('click',e=>{
  const link=e.target.closest('a[href^="#"]');
  if(!link||e.ctrlKey||e.metaKey||e.shiftKey||e.altKey)return;
  const i=dots.findIndex(a=>a.hash===link.hash);
  if(i<0)return;
  e.preventDefault();
  if(dialog.open){dialog.close();resume()}
  clearTimeout(hashTimer);
  history.replaceState(null,'',link.hash);
  if(engine&&(width>height)!==(canvas.clientWidth>canvas.clientHeight)){
   size();trigger.refresh();
  }
  go(i);
 });
 window.addEventListener('keydown',e=>{
  if(!engine||dialog.open||moonIndex.open||e.metaKey||e.ctrlKey||e.altKey)return;
  const keys={Home:0,End:count,PageUp:Math.max(0,active-1),PageDown:Math.min(count,active+1)};
  if(!Object.hasOwn(keys,e.key))return;
  e.preventDefault();go(keys[e.key],true);
 });
 window.addEventListener('hashchange',()=>go(currentHash()));
 pause.onclick=()=>{
  paused=!paused;
  pause.setAttribute('aria-pressed',String(paused));
  dirty=true;
 };
 function size(){
  width=canvas.clientWidth;height=canvas.clientHeight;
  cap=Math.min(devicePixelRatio,width<=760?1.8:1.5,Math.sqrt(2600000/(width*height)));
  ratio=cap;
  engine.resize(width,height,ratio);dirty=true;frames=slow=0;
 }
 function frame(t,ms){
  if(!engine||document.hidden||dialog.open||moonIndex.open)return;
  lenis.raf(t*1000);
  if(paused&&!dirty)return;
  if(!paused)elapsed+=Math.min(ms,50)/1000;
  if(ms>20)slow++;
  if(++frames===48){
   if(slow>=9&&ratio>cap*.62){
    ratio=Math.max(cap*.62,ratio*.84);engine.resize(width,height,ratio);
   }
   frames=slow=0;
  }
  engine.draw(state,elapsed,!!drag||holdOrbit||moons.contains(document.activeElement));dirty=false;
 }
 function fallback(){
  const i=Math.max(0,active);
  if(window.gsap)gsap.ticker.remove(frame);
  trigger?.kill();lenis?.destroy();
  engine=trigger=lenis=null;pause.hidden=true;canvas.hidden=true;
  root.classList.remove('flight');
  moons.inert=false;moons.style.opacity='';
  links.forEach(a=>{a.hidden=false;a.removeAttribute('style');a.firstChild.removeAttribute('style')});
  $('#music .copy').style.transform='';
  chapters.forEach(s=>{s.inert=false;s.style.opacity='';s.style.transform='';s.classList.remove('active')});
  go(i,true);nativeScroll();
 }
 function init(){
  if(reduced.matches||!window.THREE||!window.gsap||!window.ScrollTrigger||!window.Lenis||
   !canvas.getContext('webgl2',{alpha:false,antialias:false,powerPreference:'high-performance'})){
   go(currentHash(),true);nativeScroll();return;
  }
  engine=makeFlight(canvas,links,()=>{dirty=true});
  history.scrollRestoration='manual';
  gsap.registerPlugin(ScrollTrigger);
  root.classList.add('flight');pause.hidden=false;
  size();
  const track=gsap.timeline({paused:true,defaults:{ease:'sine.inOut'}});
  const targets=[[0,0,8],[0,0,7.3],[-6,2,-9.2],[-12,-1,-26.2],[-18,1,-43.2],[-24,-1,-60.2]];
  targets.slice(1).forEach(([x,y,z],n)=>{
   const [sx,sy,sz]=targets[n],sign=n%2?1:-1;
   const start=n===1?.31:.06,mid=n===0?.38:n===1?.56:.48,end=n===0?.68:.96;
   track.to(state,{duration:1,travel:n+1,ease:'none'},n)
    .to(state,{duration:.5,phase:1,yoyo:true,repeat:1},n)
    .to(state,{duration:mid-start,x:n?sx-4.6:.75,y:n?sy+sign*1.35:-.28,z:n?sz-5.7:5.9,
     fov:n?49:40,roll:sign*.095},n+start)
    .to(state,{duration:end-mid,x,y,z,roll:0,fov:38},n+mid);
  });
  lenis=new Lenis({autoRaf:false,lerp:.11,smoothWheel:true,syncTouch:false});
  lenis.on('scroll',ScrollTrigger.update);
  trigger=ScrollTrigger.create({trigger:'main',start:'top top',end:'bottom bottom',animation:track,scrub:true,
   onUpdate:self=>compose(self.progress*count),onRefresh:self=>compose(self.progress*count)});
  const entry=currentHash();
  trigger.refresh();go(entry,true);
  window.addEventListener('pageshow',e=>{
   if(!e.persisted&&engine&&entry>=0)go(entry,true);
  },{once:true});
  ScrollTrigger.update();compose(trigger.progress*count);
  gsap.ticker.lagSmoothing(0);gsap.ticker.add(frame);
  canvas.addEventListener('webglcontextlost',fallback,{once:true});
  let resizeTimer,resizeChapter;
  window.addEventListener('resize',()=>{
   if(!engine)return;
   if(!resizeTimer)resizeChapter=currentHash()>=0?currentHash():active;
   clearTimeout(resizeTimer);
   resizeTimer=setTimeout(()=>{
    resizeTimer=null;
    if(!engine)return;
    const rotate=(width>height)!==(canvas.clientWidth>canvas.clientHeight);
    size();trigger.refresh();if(rotate)go(resizeChapter,true);
   },130);
  });
 }
 window.addEventListener('scroll',nativeScroll,{passive:true});
 reduced.addEventListener('change',()=>{if(engine&&reduced.matches)fallback()});
 try{init()}catch(e){console.warn('Orbit',e);fallback()}
})();
