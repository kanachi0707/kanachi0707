const refs={
 quarks:['米国エネルギー省（DOE）｜クォークとグルーオン','https://www.energy.gov/science/doe-explainsquarks-and-gluons'],
 protons:['DOE｜陽子','https://www.energy.gov/science/doe-explainsprotons'],
 nucleus:['DOE｜原子核','https://www.energy.gov/science/doe-explainsnuclei'],
 electron:['OpenStax｜原子軌道と確率密度','https://openstax.org/books/chemistry-2e/pages/6-3-development-of-quantum-theory'],
 cern:['CERN｜素粒子の標準模型','https://home.cern/science/physics/standard-model'],
 metal:['英国オープン大学｜金属結合','https://www.open.edu/openlearn/science-maths-technology/chemistry/what-metal/content-section-2.1'],
 dna:['NHGRI｜DNA','https://www.genome.gov/genetics-glossary/Deoxyribonucleic-Acid-DNA'],
 helix:['NHGRI｜二重らせん','https://www.genome.gov/genetics-glossary/Double-Helix'],
 rings:['NASA｜土星の環','https://science.nasa.gov/saturn/facts/'],
 storm:['NASA｜木星の大気','https://science.nasa.gov/jupiter/jupiter-facts/'],
 spot:['NASA｜大赤斑の原画像','https://science.nasa.gov/photojournal/the-great-red-spot/'],
 earth:['NASA｜夜の地球','https://science.nasa.gov/earth/earth-at-night/maps/'],
 credits:['映像素材の出典と加工内容','scenes/credits.txt']
}
const scenes=[
['tower','窓に灯る光','GLASS TOWER',5172,48,33,
 'ガラスの向こうに、街が映る','カメラはビルの角を回りながら上昇する。下の階から照明が入るにつれて、ガラスに映る対岸の街と、室内の家具の見え方が変わる。',
 '同じ窓の奥に違う暮らし','オフィスの直線的な照明、ラウンジの低いソファ、ホテルの一室。窓の奥に置く物と光の色を変えた。点灯の前後を往復すると、青い反射の中から部屋の奥行きが浮かび上がる。',
 [[1,'反射'],[23,'下層の点灯'],[44,'上層へ']],[]],
['rings','土星の岩石群','SATURN’S RINGS',3162,108,72,
 '土星の輪を内側から見る','遠目には一枚の帯に見える土星の輪。その中では、氷や岩石の粒がそれぞれ土星を巡る。大きさは細かな粉のようなものから、家ほどの塊まで幅広い。',
 '岩の間を飛ぶ','機体のすぐ脇をかすめる大きな岩と、遠くで帯を作る細かな粒。手前の岩が画面を横切る速さと、背景の土星の動きの差が、飛行経路の奥行きを伝える。岩の間隔や機体との縮尺は演出に合わせている。',
 [[6,'接近'],[44,'すれ違い'],[93,'環の上へ']],['rings']],
['jupiter','木星の大赤斑','GREAT RED SPOT',3588,84,48,
 '地球より大きな嵐','木星の縞は大気の中にできる雲の帯で、隣り合う帯では風が逆向きに吹く。赤い楕円は、地球を丸ごと包めるほど巨大な嵐「大赤斑」だ。',
 '一筋の航跡','雲の渦を横切る青い線が、飛行機の航跡。巨大な嵐を一瞬で通過するように、映像では時間と距離を縮めた。',
 [[2,'縞模様'],[46,'航跡'],[76,'渦の中心']],['storm','spot','credits']],
['quark','クォーク','QUARKS & GLUONS',1824,72,52,
 '三つの光は何を表すのか','原子核を作る陽子と中性子。その一つひとつの中に、クォークという素粒子がある。基本となる三つを「価クォーク」と呼ぶ。陽子はアップが二つ、ダウンが一つ。中性子ではその数が逆になる。クォーク同士を結ぶ強い相互作用は、グルーオンが伝える。',
 '文字の渦から粒子へ','多言語の文字がほどけ、青と金の粒が三つのまとまりを作る。光の色は直前の歌詞から受け継いだもの。物理学でいう「色荷」は、目で見える色とは別の性質だ。',
 [[1,'歌詞'],[25,'粒子の渦'],[51,'三つの光']],['quarks','protons','cern']],
['atom','原子核と電子','ATOMIC STRUCTURE',1896,84,19,
 '原子の中心にあるもの','原子の質量のほとんどは、中心にある小さな原子核に集まる。核を作るのは正の電荷を持つ陽子と電気的に中性の中性子。最も軽い水素の原子核は陽子一つだ。陽子の数が変わると、元素の種類も変わる。',
 '電子の位置はどう表す？','原子核の周りには負の電荷を持つ電子がある。量子力学では、電子をどこで見つけやすいかを確率の分布で表す。映像ではこれを光の軌跡に置き換えた。電子が決まった輪の上を走るわけではない。',
 [[4,'原子核'],[24,'電子の軌跡'],[77,'原子の集まり']],['nucleus','protons','electron','cern']],
['lattice','金属結合と格子','METALLIC BONDING',1980,192,80,
 '金属を結びつける電子','結晶では原子などが規則的に並ぶ。金属の中では、外側の電子の一部が多くの原子にまたがって広がり、正に帯電したイオンとの間に働く引力が結晶を支える。',
 'スパークが車の輪郭を描く','電子の軌跡が青い火花へ変わり、点がつながって六角形の網を作る。何層もの網を重ねて車体の外装へ導いた。火花や棒状のつなぎ目、六角形の並びは造形上の工夫で、金属一般の結晶構造を再現したものではない。',
 [[19,'放電'],[56,'平面の網'],[91,'積層'],[174,'車体']],['metal']],
['dna','DNAの二重らせん','DNA DOUBLE HELIX',5040,68,44,
 'ねじれたはしごを読む','DNAは遺伝情報を記録する分子。二本の鎖が互いに巻きつき、はしごの両側にあたる部分では糖とリン酸が交互に並ぶ。横木にあたるのが、向かい合った塩基のペアだ。',
 '光がたどる道','A（アデニン）はT（チミン）と、G（グアニン）はC（シトシン）と対になる。この四種類の塩基の並び順が情報を担う。湖の光が鎖に沿って下る動きは、生命へ光を託す演出だ。',
 [[3,'湖面の波紋'],[25,'らせんの上端'],[57,'鎖を伝う光']],['dna','helix']],
['bay','湖から街へ','FROM WATER TO CITY',5106,66,31,
 '水面の一点が街路へ','DNAを下った光が湖の向こう岸へ届く。水面の反射が細い一本の道に重なったところから、街区の隅々に光が分かれていく。',
 '街路と谷川','直線の多い都会から、山あいの曲がりくねった谷川へ。金色の流れが画面の同じ方向に続くように、二つの風景の構図を合わせた。',
 [[4,'対岸'],[30,'街路'],[56,'谷川']],['credits']],
['earth','東京から世界へ','EARTH AT NIGHT',5220,102,54,
 '地上の光を宇宙から見る','街の窓を満たした明かりが、東京を起点に日本列島へ、やがて地球全体へと広がる。カメラが遠ざかるにつれて、一つの建物は都市の光の一粒になる。',
 '夜の地球を描く','地表と雲にNASAの衛星画像を使い、夜間の光の分布にはBlack Marbleを使用した。各都市が光り始める順番は、この作品のために組み立てている。',
 [[10,'東京'],[35,'日本列島'],[81,'地球']],['earth','credits']],
['lyrics','多言語の歌詞','LYRICS IN MOTION',1764,78,56,
 'ビルの隙間が閉じるまで','走り去る車の奥で、ビルの壁にノイズが走る。その一部が歌詞に変わり、左右の端から少しずつ文字が増えていく。最後まで残った中央の道を、言葉の列が一気にふさぐ。',
 '文字の中心から、光の渦へ','画面を埋めた文字の列がたわむ。中央からほどけた小さな粒が、青と金の二つの流れを作る。この渦の先に、次の場面のクォークが形を結ぶ。',
 [[0,'ビル街'],[27,'左右の文字'],[56,'画面を覆う歌詞'],[70,'光の渦']],[]],
['cables','ケーブルの離脱','CABLE RELEASE',1395,48,18,
 'ストラータを後ろから追う','カーブを抜ける車の背後で、ケーブルの先端が遅れて大きくしなる。ルーフの付け根に光が走ると、外れた一本が火花を引きながらカメラのほうへ飛んでくる。',
 '最後の一本','車にまとわりついていたケーブルは全部で120本。切れる間隔をだんだん短くし、加速する車の勢いを表した。終盤をコマ送りにすると、束の下に隠れていた赤いテールランプが現れる。',
 [[0,'車体を覆う束'],[18,'火花'],[36,'残る数本'],[43,'離脱後']],[]],
['comet','鷹と彗星の交差','COMET FLYBY',288,54,22,
 '逆向きの二つの軌道','画面の奥から手前へ迫る鷹。そのくちばしの先に、左から青白い彗星が飛び込んでくる。彗星の頭が翼の向こうを通り過ぎる一瞬、長い尾が鷹の横顔を浮かび上がらせる。',
 '青白い尾から金の粒へ','交差の前から画面の下には金色の粒が漂っている。カメラが鷹の背後に回り込むと、粒の帯が両翼の下で左右に大きく広がる。',
 [[0,'鷹の接近'],[15,'彗星の出現'],[22,'交差'],[42,'金の粒子']],[]]
]

