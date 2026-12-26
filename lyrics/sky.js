// The sculpture follows the reader. All text remains selectable HTML.
(()=>{
'use strict';
const T=window.THREE,canvas=$('universe');
if(!T||!canvas.getContext('webgl2',{antialias:true,alpha:true})){
 $('motion').hidden=true; $('motion').style.display='none';return;
}
const renderer=new T.WebGLRenderer({canvas,antialias:true,alpha:true});
const camera=new T.PerspectiveCamera(38,1,.1,80);
camera.position.z=10;
const scene=new T.Scene(),stage=new T.Group(),object=new T.Group();
scene.add(stage);stage.add(object);
scene.add(new T.HemisphereLight(0xfff4e8,0x98b7fc,1.35));
const keyLight=new T.DirectionalLight(0xffefd9,2.2),edgeLight=new T.DirectionalLight(0x96dfff,2.7);
keyLight.position.set(-4,6,5);edgeLight.position.set(3,2,-4);
scene.add(keyLight,edgeLight);
const tau=2*Math.PI, V=(...xyz)=>new T.Vector3(...xyz);
let seed=709;
function rand(){seed=seed*16807%2147483647;return seed/2147483647}
const palette={
 ...sculpturePalettes,
 crane:['#58b9ca','#f8bc76','#fff1ce','#bf7065'],
 crystal:['#6293ea','#b0f7ff','#efeaff','#8a64dc'],
 orbit:['#7775db','#ff9862','#fff0ce','#ed5377'],
 bloom:['#66baa9','#ffafb5','#fff1ca','#f97976']
};
const sky=new T.Mesh(new T.PlaneGeometry(2,2),new T.ShaderMaterial({
 depthTest:false,depthWrite:false,
 uniforms:{focus:{value:new T.Vector2()},scale:{value:1},time:{value:0},tint:{value:new T.Color()},rose:{value:new T.Color()}},
 vertexShader:`varying vec2 uv0;
 void main(){uv0=uv;gl_Position=vec4(position.xy,1.,1.);}`,
 fragmentShader:`varying vec2 uv0;uniform vec2 focus;
 uniform float scale,time;uniform vec3 tint,rose;
 float hash(vec2 p){vec3 q=fract(vec3(p.xyx)*.1031);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}
 float noise(vec2 p){
  vec2 i=floor(p), f=fract(p);f=f*f*(3.-2.*f);
  return mix(mix(hash(i),hash(i+vec2(1,0)),f.x),mix(hash(i+vec2(0,1)),hash(i+vec2(1,1)),f.x),f.y);
 }
 float fbm(vec2 p){
  float v=0.,a=.5;for(int i=0;i<6;i++){v+=a*noise(p);p=mat2(1.65,-1.28,1.28,1.65)*p+3.3;a*=.49;}return v;
 }
 void main(){
  vec2 p=(uv0-focus)*vec2(scale,1.);
  float d=length(p), n=fbm(p*4.+vec2(.06*time,1.));
  float a=fbm(p*6.+n*3.+time*.02);
  float gas=exp(-6.*abs(p.y-.34*p.x+.34*n-.12));
  vec3 col=vec3(.018,.039,.085)+vec3(.035,.078,.125)*exp(-2.*d);
  col+=tint*(.14+.65*gas)*smoothstep(.19,.91,a)*exp(-1.6*d);
  col+=rose*pow(max(0.,a-.23),2.)*.82*exp(-4.*abs(p.y+.2*p.x-.17));
  col+=vec3(.16,.18,.19)*exp(-11.*d);
  col+=(hash(gl_FragCoord.xy)-.5)*.026;
  gl_FragColor=vec4(col,1.);
 }`
}));
sky.frustumCulled=false;sky.renderOrder=-100;scene.add(sky);
const u=sky.material.uniforms;
const glowCanvas=document.createElement('canvas');glowCanvas.width=glowCanvas.height=64;
const brush=glowCanvas.getContext('2d'),fall=brush.createRadialGradient(32,32,0,32,32,32);
for(const [v,c] of [[0,'#fff'],[.09,'#ffffffed'],[.21,'#ffffff99'],[.52,'#ffffff28'],[1,'#ffffff00']])fall.addColorStop(v,c);
brush.fillStyle=fall;brush.fillRect(0,0,64,64);
const glow=new T.CanvasTexture(glowCanvas);
function dust(parent,pts,color,size,opacity){
 const mat=new T.PointsMaterial({map:glow,transparent:true,color,size,opacity,depthWrite:false,blending:T.AdditiveBlending});
 const cloud=new T.Points(new T.BufferGeometry().setFromPoints(pts),mat);
 parent.add(cloud);return cloud;
}
const stars=[];
for(let j=0;j<3;j++){
 const p=[];
 for(let i=0;i<[2000,400,55][j];i++)p.push(V(rand()*28-14,rand()*17-8,rand()*7-9));
 stars.push(dust(scene,p,['#b2e7ff','#ffdda6','#ffecd1'][j],[.042,.08,.23][j],.9));
}
const rings=new T.Group();stage.add(rings);
const trace=(parent,pts,color,opacity)=>parent.add(new T.Line(new T.BufferGeometry().setFromPoints(pts),
 new T.LineBasicMaterial({color,transparent:true,opacity,depthWrite:false,blending:T.AdditiveBlending})));
for(let j=0;j<5;j++){
 const pts=[];
 const r=2.1+.17*j;
 const path=(a,x)=>V((r+x)*Math.cos(a),(.4*j-.65)*Math.sin(a)+Math.cos(a)*(.96-.28*j)+x,Math.sin(a)*r);
 for(let k=0;k<=180;k++)pts.push(path(k*tau/180,0));
 trace(rings,pts,j%2?'#78cddd':'#ffd9ac',j%2?.21:.35);
 const cloud=[];
 for(let k=0;k<900;k++){
  const a=rand()*tau;
  cloud.push(path(a,(rand()-.5)*(.06+Math.pow(rand(),3)*.5)));
 }
 dust(rings,cloud,j%2?'#a7e5ff':'#ffd398',.026,.84);
 dust(rings,pts.filter((_,k)=>k%37===0),'#ffdfad',.14,.95);
}
const ink=document.createElement('canvas');ink.width=4096;ink.height=112;
const ctx=ink.getContext('2d'),map=new T.CanvasTexture(ink);map.colorSpace=T.SRGBColorSpace;
map.anisotropy=Math.min(renderer.capabilities.getMaxAnisotropy(),8);
const ribbon=new T.Mesh(new T.CylinderGeometry(2.65,2.65,.39,180,1,true),new T.MeshBasicMaterial({
 map,transparent:true,depthWrite:false,opacity:.86,side:T.DoubleSide,color:0xffedcd
}));
ribbon.rotation.z=-.28;ribbon.rotation.x=.21;rings.add(ribbon);
function inscription(song){
 ctx.clearRect(0,0,ink.width,ink.height);ctx.font='46px "Yu Mincho", Georgia, serif';
 ctx.fillStyle='#fff';ctx.textBaseline='middle';let x=12;
 const words=(view.original+"\n"+song.lyrics).split('\n').filter(Boolean);
 // Keep the opening words of the selected stanza on the near arc.
 ribbon.rotation.y=Math.PI-.22;
 for(let i=0;i<words.length;i++){
  const str=words[i]+'     ✦     ',width=ctx.measureText(str).width;
  if(width+x>4050){if(i===0)ctx.fillText(str,x,56,4000);break;}
  ctx.fillText(str,x,56);x+=width;
 }
 map.needsUpdate=true;
}
// Folded, double-sided facets, each lit as a separate sheet.
const paper=new T.ShaderMaterial({
 side:T.DoubleSide,uniforms:{time:{value:0}},
 vertexShader:`attribute vec3 shade;varying vec3 col;varying vec3 nor; varying vec3 pos;
 void main(){col=shade;pos=position;nor=normalize(normalMatrix*normal);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
 fragmentShader:`varying vec3 col;varying vec3 nor;varying vec3 pos;uniform float time;
 void main(){
 vec3 n=normalize(nor)*(gl_FrontFacing?1.:-1.);
 float f=abs(dot(n,normalize(vec3(-.54,.9,.51))));
 float highlight=pow(abs(dot(n,normalize(vec3(.3*sin(time*.54),.3,1.)))),12.);
 float grain=fract(sin(dot(gl_FragCoord.xy,vec2(14.77,78.233)))*4375.55);
 vec3 rgb=col*(.52+.57*f+.14*pos.y)+vec3(.35,.26,.17)*highlight+.024*grain;
 gl_FragColor=vec4(rgb,1.);
 }`
});
let triangles,shades,edges,colors;
function face(a,b,c,tone){
 const color=new T.Color(colors[tone]).convertLinearToSRGB();
 for(const p of [a,b,c]){triangles.push(...p);shades.push(color.r,color.g,color.b)}
 edges.push(...a,...b,...b,...c,...c,...a);
}
function mesh(parent,build){
 triangles=[];edges=[];shades=[];build();
 const geom=new T.BufferGeometry();
 geom.setAttribute('position',new T.Float32BufferAttribute(triangles,3));
 geom.setAttribute('shade',new T.Float32BufferAttribute(shades,3));geom.computeVertexNormals();
 const shape=new T.Mesh(geom,paper);
 const strokes=new T.BufferGeometry();strokes.setAttribute('position',new T.Float32BufferAttribute(edges,3));
 shape.add(new T.LineSegments(strokes,new T.LineBasicMaterial({color:0xffedc9,transparent:true,opacity:.49})));
 parent.add(shape);return shape;
}
const wings=[];
function crane(){
 const top=[0,.46,0],chest=[-.75,-.16,0],back=[.73,-.22,0],low=[0,-.72,0];
 mesh(object,()=>{
  for(const s of [-1,1]){
   const ridge=[.12,-.08,.5*s],neck=[-1.22,1.04,.07*s],head=[-1.47,1.13,.05*s],chin=[-1.35,.88,.09*s],beak=[-1.91,.66,0];
   face(top,chest,ridge,2);face(ridge,back,top,1);face(low,ridge,chest,1);face(low,back,ridge,3);
   face(chest,head,neck,2);face(chest,neck,[-.28,-.14,.21*s],1);
   face(chest,chin,head,0);face(head,chin,beak,1);face(chin,neck,head,2);
   face(back,[2.24,.94,-.35],ridge,2);face(back,[2.24,.94,-.35],low,1);
  }
 });
 for(const s of [-1,1]){
  const wing=mesh(object,()=>{
   const a=[-.63,-.1,0],b=[.06,-.03,.26*s],c=[.7,-.17,0],tip=[.32,1.92,1.54*s],fold=[.95,.61,.87*s];
   face(a,tip,b,2);face(b,tip,fold,0);face(b,fold,c,1);face(b,c,a,3);
  });
  wing.userData.side=s;wings.push(wing);
 }
}
function rosette(form){
 const ice=form==='crystal',petal=form==='bloom',count=ice?6:petal?11:28;
 mesh(object,()=>{
  for(let i=0;i<count;i++){
   const a=tau*i/count;
   const v=(r,w,z)=>[r*Math.cos(a)-w*Math.sin(a),r*Math.sin(a)+w*Math.cos(a),z];
   if(ice){
    const spike=(start,tip,width)=>{
     const l=start.slice(),r=start.slice();l[0]+=width*Math.sin(a);l[1]-=width*Math.cos(a);r[0]-=width*Math.sin(a);r[1]+=width*Math.cos(a);
     const mid=[...start];mid[2]+=.31;
     face(l,mid,tip,0);face(mid,r,tip,2);face(l,r,mid,1);
    };
    spike(v(.1,0,0),v(2,0,0),.34);
    for(const s of [-1,1])for(let j=0;j<3;j++)spike(v(.54+j*.33,0,.09),v(1.07+j*.33,(.54-.09*j)*s,.25),.14);
   }else if(petal){
    for(let j=0;j<3;j++){
     const root=v(.05,0,.1),tip=v(2-j*.52,.39,.06+j*.45),heart=v(1-j*.29,.2,.54+j*.27);
     for(const s of [-1,1]){
      const side=v(1.25-j*.3,s*(.49-j*.11),j*.39);
      face(root,side,heart,(i+j)%3);face(side,heart,tip,s>0?2:3);
     }
    }
   }else{
    const z=Math.sin(3*a)*.54;
    const tip=v(1.75+.3*Math.sin(a*5),.45,z),l=v(.82,-.15,z),r=v(.97,.13,z),h=v(1.24,.15,z+.42);
    face(l,r,h,3);face(l,h,tip,0);face(r,h,tip,i%2?2:1);
   }
  }
 });
}
let animateSculpture;
function change(song){
 object.traverse(m=>{m.geometry?.dispose();if(m.material&&m.material!==paper)m.material.dispose()});
 object.clear();wings.length=0;colors=palette[song.form];
 u.tint.value.set(colors[0]);u.rose.value.set(colors[3]);
 animateSculpture=null;
 if(sculpturePalettes[song.form])animateSculpture=sculpture(T,object,song.form,dust);
 else if(song.form==='crane')crane();
 else rosette(song.form);
}
let x=0,y=0,drag=0,start=0,grip=false,dirty=true;
const art=$('art');
art.onpointerdown=e=>{grip=true;start=e.clientX-drag*140;art.setPointerCapture(e.pointerId)};
art.onpointermove=e=>{if(grip){drag=(e.clientX-start)/140;dirty=true}};
art.onlostpointercapture=()=>{grip=false};
addEventListener('pointermove',e=>{x=e.clientX/innerWidth-.5;y=e.clientY/innerHeight-.5});
function resize(){
 const w=innerWidth,h=innerHeight,ratio=w/h,small=compact.matches;
 renderer.setPixelRatio(Math.min(devicePixelRatio,1.65));renderer.setSize(w,h,false);
 camera.aspect=ratio;camera.updateProjectionMatrix();
 const height=20*Math.tan(camera.fov*Math.PI/360);
 const centerX=small?.5:.727,centerY=small?.786:.525;
 stage.position.set((centerX-.5)*ratio*height,(centerY-.5)*height,0);
 stage.scale.setScalar(small?Math.min(.375,ratio*.89):Math.min(.99,ratio*.53));
 u.focus.value.set(centerX,centerY);u.scale.value=ratio;
 dirty=true;
}
resize();addEventListener('resize',resize);
let verse,previous,t=0,p=0,last=0,anim;
function frame(now){
 requestAnimationFrame(frame);
 if(document.hidden||now-last<30)return;
 const dt=Math.min(.06,(now-last)/1000);last=now;
 if(previous!==view.song){previous=view.song;change(previous);drag=0;dirty=true}
 if(verse!==active){verse=active;inscription(previous);dirty=true}
 if(!view.motion&&!dirty&&anim===false)return;
 dirty=false;anim=view.motion;
 if(anim){t+=dt;p+=(view.progress-p)*.11}
 else p=0;
 const sx=anim?x:0,sy=anim?y:0;
 u.time.value=t*.24;paper.uniforms.time.value=t;
 object.position.y=Math.sin(t*.76)*.075-.08;
 stage.rotation.y+=(sx*.22-stage.rotation.y)*.055;stage.rotation.x+=(-sy*.2-stage.rotation.x)*.055;
 if(animateSculpture){
  object.rotation.set(.045*Math.cos(t*.48),drag+.14*Math.sin(t*.45),.04*Math.sin(t*.75));
  animateSculpture(t,p);
 }else if(previous.form==='crane'){
  object.rotation.set(.12+.09*Math.cos(t*.42),-.62+.13*Math.sin(t*.4)+p*tau+drag,.09+.09*Math.sin(t*.6));
  for(const wing of wings)wing.rotation.x=wing.userData.side*(.14+.22*Math.sin(t*.88)+p*.07);
 }else object.rotation.set(.23*Math.cos(t*.4),drag+.28*Math.sin(t*.5)+p*3,t*.085+p*3.5);
 rings.rotation.z=.06*Math.sin(t*.5)+p*.47;ribbon.rotation.y=Math.PI-.34-.26*Math.sin(t*.32)-p*.55;
 stars[1].position.x=.32*Math.sin(t*.22);stars[2].material.opacity=.7+.24*Math.sin(t);
 renderer.render(scene,camera);
}
requestAnimationFrame(frame);
})();
