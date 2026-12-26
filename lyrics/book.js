'use strict';
const $ = id => document.getElementById(id);
const page = $('page'), catalog = $('catalog'), lines = $('lines');
const view = {song:null, progress:0, motion:!matchMedia('(prefers-reduced-motion: reduce)').matches};
const compact = matchMedia('(max-width:760px),(max-aspect-ratio:4/5)');
const words = '未来 希望 記憶 涙 世界 明日 光 影 選 抱 夢 願 孤独 鼓動 風 祈 愛 名前 心 手 言葉 笑 夜 形 旅 君 星 空 声 夢 雨 時間 色 明日 静か 変わ love dream light sky heart dance voice world feel fire breathe lost life night eyes time fear dark hold sun hands way now your'.split(' ');
const norm = s => s.normalize('NFKC').toLowerCase().replace(/[’‘]/g,"'");
const number = n => String(n).padStart(2,'0');
const add = (p,tag,t) => {const node=document.createElement(tag); if(t) node.textContent=t; p.append(node);return node;};
const groups = [...new Set(songs.map(s=>s.album))];
for(const group of groups) add($('collection'),'option',group);
let current, verses=[], active, jump, pos=[];
function makeBridge(){
 const s=view.song, text=norm(view.original);
 const targets=songs.slice(current+1).concat(songs.slice(0,current));
 // Prefer the same image in a second song where its meaning changes.
 const motifs=[
  ['elpis','home','重なり合','重なり合う'],['elpis','dear-tomorrow','色'],
  ['matteru','dear-tomorrow','明日'],['all-right','dear-tomorrow','正しさ'],
  ['im-still-dreaming','find-our-way','voice'],['dragon-dive','im-still-dreaming','truth'],
  ['platform','home','交わ','交わらない線'],['nebulatic-formula','all-right','選択'],
  ['luminous','higher-than-higher','ここにい','ここにいる'],['luminous','traveler','星'],
  ['home','find-our-way','君と僕'],['ramune','nanairo','未完成']
 ];
 for(const [a,b,w,caption] of motifs){
  if((s.id!==a&&s.id!==b)||!text.includes(w))continue;
  const other=targets.find(t=>t.id===(s.id===a?b:a));
  if(other&&norm(other.lyrics).includes(w)){
   jump={song:other,word:w};$('bridge').querySelector('b').textContent=caption||w;
   $('bridge').title=other.title+' へ';return;
  }
 }
 const pair = sample => {
  for(const w of words){
   if(!sample.includes(w))continue;
   const other=targets.find(t=>norm(t.lyrics).includes(w));
   if(other)return {song:other,word:w};
  }
 };
 jump=pair(text)||pair(norm(s.lyrics));
 if(!jump){
   for(const w of norm(s.lyrics).match(/[a-z]{3,}|[一-龯]/g)||[]){
    const other=targets.find(t=>norm(t.lyrics).includes(w));
    if(other){jump={song:other,word:w};break}
   }
 }
 if(!jump)jump={song:targets[0],word:''};
 $('bridge').querySelector('b').textContent=jump.word||jump.song.title;
 $('bridge').title=jump.song.title+' へ';
}
function measure(){
 const top=page.getBoundingClientRect().top;
 pos=verses.map(p=>p.getBoundingClientRect().top-top+page.scrollTop);
}
function update(){
 view.progress=page.scrollTop/Math.max(1,page.scrollHeight-page.clientHeight);
 $('percent').style.width=(view.progress*100)+'%';
 let index=pos.findLastIndex(y=>y<=page.scrollTop+page.clientHeight*.39);
 const near=verses[Math.max(0,index)];
 if(near!==active){
  active?.classList.remove('current');active=near;active.classList.add('current');
  view.original=active.dataset.original||active.textContent;
  makeBridge();
 }
}
function show(){
 const [key,word='']=location.hash.slice(1).split('/').map(x=>{try{return decodeURIComponent(x)}catch{return ''}});
 current=Math.max(0,songs.findIndex(s=>s.id===key));
 const song=view.song=songs[current];
 document.title=song.title+' — kanachi Lyrics';
 $('album').textContent=song.album;
 $('kind').textContent=song.label;
 document.querySelector('h1').textContent=song.title;
 $('listen').href=song.url;
 $('listen').textContent=song.link+'をYouTubeで開く ↗';
 $('no').textContent=number(current+1)+'  /  '+songs.length;
 lines.replaceChildren();
 const ja=translations[song.id]?.split(/\n\n+/);
 let hit;
 function write(node,text){
  const at=word&&!hit?norm(text).indexOf(norm(word)):-1;
  if(at===-1){node.textContent=text;return}
  node.append(text.slice(0,at));
  hit=add(node,'mark',text.slice(at,at+word.length));
  node.append(text.slice(at+word.length));
 }
 verses=song.lyrics.split(/\n\n+/).map((chunk,i)=>{
  const verse=add(lines,'p');
  if(!ja){write(verse,chunk);return verse}
  verse.className='bilingual';
  verse.dataset.original=chunk;
  // The video captions in Forever combine several sentences per line.
  const english=chunk.split(song.id==='forever'?/(?<=\.) |\n/:/\n/);
  const japanese=ja[i].split(song.id==='forever'?/(?<=。)(?!\n|$)|\n/:/\n/);
  english.forEach((line,j)=>{
   const original=add(verse,'span');original.lang='en';write(original,line);
   const translation=add(verse,'span');translation.lang='ja';write(translation,japanese[j]);
  });
  return verse;
 });
 measure();
 page.scrollTop=hit?hit.getBoundingClientRect().top-page.getBoundingClientRect().top+page.scrollTop-page.clientHeight*.26:0;
 update();
}
function navigate(s,term=''){
 const hash='#'+s.id+(term?'/'+encodeURIComponent(term):'');
 if(catalog.open)catalog.close();
 if(location.hash===hash)show();else location.hash=hash;
}
function list(){
 const q=norm($('query').value.trim()), album=$('collection').value;
 const box=$('results');box.replaceChildren();
 let count=0;
 for(const s of songs){
  if(album&&s.album!==album)continue;
  const match=q&&[s.lyrics,translations[s.id]].filter(Boolean).join('\n').split('\n').find(l=>norm(l).includes(q));
  if(q&&!norm(s.title).includes(q)&&!match)continue;
  count++;
  const a=add(box,'a');
  a.href='#'+s.id;
  if(view.song===s)a.setAttribute('aria-current','page');
  const img=add(a,'img');img.alt='';img.loading='lazy';img.src=s.cover;
  const row=add(a,'span');add(row,'b',s.title);add(row,'em',match||s.album+'  ·  '+s.label);
  a.onclick=e=>{if(!e.ctrlKey&&!e.metaKey){e.preventDefault();navigate(s,match?q:'')}};
 }
 if(!count)add(box,'p','該当する曲がありません。');
 $('total').textContent=count+' / '+songs.length;
 box.scrollTop=0;
}
function openList(album=''){
 $('query').value='';$('collection').value=album;list();catalog.showModal();$('query').focus();
}
$('close').onclick=()=>catalog.close();
$('index').onclick=()=>openList();
catalog.onclick=e=>{if(e.target===catalog&&e.clientX<catalog.getBoundingClientRect().left)catalog.close()};
$('query').oninput=list;$('collection').onchange=list;
$('prev').onclick=()=>navigate(songs[(current+songs.length-1)%songs.length]);
$('next').onclick=()=>navigate(songs[(current+1)%songs.length]);
$('bridge').onclick=()=>navigate(jump.song,jump.word);
$('up').onclick=()=>page.scrollTo({top:0,behavior:view.motion?'smooth':'instant'});
function icon(){
 const label=view.motion?'動きを止める':'動かす';
 $('motion').title=label;$('motion').setAttribute('aria-label',label);
 $('motion').querySelector('path').setAttribute('d',view.motion?'M9 5v14m6-14v14':'M7 5l11 7-11 7Z');
}
$('motion').onclick=()=>{view.motion=!view.motion;icon()};
addEventListener('hashchange',show);
addEventListener('resize',()=>{measure();update()});
page.addEventListener('scroll',update,{passive:true});
addEventListener('wheel',e=>{
 if(catalog.open||e.ctrlKey||page.contains(e.target))return;
 page.scrollTop+=e.deltaY*(e.deltaMode?24:1);
},{passive:true});
addEventListener('keydown',e=>{
 if(catalog.open||e.ctrlKey||e.metaKey||e.altKey)return;
 if(e.key==='ArrowLeft')$('prev').click();
 if(e.key==='ArrowRight')$('next').click();
 if(e.key==='ArrowDown'||e.key==='ArrowUp'||e.key==='PageDown'||e.key==='PageUp'){
  e.preventDefault();page.scrollBy(0,(e.key.endsWith('Down')?1:-1)*(e.key.startsWith('Page')?page.clientHeight*.65:60));
 }
});
icon();show();
const initial=new URLSearchParams(location.search).get('album');
if(!location.hash&&groups.includes(initial))openList(initial);
addEventListener('hashchange',()=>{if(!location.hash&&groups.includes(initial)&&!catalog.open)openList(initial)});
document.fonts.ready.then(()=>{measure();update()});
