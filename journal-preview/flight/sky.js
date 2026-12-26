// All coordinates are in scene units. The camera travels toward negative Z.
function makeFlight(canvas,links,refresh) {
 const T=THREE, renderer=new T.WebGLRenderer({canvas,alpha:false,antialias:false,powerPreference:'high-performance'});
 const scene=new T.Scene(),camera=new T.PerspectiveCamera(38,1,.08,125);
 const vec=(x,y,z)=>new T.Vector3(x,y,z);
 const shared={phase:{value:0}, travel:{value:0}, time:{value:0}, aspect:{value:1}, pixels:{value:1}};
 const planeVS=`varying vec2 tex; void main(){tex=uv;gl_Position=vec4(position.xy,0.,1.);}`;
 const unit=new T.PlaneGeometry(2,2);
 // Bake a seamless nebula field once. No fBm loop in the per-frame planet shader.
 const atlas=new T.WebGLRenderTarget(1024,1024,{depthBuffer:false,wrapS:T.RepeatWrapping,wrapT:T.RepeatWrapping,
  minFilter:T.LinearMipmapLinearFilter,generateMipmaps:true});
 const bake=new T.ShaderMaterial({vertexShader:planeVS,fragmentShader:`
 varying vec2 tex;
 float hash(vec2 p){
  vec3 a=fract(p.xyx*vec3(.1031,.1030,.0973));a+=dot(a,a.yzx+33.33);
  return fract((a.x+a.y)*a.z);
 }
 float noise(vec2 uv,float size){
  vec2 i=floor(uv*size),f=fract(uv*size);f=f*f*(3.-2.*f);
  return mix(mix(hash(mod(i,size)),hash(mod(i+vec2(1,0),size)),f.x),
   mix(hash(mod(i+vec2(0,1),size)),hash(mod(i+1.,size)),f.x),f.y);
 }
 float fbm(vec2 p){
  float s=0.,weight=.44,k=4.;
  for(int i=0;i<8;i++){s+=weight*noise(p,k); k*=2.;weight*=.57;}
  return s;
 }
 void main(){
  vec2 wind=vec2(fbm(tex),fbm(tex+vec2(.72,.34)))-.5;
  vec2 p=tex+.18*wind;
  float plate=fbm(p*2.);
  float lace=fbm(p+wind*.4+plate*.09);
  gl_FragColor=vec4(plate,lace,fbm(tex*3.),noise(tex,512.));
 }`});
 const bakingScene=new T.Scene();bakingScene.add(new T.Mesh(unit,bake));
 renderer.setRenderTarget(atlas);renderer.render(bakingScene,camera);renderer.setRenderTarget(null);
 bake.dispose();shared.field={value:atlas.texture};
 const sky=new T.Mesh(unit,new T.ShaderMaterial({uniforms:shared,vertexShader:planeVS,depthWrite:false,depthTest:false,
 fragmentShader:`
 varying vec2 tex;uniform sampler2D field;uniform float travel,aspect,time,phase;
 void main(){
  vec2 uv=tex-.5;
  vec2 p=vec2(uv.x*aspect,uv.y);
  vec4 n=texture2D(field,p*.48+vec2(.31+travel*.04,.45+sin(travel)*.03));
  float ribbon=p.y-.32*p.x+.13+.36*(n.r-.5);
  float gas=exp(-abs(ribbon)*5.5)*smoothstep(.21,.80,n.g);
  vec3 tint=mix(vec3(.105,.245,.44),vec3(.31,.13,.24),smoothstep(.8,2.3,travel)*(1.-smoothstep(3.,4.4,travel)));
  vec3 col=vec3(.009,.021,.055)+tint*(gas*(.6+1.1*n.b)+.07*n.g);
  col+=vec3(.22,.15,.10)*pow(n.b,3.)*exp(-abs(ribbon+.17)*9.);
  col*=1.-.49*smoothstep(.25,.83,length(uv));
  col*=.68+.32*smoothstep(-.4,.1,uv.x);
  gl_FragColor=vec4(col+(n.a-.5)*.014,1.);
 }`}));
 sky.frustumCulled=false;sky.renderOrder=-99;scene.add(sky);
 let seed=175;
 function random(){seed=seed*16807%2147483647;return seed/2147483647}
 const points=[],attrs=[];
 for(let i=0;i<17500;i++){
  const z=10-random()*117;
  points.push(z*.36+(random()-.5)*74,(random()-.5)*44,z);
  attrs.push(random()**7,random(),random());
 }
 const field=new T.BufferGeometry();
 field.setAttribute('position',new T.Float32BufferAttribute(points,3));
 field.setAttribute('star',new T.Float32BufferAttribute(attrs,3));
 const stars=new T.Points(field,new T.ShaderMaterial({transparent:true,depthWrite:false,
 blending:T.AdditiveBlending,uniforms:shared,vertexShader:`
 attribute vec3 star;varying vec3 tint;uniform float pixels,time;
 void main(){
  vec4 p=modelViewMatrix*vec4(position,1.);
  float d=-p.z;
  float f=smoothstep(1.,10.,d)*(1.-smoothstep(44.,82.,d));
  gl_Position=projectionMatrix*p;
  float m=star.x;
  gl_PointSize=max(1.,pixels*(1.25+4.2*m)*clamp(32./max(d,1.),.54,2.4));
  tint=mix(vec3(.57,.78,1.),vec3(1.,.8,.58),star.y)*f*(.32+m)*(.84+.16*sin(star.z*190.+time));
 }`,fragmentShader:`
 varying vec3 tint;
 void main(){vec2 p=gl_PointCoord-.5;gl_FragColor=vec4(tint,exp(-19.*dot(p,p)));}
 `}));
 scene.add(stars);
 const ball=new T.SphereGeometry(1,112,72);
 const moonShape=new T.SphereGeometry(1,32,24);
 const vertex=`
 varying vec2 tex;varying vec3 norm,eye,local;
 void main(){tex=uv;norm=normalMatrix*normal;local=position;
 vec4 p=modelViewMatrix*vec4(position,1.);eye=-p.xyz;gl_Position=projectionMatrix*p;}`;
 const haloFS=`
 varying vec2 tex;uniform vec3 edge;uniform float strength;
 void main(){
  vec2 p=tex*2.-1.;
  float d=length(p);
  float lit=.12+.88*smoothstep(-.45,.54,dot(p,vec2(-.7,.71)));
  float glow=exp(-11.*abs(d-.59))*.38+exp(-37.*abs(d-.59))*.48;
  gl_FragColor=vec4(edge,lit*glow*strength*(1.-smoothstep(.80,.99,d)));
 }`;
 const worldIDs=[4,1,2,3,5];
 const moonColors=Luminous.ink.slice(6);
 const surface=(id,shape)=>{
  const image=new Image();
  image.src='../worlds/'+id+'.jpg';
  return Luminous.globe(id,image,shape,refresh);
 };
 const orbitAxes=HaloDynamics.elements.map(o=>o.a*3);
 function haloTrack(k,orbit){
  const samples=[],angles=[];
  for(let j=0;j<=240;j++){
   const E=j*Math.PI/120;
   samples.push(HaloDynamics.position(k,E,vec(),orbitAxes[k]));
   angles.push(E);
  }
  const geom=new T.BufferGeometry().setFromPoints(samples);
  geom.setAttribute('angle',new T.Float32BufferAttribute(angles,1));
  const material=new T.ShaderMaterial({
   transparent:true,depthWrite:false,blending:T.AdditiveBlending,
   uniforms:{head:{value:0},tint:{value:new T.Color(moonColors[k]).convertLinearToSRGB()}},
   vertexShader:`
    attribute float angle;varying float a,depth;
    void main(){
     vec4 p=modelViewMatrix*vec4(position,1.);
     a=angle;depth=p.z-modelViewMatrix[3].z;
     gl_Position=projectionMatrix*p;
    }`,
   fragmentShader:`
    varying float a,depth;uniform float head;uniform vec3 tint;
    void main(){
     float tail=exp(-mod(a-head,6.2831853)*3.4);
     float nearSide=smoothstep(-1.4,1.4,depth);
     gl_FragColor=vec4(tint,(.11+.32*nearSide+.60*tail));
    }`
  });
  const line=new T.Line(geom,material);orbit.add(line);return line;
 }
 const keyLight=new T.DirectionalLight(0xfffaff,3.1);
 keyLight.position.set(-6,1,4);scene.add(keyLight,new T.AmbientLight(0x9abbff,.28));
 const worlds=worldIDs.map((id,i)=>{
  const group=new T.Group();
  group.position.set(-6*i,[0,2,-1,1,-1][i],-17*i);
  scene.add(group);
  const body=surface(id,ball);
  const glow=Luminous.ink[id];
  const uniforms={edge:body.material.uniforms.tint,strength:{value:.35}};
  const haze=new T.Mesh(unit,new T.ShaderMaterial({vertexShader:vertex,fragmentShader:haloFS,
   uniforms,transparent:true,depthWrite:false,blending:T.AdditiveBlending}));
  haze.renderOrder=2;group.add(body,haze);
  const tilt=[.36,-.55,.76,-.26,.15][i];
  const ring=i===0?Luminous.haloRing():null;
  if(ring)group.add(ring);
  const path=new T.Group();group.add(path);
  const satellites=[];
  for(let k=0;k<[6,3,1,2,4][i];k++){
   const r=i===0?(k%2?2.13:1.87):[2.56,1.72,2.91,2.48][k];
   const orbit=new T.Group();
   orbit.rotation.set(1.18+(k%3)*.19,0,k%2?.15:-.16,'ZXY');path.add(orbit);
   const moon=i===0?surface(k+6,moonShape):new T.Mesh(moonShape,new T.MeshStandardMaterial({color:glow,roughness:.86}));
   orbit.add(moon);moon.scale.setScalar([.116,.044,.053,.072,.037,.084][k]*(i===2?2:1));
   let track;
   if(i===0)track=haloTrack(k,orbit);
   else if(k===0||k===2||i===4){
    const verts=[];
    for(let a=0;a<256;a++)verts.push(vec(r*Math.cos(a*Math.PI/128),r*Math.sin(a*Math.PI/128),0));
    track=new T.LineLoop(new T.BufferGeometry().setFromPoints(verts),
     new T.LineBasicMaterial({color:glow,transparent:true,opacity:.27,depthWrite:false}));
    orbit.add(track);
   }
   satellites.push({moon,r,orbit,track});
  }
  return {group,body,ring,path,haze,tilt,satellites,uniforms};
 });
 const point=vec(0,0,0),mix=T.MathUtils.lerp;
 let w,h,portrait,musicY,musicScale,clock=0,previous=0,topLimit,bottomLimit,left;
 const labelWidth=[],labelHeight=[];
 // Sort by camera depth. Never leave a click target on the far side of Halo.
 const markers=links.map((link,k)=>({link,k,caption:link.firstChild}));
 function placeLabels(x0,y0,focal,s){
  const depth=s.z,planet=focal*musicScale/Math.sqrt(depth*depth-musicScale*musicScale);
  for(const m of markers){
   const moon=worlds[0].satellites[m.k].moon;
   moon.getWorldPosition(point).applyMatrix4(camera.matrixWorldInverse);
   m.dist=-point.z;
   m.r=focal*worlds[0].group.scale.x*worlds[0].path.scale.x*moon.scale.x/m.dist;
   point.applyMatrix4(camera.projectionMatrix);
   m.x=(1+point.x)*w*.5;m.y=(1-point.y)*h*.5;
  }
  markers.sort((a,b)=>a.dist-b.dist);
  const occupied=[],visible=[];
  const clear=(x,y,rx,ry)=>x-rx>left&&x+rx<w-8&&y-ry>topLimit&&y+ry<bottomLimit&&
   occupied.every(b=>Math.abs(b.x-x)>rx+b.rx+2||Math.abs(b.y-y)>ry+b.ry+2);
  for(const m of markers){
   const {x,y,r,link,dist}=m;
   const radius=Math.max(22,r+3);
   link.hidden=(dist>depth&&Math.hypot(x-x0,y-y0)<planet+r*.22)||!clear(x,y,radius,radius);
   if(link.hidden)continue;
   visible.push(m);occupied.push({x,y,rx:radius,ry:radius});
   link.style.transform='translate3d('+x.toFixed(2)+'px,'+y.toFixed(2)+'px,0)';
   link.style.setProperty('--disc',(2*r).toFixed(1)+'px');
  }
  occupied.push({x:x0,y:y0,rx:planet*.78,ry:planet*.78});
  for(const {x,y,r,caption,k} of visible){
   const rx=labelWidth[k],ry=labelHeight[k];
   const d=Math.max(26,r+8);
   let found=false;
   const outward=y<y0?-1:1;
   for(const [a,b] of [[0,outward],[0,-outward],[1,0],[-1,0],[1,1],[-1,1],[1,-1],[-1,-1],[0,1.65*outward],[1.5,0],[-1.5,0]]){
    const dx=a*(rx+d),dy=b*(ry+d);
    if(!clear(x+dx,y+dy,rx,ry))continue;
    caption.style.transform='translate(-50%,-50%) translate('+dx.toFixed(1)+'px,'+dy.toFixed(1)+'px)';
    occupied.push({x:x+dx,y:y+dy,rx,ry});found=true;break;
   }
   caption.style.visibility=found?'':'hidden';
  }
 }
 function resize(width,height,dpr){
  w=width;h=height;
  portrait=matchMedia('(max-width:760px),(max-aspect-ratio:1/1)').matches &&
   !matchMedia('(max-height:600px) and (orientation:landscape)').matches;
  renderer.setSize(Math.round(w*dpr),Math.round(h*dpr),false);
  shared.pixels.value=dpr;shared.aspect.value=w/h;
  // Reserve the actual text and toolbar bounds before fitting the two orbits.
  const top=document.querySelector('header').getBoundingClientRect().bottom+8;
  const bottom=portrait?document.querySelector('#music .copy').offsetTop-8:
   document.querySelector('footer nav').getBoundingClientRect().top-52;
  topLimit=top;bottomLimit=bottom;
  left=portrait?8:document.querySelector('#music .copy').getBoundingClientRect().right+8;
  musicY=(top+bottom)/2/h;
  const radius=Math.min((bottom-top)*.49,portrait?w*.47:w*.244);
  musicScale=radius*7.3*Math.tan(19*Math.PI/180)*2/(7.55*h);
  links.forEach((a,k)=>{
   const wasHidden=a.hidden;
   a.hidden=false;
   labelWidth[k]=Math.ceil(a.firstChild.offsetWidth/2)+2;
   labelHeight[k]=Math.ceil(a.firstChild.offsetHeight/2)+2;
   a.hidden=wasHidden;
  });
 }
 function draw(s,time,held){
  if(!held)clock+=time-previous;
  previous=time;
  shared.time.value=time;shared.travel.value=s.travel;shared.phase.value=s.phase;
  camera.position.set(s.x,s.y,s.z);camera.rotation.z=s.roll;
  camera.fov=s.fov;
  const intro=Math.max(0,1-s.travel);
  const focus=1-T.MathUtils.smoothstep(Math.abs(s.travel-1),.31,.60);
  const cx=portrait?.5:.717,cy=mix(portrait?.30+.032*intro:.485,musicY,focus);
  camera.setViewOffset(w,h,(.5-cx)*w,(.5-cy)*h,w,h);
  const scale=portrait?Math.min(.505+.062*intro,w/h*.97):Math.min(1,w/h*.695);
  worlds.forEach(({group,body,ring,path,haze,tilt,satellites,uniforms},i)=>{
   const dz=s.z-group.position.z;
   group.visible=dz>1&&dz<24&&(i===0||focus<.99);
   if(!group.visible)return;
   const size=i===0?mix(1.65*scale,musicScale,focus):1.65*scale*(1-focus);
   group.scale.setScalar(size*Math.min(1,(24-dz)/6));
   body.rotation.set(0,.18*Math.sin(time*.075),0);
   path.rotation.z=tilt+(i===0?.32*(1-intro):0);
   haze.scale.setScalar(1.70/Math.sqrt(1-Math.min(.6,(group.scale.x/dz)**2)));
   uniforms.strength.value=.3+s.phase*.1;
   path.visible=i!==0||focus>.02;
   if(i===0){
    path.scale.setScalar(mix(.34,1,focus));
    // Move from the oblique opening shot to a travelling view across the orbital planes.
    const pitch=-.51+.13*Math.sin(clock*.16)+(s.travel-1)*.36;
    path.rotation.set(mix(.14,pitch,focus),s.view*focus+mix(-.14,.86,focus),
     mix(.36,0,focus),'ZXY');
    body.rotation.copy(path.rotation);
    ring.rotation.copy(path.rotation);ring.rotateX(-Math.PI/2+.16);ring.rotateY(-.20);
    body.material.uniforms.lightDir.value.set(-6,1,4).applyQuaternion(path.quaternion).normalize();
   }
   satellites.forEach(({moon,r,orbit,track},k)=>{
    if(i===0){
     orbit.rotation.set(0,0,0);
     const hours=41.3+clock*.86+(s.travel-1)*12;
     const E=HaloDynamics.anomaly(k,hours);
     HaloDynamics.position(k,E,moon.position,orbitAxes[k]);
     track.material.uniforms.head.value=E;
     moon.rotation.copy(path.rotation);
     moon.scale.setScalar(mix(k<3?.096:.072,[.24,.36,.46,.27,.24,.27][k],focus));
     moon.material.uniforms.lightDir.value.set(-18,3,12).sub(moon.position).applyQuaternion(path.quaternion).normalize();
     return;
    }
    const a=[2.72,.65,-.11,-2.45,1.48,1.03][k]+time*(.038+k*.005)+s.travel*(.83+k*.16);
    moon.position.set(Math.cos(a)*r,Math.sin(a)*r,0);
   });
  });
  renderer.render(scene,camera);
  // Project the rendered meshes, keeping labels and hit targets on the same centers.
  if(focus>.88)placeLabels(cx*w,cy*h,h/(2*Math.tan(s.fov*Math.PI/360)),s);
 }
 return {resize,draw};
}
