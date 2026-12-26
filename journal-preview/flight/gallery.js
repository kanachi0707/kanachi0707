// A real depth buffer for the artwork and its moon. The HTML links remain the
// focus and touch targets, projected from the same transforms as the meshes.
function createGallery(canvas,refresh,onLost){
 const T=THREE,context=canvas.getContext('webgl2',{alpha:true,antialias:true});
 if(!context)return null;
 let renderer;
 try{renderer=new T.WebGLRenderer({canvas,context,alpha:true,antialias:true})}
 catch{return null}
 canvas.addEventListener('webglcontextlost',onLost,{once:true});
 const camera=new T.PerspectiveCamera(),scene=new T.Scene();
 const plane=new T.PlaneGeometry(1,1),sphere=new T.SphereGeometry(1,72,48);
 const point=new T.Vector3(),tau=2*Math.PI;
 let center,moon,cards=[],lanes=[],wide,width,height,top,mid,dist,radius,cardW,cardH;
 function clear(){
  for(const card of cards){
   card.image.removeEventListener('load',card.upload);
   card.mesh.material.map.dispose();
   card.mesh.material.dispose();
  }
  for(const lane of lanes){
   lane.line.geometry.dispose();lane.line.material.dispose();
  }
  if(moon){
   moon.material.uniforms.tex.value.dispose();
   moon.material.dispose();
  }
  cards=[];lanes=[];scene.clear();moon=null;width=0;
 }
 function populate(objects,id){
  center=objects[0].b;wide=id>=8;
  moon=Luminous.globe(id,center.querySelector('img'),sphere,refresh);
  center.querySelector('span').firstChild.textContent='All';
  scene.add(moon);
  const count=objects.length-1;
  const sizes=count<=6?[count]:count<=15?[Math.floor(count*.43),Math.ceil(count*.57)]:
    [Math.floor(count*.25),Math.floor(count*.34),count-Math.floor(count*.25)-Math.floor(count*.34)];
  for(const [i,n] of sizes.entries()){
   const vertices=new T.BufferAttribute(new Float32Array(192*3),3);
   const geometry=new T.BufferGeometry();
   geometry.setAttribute('position',vertices);
   const line=new T.LineLoop(geometry,new T.ShaderMaterial({
    uniforms:{tint:moon.material.uniforms.tint},
    transparent:true,depthWrite:false,
    vertexShader:`varying float alpha;
     void main(){
      vec4 p=modelViewMatrix*vec4(position,1.);
      alpha=.14+.5*smoothstep(-.24,.24,position.z/-modelViewMatrix[3].z);
      gl_Position=projectionMatrix*p;
     }`,
    fragmentShader:`varying float alpha;uniform vec3 tint;
     void main(){gl_FragColor=vec4(tint,alpha);}`
   }));
   line.frustumCulled=false;
   scene.add(line);
   const lane={line,vertices,scale:1-(sizes.length-i-1)*(sizes.length===2?.37:.26),
    roll:[-.17,.16,-.09][i],speed:[1.17,.87,.72][i],tilt:[.24,-.38,.6][i]};
   lanes.push(lane);
   for(let j=0;j<n;j++){
    const b=objects[cards.length+1].b,image=b.querySelector('img');
    const buffer=document.createElement('canvas');
    buffer.width=512;buffer.height=wide?288:512;
    const paint=buffer.getContext('2d',{alpha:false});
    paint.fillStyle='#142c42';paint.fillRect(0,0,buffer.width,buffer.height);
    paint.fillStyle='#fff';paint.font='30px Georgia';paint.textAlign='center';
    paint.fillText(b.getAttribute('aria-label'),256,buffer.height/2,460);
    const tex=new T.CanvasTexture(buffer);
    tex.colorSpace=T.SRGBColorSpace;
    tex.anisotropy=Math.min(4,renderer.capabilities.getMaxAnisotropy());
    const upload=()=>{
     paint.drawImage(image,0,0,buffer.width,buffer.height);
     tex.needsUpdate=true;refresh();
    };
    if(image.complete&&image.naturalWidth){
     paint.drawImage(image,0,0,buffer.width,buffer.height);
    }else image.addEventListener('load',upload,{once:true});
    const mesh=new T.Mesh(plane,new T.MeshBasicMaterial({map:tex}));
    scene.add(mesh);
    cards.push({mesh,b,image,upload,lane,start:(j+.32+i*.32)*tau/n});
   }
  }
 }
 function resize(w,h){
  width=w;height=h;
  const dpr=Math.min(devicePixelRatio,2,Math.sqrt(2400000/(w*h)));
  renderer.setSize(Math.round(w*dpr),Math.round(h*dpr),false);
  top=document.querySelector('header').getBoundingClientRect().bottom+8;
  const rail=document.querySelector('.moon-rail').getBoundingClientRect();
  const bottom=Math.min(rail.top,h-(h<500?62:104))-8;
  const available=Math.max(100,bottom-top);
  mid=top+available/2;
  dist=Math.max(w,available)*1.3;
  camera.position.z=dist;
  camera.fov=2*Math.atan(h/(2*dist))*180/Math.PI;
  camera.near=1;camera.far=dist*3;
  camera.setViewOffset(w,h,0,h/2-mid,w,h);
  camera.updateMatrixWorld();
  const dense=lanes.length-1;
  cardW=Math.min(w*(wide?.205:.16),available*(wide?.36:.266),wide?322:245)*(1-.19*dense);
  if(w<600)cardW=Math.max(cardW,w*(wide?.255:.213)*(1-.15*dense));
  cardH=wide?cardW*9/16:cardW;
  radius=Math.max(24,Math.min(w,available)*(.175-.033*dense));
  moon.scale.setScalar(radius);
  for(const lane of lanes){
   lane.rx=Math.max(50,Math.min(w*.48-cardW*.75,available*1.04))*lane.scale;
   lane.ry=Math.max(46,Math.min(available*.48-cardH*.77,w*.82))*lane.scale;
   lane.lastPitch=null;
  }
 }
 function locate(lane,t,pitch,out){
  const u=Math.cos(t),v=Math.sin(t);
  const turn=lane.roll+pitch*.38,cs=Math.cos(turn),sn=Math.sin(turn);
  const node=lane.tilt+pitch;
  const x=u*cs-v*sn,y=u*sn+v*cs;
  const depth=height>width*1.12?Math.cos(t+node):Math.sin(t+node);
  // Intersect the projected ellipse rays with an inclined plane through the moon.
  const ray=1/(1+depth*(.15+.14*lane.scale));
  return out.set(lane.rx*x*ray,-lane.ry*y*ray,(1-ray)*dist);
 }
 function hit(b,x,y,w,h,z){
  b.style.width=Math.max(44,w)+'px';b.style.height=Math.max(44,h)+'px';
  b.style.transform='translate3d('+x+'px,'+y+'px,0) translate(-50%,-50%)';
  b.style.zIndex=String(z);
 }
 function draw(w,h,angle,pitch,preview,pinned){
  if(width!==w||height!==h)resize(w,h);
  moon.rotation.set(-.24+pitch*.42,.38*Math.sin(angle),0,'ZXY');
  hit(center,w/2,mid,2*radius,2*radius,500);
  for(const lane of lanes){
   if(lane.lastPitch===pitch)continue;
   lane.lastPitch=pitch;
   for(let j=0;j<lane.vertices.count;j++){
    locate(lane,tau*j/lane.vertices.count,pitch,point);
    lane.vertices.setXYZ(j,point.x,point.y,point.z);
   }
   lane.vertices.needsUpdate=true;
  }
  for(const card of cards){
   const {mesh,b,lane,start}=card,t=start+angle*lane.speed;
   locate(lane,t,pitch,mesh.position);
   const z=mesh.position.z/dist,k=1/(1-z),selected=b===preview;
   const yaw=-.27*Math.cos(t),tilt=.14*Math.sin(t)+pitch*.19;
   mesh.lookAt(camera.position);
   mesh.rotateY(yaw);mesh.rotateX(tilt);mesh.rotateZ(.065*Math.sin(t+lane.roll));
   let scale=1;
   if(selected&&pinned){
    // Pull the selected sleeve to the foreground, keeping its link under the card.
    mesh.position.set(0,0,dist*.4);mesh.rotation.set(0,0,0);
    scale=Math.min(w*.76/cardW,(mid-top)*1.38/cardH,4.5);
   }
   mesh.scale.set(cardW*scale*(selected&&pinned?.6:1),cardH*scale*(selected&&pinned?.6:1),1);
   const brightness=selected?1.14:(preview?.26:1)*(.8+.58*z);
   mesh.material.color.setScalar(brightness);
   mesh.material.depthTest=!selected;
   mesh.material.transparent=selected;
   mesh.renderOrder=selected?2:0;
   point.copy(mesh.position).project(camera);
   card.x=(1+point.x)*w/2;card.y=(1-point.y)*h/2;
   card.w=cardW*(selected&&pinned?scale:k*Math.cos(yaw));
   card.h=cardH*(selected&&pinned?scale:k*Math.cos(tilt));card.z=z;
   hit(b,card.x,card.y,card.w,card.h,selected?999:Math.round(500+z*1000));
  }
  for(const c of cards){
   const behind=(c.z<0&&Math.hypot(c.x-w/2,c.y-mid)<radius)||
    cards.some(o=>o.z>c.z&&Math.abs(c.x-o.x)<o.w*.46&&Math.abs(c.y-o.y)<o.h*.46);
   c.b.style.pointerEvents=behind&&c.b!==preview?'none':'';
  }
  renderer.render(scene,camera);
 }
 return {populate,clear,draw};
}
