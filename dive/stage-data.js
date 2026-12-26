"use strict";
const missionPoints=100,missionsPerStage=3;
const voyage=(()=>{
 // Adelie, gentoo, macaroni, emperor, lavender chick, pink chick.
 const plan=[[15,7,5,3,4,4]];
 const addStage=extra=>plan.push(plan.at(-1).map((count,id)=>count+(id>=4?1:extra[id])));
 addStage([1,1,1,1]);
 // Stages 03–09 each add one Antarctic penguin alongside the new pair.
 for(const species of [3,0,1,2,0,1,3])addStage([0,1,2,3].map(id=>Number(id===species)));
 // Stage 10 has a fixed total of 100 penguins worth exactly 3,000 points.
 plan.push([20,20,17,17,13,13]);
 const totals=plan.map(counts=>counts.reduce((sum,count)=>sum+count,0));
 const stages=[
  ['はじまりの雪原',1,1,'氷の岩・小さな滑り床','ぺんぎんたちをあつめて右端の赤い旗へ。笛を吹きながら歩くと、いちばん遅い子の歩幅に合わせて進めます。'],
  ['ひろびろ雪原',1.15,1,'氷の岩・小さな滑り床','雪原が広くなったよ。氷の上はすべりやすいから気をつけて。あわてずゆっくりあつめよう。'],
  ['つるつる氷の湖',1.2,2,'氷の岩・大きな滑り床','湖の真ん中には高得点のペンギンが待っています。笛を吹いてゆっくり進むか、雪の岸辺を回って迎えに行きます。'],
  ['こおりの迷路',1.25,2,'氷の壁・分かれ道・滑り床','細道では列に、広場ではひとまとまりに。行き止まりで立ち止まると、雪の上の足跡が出口まで続きます。'],
  ['ふぶきの丘',1.3,3,'氷の岩・滑り床・氷の壁・強風・吹雪','風は必ずやみ、次の岩陰までゆっくり歩いても間に合います。休んでいる間は吹き戻されません。'],
  ['流氷の水路',1.3,3,'左右に動く流氷','岸で待つと、流氷が迎えに来て止まります。みんなが乗ったら出発。向こう岸でも、みんなが降りるまで待ってくれます。'],
  ['氷のかけ橋',1.3,3,'時間でつながる氷の橋','岸でひと息ついている間に、氷が両岸から少しずつ伸びて橋になります。途中で立ち止まっても、足元の氷は消えません。'],
  ['流氷の大冒険',1.4,4,'一本道　流氷 → 中州 → 氷の橋','昼の水路を二つの方法で渡ります。流氷で中州に着いたら、ひとやすみ。次は氷の橋を歩いて赤い旗へ。'],
  ['オーロラの大地',1.5,5,'分かれ道　灯りの雪道 ／ 水路の近道','夜の氷の迷路で道を選びます。上の道は灯りに沿って、風を避けながら進もう。下の近道は流氷と橋を使います。'],
  ['100羽の大雪原',2.6,2,'小さな滑り床のみ','仲間がいっぱい！赤い旗まで少しずつ仲間を連れていきましょう。']
 ];
 return stages.map(([name,area,level,terrain,description],index)=>{
  const counts=plan[index],maxTeamScore=counts.reduce((sum,count,id)=>sum+kinds[id].pt*count,0);
  return {number:index+1,name,area,level,terrain,description,counts,total:totals[index],
   maxTeamScore,maxScore:maxTeamScore+missionsPerStage*missionPoints}
 })
})();