const $=s=>document.querySelector(s),video=$('video'),bar=$('input'),stage=$('.frame'),section=$('section')
const pad=n=>('0'+n).slice(-2)
let index=-1,total=1,start=0,frame=0,speed=1,press=null,requested=null;
$('.reel').innerHTML=scenes.map(([id,title],i)=>'<a href="#'+id+'"><img src="scenes/'+id+'.jpg" alt=""><strong>'+title+'</strong></a>').join('')
function label(f){
 frame=Math.max(0,Math.min(total-1,f));bar.value=frame
 const n=frame+start;
 $('.stamp span').textContent=pad(Math.floor(n/1440))+':'+pad(Math.floor(n/24)%60)+':'+pad(n%24);
 bar.style.setProperty('--p',frame/(total-1)*100+'%')
}
function flush(){
 if(video.readyState===0||video.seeking||requested===null)return;
 video.currentTime=(requested+.25)/24;requested=null;
}
let continuous=false,raf
function setAll(on){
 continuous=on
 $('#all').setAttribute('aria-pressed',String(on))
 $('#all span').textContent=on?'連続再生を停止':'全部再生'
 $('#all use').setAttribute('href',on?'#pause':'#play')
}
function playScene(){
 video.playbackRate=speed
 video.play().catch(e=>{if(e.name!=='AbortError')setAll(false)})
}
function sequence(i){
 history.replaceState(null,'','#'+scenes[i][0])
 change(true)
 playScene()
}
$('#all').onclick=()=>{
 if(continuous){setAll(false);video.pause();return}
 setAll(true);sequence(0)
}
$('.reel').onclick=e=>{
 const a=e.target.closest('a');if(!a)return
 setAll(false)
 if(a.hash===location.hash){e.preventDefault();change(true)}
}
function go(n){
 video.pause();label(Math.round(n));requested=frame;flush()
}
video.onloadedmetadata=flush;video.onseeked=flush;
video.onerror=()=>{setAll(false);$('output').hidden=false;video.style.opacity=0;stage.style.backgroundImage='url(scenes/'+scenes[index][0]+'.jpg)';video.pause()}
video.onplay=()=>{$('#toggle use').setAttribute('href','#pause');$('#toggle').setAttribute('aria-label','一時停止');cancelAnimationFrame(raf);loop()}
video.onpause=()=>{$('#toggle use').setAttribute('href','#play');$('#toggle').setAttribute('aria-label','再生')}
video.onended=()=>{
 if(!video.ended)return
 if(continuous&&index+1<scenes.length){sequence(index+1);return}
 setAll(false);label(total-1)
}
function loop(){
 if(video.paused)return
 if(!video.seeking)label(Math.floor(video.currentTime*24))
 raf=requestAnimationFrame(loop)
}
function toggle(){
 if(!video.paused){video.pause();return}
 if(frame>=total-1)go(0)
 playScene()
}
function align(){
 const reel=$('.reel'),a=reel.children[index];if(a)reel.scrollLeft=a.offsetLeft-reel.offsetLeft-(reel.clientWidth-a.clientWidth)/2
}
window.addEventListener('resize',align)
function change(force=false){
 let i=scenes.findIndex(s=>s[0]===location.hash.slice(1));if(i<0)i=0;
 if(i===index&&!force)return;
 index=i;
 const [id,name,sub,t,n,key,heading,note,title,about,marks,links]=scenes[i];
 start=t;total=n;bar.max=n-1;video.pause();requested=null;label(0);press=null
 document.title=name+' ｜ Nebulatic Formula 公式設定集';
 for(const el of $('.reel').children)el.removeAttribute('aria-current');
 const a=$('.reel').children[i];a.setAttribute('aria-current','page');
 align()
 $('output').hidden=true;video.style.opacity=1
 stage.style.backgroundImage='none';video.src='scenes/'+id+'.mp4';video.load()
 video.defaultPlaybackRate=speed;video.playbackRate=speed;
 $('.markers').innerHTML=marks.map(([f,s])=>'<button data-frame="'+f+'"><span>◇</span> '+s+'</button>').join('')
 $('.markers').querySelectorAll('button').forEach(b=>b.onclick=()=>go(+b.dataset.frame))
 const topic={quark:'陽子　u u d　／　中性子　u d d　（u＝アップ、d＝ダウン）',dna:'塩基対　 A — T　　 G — C',atom:'原子番号 ＝ 原子核の陽子の数'}[id]
 const credit=id==='jupiter'?'<div class="credit">大赤斑の画像　NASA/JPL-Caltech/SwRI/MSSS<br>画像処理　Kevin M. Gill（<a href="https://creativecommons.org/licenses/by/" target="_blank" rel="noopener">CC BY</a>）<br>本作でトリミング・色調整・機体と航跡の合成を実施。</div>':''
 $('aside').innerHTML='<div class="overline">'+pad(i+1)+' <b></b> '+sub+'</div><h1>'+name+'</h1><h2>'+heading+'</h2><p>'+note+'</p>'+(topic?'<div class="formula">'+topic+'</div>':'')+'<h2>'+title+'</h2><p>'+about+'</p>'+credit+
 (links.length?'<div class="refs">'+links.map(x=>'<a target="_blank" rel="noopener" href="'+refs[x][1]+'">'+refs[x][0]+' ↗</a>').join('')+'</div>':'')
}
window.onhashchange=()=>{setAll(false);change()};change()
bar.oninput=()=>go(+bar.value);
$('#toggle').onclick=toggle;$('#before').onclick=()=>go(frame-1);$('#after').onclick=()=>go(frame+1)
$('#rate').onclick=()=>{speed=speed===.5?1:speed===1?.25:.5;video.playbackRate=speed;$('#rate').textContent=speed+'×'}
$('#large').onclick=async()=>{
 if(document.fullscreenElement){await document.exitFullscreen();return}
 if(section.classList.contains('big')){section.classList.remove('big');return}
 try{await section.requestFullscreen()}catch{section.classList.add('big')}
}
stage.onpointerdown=e=>{
 if(e.button!==0)return
 stage.wasPlaying=!video.paused;video.pause();stage.setPointerCapture(e.pointerId);
 press={id:e.pointerId,x:e.clientX,f:frame}
}
stage.onpointermove=e=>{
 if(!press||press.id!==e.pointerId)return
 let delta=e.clientX-press.x;
 go(press.f+delta/stage.clientWidth*total*1.45);
}
stage.onpointerup=e=>{if(press&&Math.abs(e.clientX-press.x)<3&&!stage.wasPlaying)toggle();press=null}
stage.onlostpointercapture=()=>press=null
document.onkeydown=e=>{
 if(e.key==='Escape')section.classList.remove('big')
 if(e.metaKey||e.ctrlKey||e.altKey)return;
 if(e.key==='ArrowLeft'||e.key==='ArrowRight'){e.preventDefault();go(frame+(e.key==='ArrowLeft'?-1:1))}
 if(e.code==='Space'&&e.target.tagName!=='BUTTON'){e.preventDefault();toggle()}
}
