"use strict";
// The game and the illustrated guide share the same controls.
const controlGuide=(()=>{
 const buttons=[...$('#devices').children];
 const rows=[
  ['移動','画面をドラッグ','矢印キー / WASD','左スティック / 十字キー'],
  ['集合・ゆっくり歩く','集合を長押し','スペース長押し','L2 / R2 長押し'],
  ['ダイブ','飛び込む！ をタップ','Enter','下のボタン'],
  ['旗で待機','旗で待機をタップ','F','L1 / R1'],
  ['一時停止','右上の Ⅱ','Esc / P','START / OPTIONS']
 ];
 let index;
 function select(i){
  index=i;
  buttons.forEach((button,j)=>button.setAttribute('aria-pressed',String(j===i)));
  $('#pad-note').hidden=i!==2;
  $('#keys').replaceChildren(...rows.map(row=>{
   const pair=document.createElement('div'),dt=document.createElement('dt'),dd=document.createElement('dd');
   dt.textContent=row[0];dd.textContent=row[i+1];pair.append(dt,dd);return pair
  }))
 }
 buttons.forEach((button,i)=>button.onclick=()=>select(i));
 select(matchMedia('(pointer:coarse)').matches?0:1);
 return {select,step:delta=>select((index+delta+buttons.length)%buttons.length)}
})();
