function fillMoonRail(rail,links){
 const short=['Album','EP','MV','Lyric','Live','BGM'];
 for(const [index,link] of links.entries()){
  const dot=document.createElement('a');
  dot.href=link.href;
  dot.setAttribute('aria-label',link.getAttribute('aria-label')||link.firstChild.textContent+' · '+link.lastChild.textContent);
  dot.title=dot.getAttribute('aria-label');
  dot.textContent=short[index];
  rail.append(dot);
 }
}
