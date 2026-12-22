'use strict';
const play=document.querySelector('.watch');
const player=document.querySelector('#player');
const screenBox=document.querySelector('#screen');
if(location.protocol==='file:' || !player.showModal){
  play.querySelector('b').textContent='YouTubeで再生 ↗';
}else{
  play.setAttribute('aria-haspopup','dialog');
  play.addEventListener('click',event=>{
    if(event.ctrlKey||event.metaKey||event.shiftKey||event.altKey)return;
    event.preventDefault();
    const frame=document.createElement('iframe');
    frame.title='kanachi — Nebulatic Formula (ELPIS mix) Official Music Video';
    frame.referrerPolicy='strict-origin-when-cross-origin';
    frame.allow='autoplay; encrypted-media; picture-in-picture; fullscreen';
    frame.allowFullscreen=true;
    frame.src='https://www.youtube-nocookie.com/embed/KGDKJYcMe3k?autoplay=1&rel=0&playsinline=1';
    player.showModal();
    screenBox.replaceChildren(frame);
  });
  player.querySelector('button').onclick=()=>player.close();
  player.addEventListener('click',e=>{if(e.target===player)player.close()});
  player.addEventListener('close',()=>screenBox.replaceChildren());
}
