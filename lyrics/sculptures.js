// Small kinetic sculptures for the lyrics reader. Y is up, the reader looks down -Z.
const sculpturePalettes={
 wheel:['#5375df','#ff894c','#fff0cc','#de425d'],
 carousel:['#9a4770','#f6ba58','#fff0c5','#d52248'],
 chime:['#48a7bd','#80f0ef','#ffe7ad','#ff6b53'],
 soda:['#1d9fd4','#8efbde','#eafaff','#244edd'],
 falcon:['#456ab5','#ff863c','#dcecff','#a44823'],
 cup:['#be677a','#f4b65f','#fff3d8','#8a4759'],
 armillary:['#697ccd','#ed9d46','#ffe8a4','#e36951'],
 iceworld:['#467ee7','#85e6ff','#effaff','#7653ce'],
 hourglass:['#9560bc','#eda94d','#fff3cf','#de7763'],
 fireworks:['#8543be','#ffbc55','#ffefb1','#eb3161']
};

function sculpture(T,root,form,dust){
 const {sin,cos,PI}=Math,turn=PI*2;
 const [blue,gold,ivory,red]=sculpturePalettes[form];
 const brass='#ffc472',ink='#182442';
 const v=(...p)=>new T.Vector3(...p);
 const group=(parent=root,x=0,y=0,z=0)=>{
  const g=new T.Group();parent.add(g);g.position.set(x,y,z);return g;
 };
 const body=group();
 function solid(parent,geometry,color,x=0,y=0,z=0,opacity=1){
  const mat=new T.MeshPhongMaterial({color,flatShading:true,shininess:42,specular:0x858697,
   side:T.DoubleSide,transparent:opacity<1,opacity,depthWrite:opacity===1});
  const m=new T.Mesh(geometry,mat);
  m.position.set(x,y,z);parent.add(m);return m;
 }
 function bead(parent,x,y,z,r,c,detail=1){
  return solid(parent,new T.IcosahedronGeometry(r,detail),c,x,y,z);
 }
 function rim(parent,r,y,t,c){
  const m=solid(parent,new T.TorusGeometry(r,t,6,64),c,0,y);
  m.rotation.x=PI/2;return m;
 }
 function post(parent,a,b,r,c,tip=r){
  const start=v(...a),end=v(...b),d=end.clone().sub(start);
  const m=solid(parent,new T.CylinderGeometry(tip,r,d.length(),8),c);
  m.position.lerpVectors(start,end,.5);
  m.quaternion.setFromUnitVectors(v(0,1,0),d.normalize());return m;
 }
 function profile(parent,points,c,alpha=1,sides=28){
  return solid(parent,new T.LatheGeometry(points.map(p=>new T.Vector2(...p)),sides),c,0,0,0,alpha);
 }
 function stroke(parent,points,c,width){
  const path=new T.CatmullRomCurve3(points.map(p=>v(...p)));
  return solid(parent,new T.TubeGeometry(path,40,width,6,false),c);
 }
 function lamp(parent,x,y,z,r,c){
  const m=bead(parent,x,y,z,r,c);
  m.material.emissive.set(c).multiplyScalar(.75);
  dust(parent,[v(x,y,z)],c,r*9,.95);
  return m;
 }
 function circle(parent,n,fn){
  for(let i=0;i<n;i++){
   const g=group(parent);g.rotation.y=i*turn/n;fn(g,i);
  }
 }
 let animate=()=>{};
 switch(form){
 case 'wheel':{
  // Offset the two hub flanges and cross alternate spokes.
  const wheel=group(body);wheel.rotation.x=PI/2;
  body.rotation.set(.13,-.49,-.23);
  rim(wheel,1.77,0,.135,ink);
  rim(wheel,1.63,0,.08,gold);
  for(const side of [-1,1]){
   rim(wheel,1.76,side*.125,.025,ivory);
   rim(wheel,.25,side*.24,.048,red);
  }
  post(wheel,[0,-.34,0],[0,.34,0],.16,ivory);
  circle(wheel,32,(g,i)=>{
   const a=i%2?1.13:-1.13;
   post(g,[.24*cos(a),i%4<2?.24:-.24,.24*sin(a)],[1.63,0,0],.013,i%2?ivory:brass);
   if(i%8===0)lamp(g,1.48,0,0,.065,gold);
  });
  animate=(t,p)=>{wheel.rotation.y=-t*.55-p*turn;body.rotation.y=-.48+.17*sin(t*.6)};
  break;
 }
 case 'carousel':{
  body.rotation.x=.14;
  profile(body,[[0,-1.4],[1.45,-1.4],[1.63,-1.27],[1.62,-1.12],[0,-1.12]],red);
  for(const h of [-1.34,-1.13,.79,.96])rim(body,h<0?1.59:1.69,h,.042,gold);
  post(body,[0,-1.1,0],[0,1.42,0],.19,gold);
  const horses=[];
  circle(body,12,(g,i)=>{
   const a=PI/12,r=1.75*cos(a),d=1.75*sin(a);
   const roof=new T.BufferGeometry().setFromPoints([v(r,.94,d),v(0,1.72,0),v(r,.94,-d),
    v(r,.94,d),v(r,.94,-d),v(r,.63,0)]);
   roof.computeVertexNormals();solid(g,roof,i%2?ivory:red);
   lamp(g,r,.67,0,.048,gold);
   if(i%2)return;
   post(g,[1.21,-1.12,0],[1.21,1.15,0],.026,gold);
   const horse=group(g,1.21,-.25,0);horses.push(horse);
   bead(horse,0,0,0,.22,ivory).scale.set(.59,.8,1.62);
   post(horse,[0,0,.2],[0,.31,.32],.14,ivory,.092);
   bead(horse,0,.3,.39,.113,ivory).scale.z=1.42;
   post(horse,[0,.35,.31],[0,.5,.31],.06,ivory,.006);
   post(horse,[0,.08,-.26],[0,-.25,-.56],.1,gold,.008);
   bead(horse,0,.12,-.04,.145,blue).scale.set(1,.64,1.18);
   for(const s of [-1,1]){
    post(horse,[0,-.06,s*.21],[0,-.32,s*.33],.068,ivory,.034);
    post(horse,[0,-.32,s*.33],[0,-.43,s*.33+.1],.037,gold);
   }
  });
  lamp(body,0,1.78,0,.11,gold);
  animate=(t,p)=>{body.rotation.y=t*.22+p*turn;horses.forEach((h,i)=>h.position.y=-.28+.15*sin(1.4*t+i*2))};
  break;
 }
 case 'chime':{
  const bell=group(body,0,.73);
  profile(bell,[[.92,-.55],[1.08,-.15],[1.06,.23],[.88,.57],[.51,.84],[.12,.94]],gold,.31);
  rim(bell,.92,-.55,.034,gold);
  rim(bell,1.077,-.12,.018,ivory);
  post(bell,[0,1.36,0],[0,-1.32,0],.016,brass);
  bead(bell,0,.95,0,.12,red);bead(bell,0,-.54,0,.15,brass);
  circle(bell,6,g=>{
   const petal=group(g,1.04,.08,0);petal.rotation.z=.22;
   for(let i=0;i<5;i++){
    const a=i*turn/5;
    const flower=bead(petal,0,.12*cos(a),.12*sin(a),.082,red);
    flower.scale.set(.32,1.38,.88);flower.rotation.x=a;
   }
   bead(petal,0,0,0,.065,ivory);
  });
  const slip=group(bell,0,-1.12,0);
  solid(slip,new T.BoxGeometry(.46,1.34,.02),gold,0,-.67);
  for(const y of [-.15,-.62,-1.09])solid(slip,new T.OctahedronGeometry(.13),ivory,0,y,.014).scale.z=.05;
  animate=(t,p)=>{bell.rotation.z=.12*sin(1.6*t)+.1;slip.rotation.z=.26*sin(1.6*t-.7);slip.rotation.y=.42*sin(t)+p*PI};
  break;
 }
 case 'soda':{
  body.rotation.z=-.31;
  profile(body,[[0,-1.91],[.54,-1.9],[.63,-1.79],[.63,-.26],[.47,.04],[.57,.43],[.52,.83],[.32,1.22],[.32,1.8]],gold,.34);
  profile(body,[[0,-1.77],[.57,-1.77],[.57,-.29],[0,-.29]],blue,.62);
  for(const [y,r] of [[-1.82,.6],[-1.68,.61],[-.28,.61],[.05,.46],[1.44,.32]])rim(body,r,y,.027,ivory);
  post(body,[0,1.54,0],[0,1.91,0],.425,red);
  rim(body,.41,1.79,.04,gold);
  circle(body,18,g=>post(g,[.425,1.56,0],[.425,1.73,0],.014,blue));
  const marble=bead(body,0,.45,0,.34,'#38d4ff',2);
  const bubbles=Array.from({length:24},(_,i)=>bead(body,.39*cos(i*4),0,.42*sin(i*4),.026+.02*(i%3),ivory,0));
  animate=(t,p)=>{body.rotation.z=-.31+.19*sin(t*.81+p*5);marble.position.x=.14*sin(t*1.3);
   bubbles.forEach((b,i)=>b.position.y=-1.69+(i*.371+t*.37)%1.3)};
  break;
 }
 case 'falcon':{
  // Swept wings with separate copper spars, nose and engine plumes.
  body.rotation.order='YXZ';
  for(const s of [-1,1]){
   const wing=group(body);wing.scale.x=s;
   const points=[[0,0,2.18],[.34,0,.62],[2.18,.24,-.79],[1.36,.18,-.66],[.43,0,-1.01],[0,.14,-1.43],[.34,.24,-.44],[0,.5,-.2],[.89,.99,-1.72]];
   for(const [a,b,c,col] of [[0,1,7,ivory],[1,2,6,blue],[2,3,6,ivory],[6,3,4,blue],[1,6,7,ink],[4,5,6,red],[6,5,7,blue],[4,6,8,blue],[6,7,8,ink],[0,1,5,ink]]){
    const panel=new T.BufferGeometry().setFromPoints([a,b,c].map(i=>v(...points[i])));
    panel.computeVertexNormals();solid(wing,panel,col);
   }
   for(const [a,b] of [[0,1],[1,2],[6,8],[2,6],[1,7]])post(wing,points[a],points[b],.022,gold);
   lamp(wing,.38,0,-1.04,.12,'#88eaff');
   post(wing,[.38,0,-1.08],[.45,0,-2.12],.08,'#83dcff',.002);
  }
  bead(body,0,.32,.22,.33,'#144165').scale.set(.69,.6,1.87);
  animate=(t,p)=>{body.rotation.set(.46+.09*sin(t*.8),-.54+.29*sin(.56*t)+p*turn,-.22+.12*sin(t))};
  break;
 }
 case 'cup':{
  body.rotation.x=.3;
  profile(body,[[0,-1.21],[.74,-1.21],[1.04,-.89],[1.24,-.21],[1.26,.45],[1.17,.45],[1.15,.26]],ivory);
  rim(body,1.22,.44,.047,brass);
  rim(body,1.24,.24,.023,red);
  profile(body,[[0,-1.36],[1.13,-1.36],[1.83,-1.18],[1.84,-1.12],[1.21,-1.24],[0,-1.24]],red);
  rim(body,1.83,-1.14,.037,brass);
  post(body,[0,.21,0],[0,.32,0],1.17,'#58251d');
  stroke(body,[[1.2,.25,0],[1.86,.31,0],[1.83,-.29,0],[1,-.79,0]],ivory,.105);
  circle(body,14,g=>{
   const diamond=solid(g,new T.OctahedronGeometry(.13),red,1.23,-.19,0);
   diamond.scale.set(.19,1.48,1);diamond.rotation.z=-.14;
  });
  for(let i=0;i<4;i++){
   const m=solid(body,new T.BoxGeometry(.28,.14,.25),ivory,.54*cos(i*1.7),.38,.54*sin(i*1.7));
   m.rotation.set(.1,i,.25);
  }
  const steam=[-1,0,1].map((s,i)=>{
   const g=group(body,.47*s,.44,.2*s);
   const wisp=stroke(g,[[0,0,0],[-.14,.41,0],[.08,.87,0],[0,1.17,0],[-.14,1.35,0]],ivory,.024);
   wisp.material.transparent=true;wisp.material.opacity=.63;g.scale.y=i===1?1:.75;return g;
  });
  animate=(t,p)=>steam.forEach((g,i)=>{g.rotation.y=t*.95+i;g.rotation.z=.13*sin(t+i+p*4)});
  break;
 }
 case 'armillary':{
  body.rotation.x=.29;
  lamp(body,0,0,0,.49,ivory);
  const orbits=[];
  for(let i=0;i<4;i++){
   const ring=group(body),r=1.07+i*.33;
   ring.rotation.set(.52+i*.31,.31+i*.62,.61+i*.97);
   rim(ring,r,0,i===3?.056:.026,i%2?gold:ivory);
   const spin=group(ring);orbits.push(spin);
   bead(spin,r,0,0,.125+i*.028,[red,blue,'#51d0e6',gold][i],2);
   if(i===3)circle(ring,36,(g,j)=>post(g,[r-.06,0,0],[r+(j%3?.035:.14),0,0],.014,ivory));
  }
  animate=(t,p)=>{orbits.forEach((g,i)=>g.rotation.y=i*2.37+(t*.62+turn*p)/(1+i*.6));body.rotation.y=t*.085};
  break;
 }
 case 'iceworld':{
  const planet=bead(body,0,0,0,1.18,ivory,4);
  const geo=planet.geometry,attr=geo.attributes.position,shades=[];
  for(let i=0;i<attr.count;i++){
   const x=attr.getX(i),y=attr.getY(i),z=attr.getZ(i);
   const vein=sin(y*6+x*2+sin(z*6))+sin(9*x+z*4)*.5+sin(z*21-x*2)*.15;
   const ice=new T.Color(blue).lerp(new T.Color(gold),.45+.26*vein);
   ice.lerp(new T.Color(ivory),Math.min(1,Math.max(0,Math.abs(y)-.55)*1.7));
   shades.push(ice.r,ice.g,ice.b);
  }
  geo.setAttribute('color',new T.Float32BufferAttribute(shades,3));planet.material.vertexColors=true;
  const belt=group(body);belt.rotation.set(.32,0,-.32);
  for(const r of [1.56,1.62,1.91,2.06])rim(belt,r,0,.012,gold);
  const flecks=Array.from({length:1200},(_,i)=>{
   const a=i*2.4,r=1.7+.18*sin(i*71.03);
   return v(r*cos(a),.054*sin(i),r*sin(a));
  });
  dust(belt,flecks,ivory,.055,.82);
  const moons=[];
  for(let i=0;i<6;i++){
   const moon=group(belt);moons.push(moon);
   bead(moon,1.68+.07*i,.13*cos(i),0,.079+.023*(i%3),i%2?ivory:gold);
  }
  animate=(t,p)=>{planet.rotation.y=t*.14+p*turn;moons.forEach((m,i)=>m.rotation.y=i*turn/6+t*.23+p*3)};
  break;
 }
 case 'hourglass':{
  body.rotation.z=-.11;
  const bulbs=[];
  for(const s of [-1,1]){
   const h=group(body);h.rotation.z=s===1?0:PI;
   profile(h,[[.064,0],[.12,.21],[.7,.83],[.83,1.22],[.83,1.46],[0,1.49]],'#cadfff',.21);
   rim(h,.85,1.46,.05,brass);
   post(h,[0,1.51,0],[0,1.65,0],1.07,red);
   rim(h,1.07,1.64,.042,gold);
   const sand=group(h,0,1.45);sand.rotation.z=PI;
   // The upper reservoir empties into a cone below the neck.
   profile(sand,s===1?[[.76,0],[.53,.3],[0,.57]]:[[0,0],[.73,0],[.56,.49],[.04,1.42],[0,1.42]],gold);
   bulbs.push(sand);
  }
  circle(body,3,g=>{
   post(g,[.98,-1.6,0],[.98,1.6,0],.045,brass);
   for(const y of [-1.34,1.34])bead(g,.98,y,0,.106,brass);
  });
  const stream=dust(body,Array.from({length:88},(_,i)=>v(.027*cos(i),-.014*i,.027*sin(i))),ivory,.045,.98);
  animate=(t,p)=>{
   body.rotation.y=.53+t*.16;
   const amount=.24+.6*p;
   bulbs[0].scale.y=amount;bulbs[1].scale.setScalar(Math.cbrt(1-amount));
   bulbs[1].position.y=1.44*bulbs[1].scale.y;
   stream.scale.y=(1.45-.57*amount)/1.218;
  };
  break;
 }
 case 'fireworks':{
  const bursts=[];
  for(const [x,y,z,r,c] of [[-.78,.43,-.26,1.33,red],[.92,.74,.1,1.01,gold],[.44,-.87,.46,.89,'#6eeaff']]){
   const burst=group(body,x,y,z);bursts.push(burst);
   const trails=[],heads=[];
   for(let i=0;i<83;i++){
    const a=i*2.4,dy=1-i/41,dx=Math.sqrt(1-dy*dy);
    for(let j=0;j<=24;j++){
     const f=.32+.68*j/24,d=f*r*(.83+.17*cos(i*19));
     const point=v(d*dx*cos(a),d*dy-.22*d*d,d*dx*sin(a));
     if(j===24)heads.push(point);else trails.push(point);
    }
   }
   dust(burst,trails,c,.084,.94);dust(burst,heads,ivory,.186,1);
   lamp(burst,0,0,0,.065,c);
  }
  animate=(t,p)=>bursts.forEach((g,i)=>{
   const age=(.28+i*.185+t*.22+p)%1;
   g.scale.setScalar(.14+.86*(1-(1-age)**4));
   g.rotation.y=t*.12;
   const fade=Math.min(1,age*8,4*(1-age));
   g.children[0].material.opacity=.94*fade;
   g.children[1].material.opacity=fade;
  });
  break;
 }
 }
 return animate;
}
