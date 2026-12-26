// Luminous / Saphir-01. Same design portraits, normal projection, lighting and two-gap ring as the orbit viewer.
// One-based IDs follow Worlds/1.jpg through Worlds/11.jpg.
const Luminous=(()=>{
 const T=THREE;
 const ink=[null,...["#ff9848","#f7ad9e","#eec284","#a1d9fc","#abdfff","#c8d0da","#8ddbf8","#8babff","#CEB5FF","#FF9A50","#54DDC5"]];
 const ringTilt=.16;
 // Map the design portraits onto model-space normals. Use the well-lit hemisphere as a pigment sample.
const vert='varying vec3 localN,eyeN;void main(){localN=normal;eyeN=normalMatrix*normal;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}';
const frag=`
uniform sampler2D tex;uniform vec3 lightDir,tint;uniform float star,halo;
varying vec3 localN,eyeN;
void main(){
 vec3 n=normalize(localN),N=normalize(eyeN);
 float edge=1.-max(0.,N.z);
 vec2 uv=.5+vec2(.5625,1.)*vec2(n.x*.34-.055,n.y*.34+.05);
 if(halo>.5)uv=.5+vec2(.5625,1.)*vec2(n.x*.27-.054,n.y*.265+.052);
 vec3 base=texture2D(tex,uv).rgb;
 float sun=dot(N,normalize(lightDir));
 vec3 c=(base*.91+tint*.18)*(.14+.99*pow(max(0.,sun*.92+.18),.54));
 c+=tint*(.12+.5*smoothstep(-.32,.9,sun))*pow(edge,3.1);
 c+=tint*.36*pow(edge,12.);
 if(star>.5)c=texture2D(tex,.5+.331*n.xy).rgb*1.24+vec3(.15,.52,.82)*pow(edge,1.95);
 gl_FragColor=vec4(c,1.);
}`;

 function globe(id,image,geometry,refresh){
  const tex=new T.Texture(image);
  const upload=()=>{tex.needsUpdate=true;refresh()};
  if(image.complete&&image.naturalWidth)tex.needsUpdate=true;
  else image.addEventListener('load',upload,{once:true});
  tex.addEventListener('dispose',()=>image.removeEventListener('load',upload));
  const uniforms={
   tex:{value:tex},lightDir:{value:new T.Vector3(-6,1,4).normalize()},
   tint:{value:new T.Color(ink[id]).convertLinearToSRGB()},star:{value:0},halo:{value:+(id===4)}
  };
  return new T.Mesh(geometry,new T.ShaderMaterial({vertexShader:vert,fragmentShader:frag,uniforms}));
 }
 function haloRing(){
  const mat=new T.ShaderMaterial({transparent:true,side:T.DoubleSide,depthWrite:false,
    vertexShader:'varying vec2 plane;void main(){plane=position.xy;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
    fragmentShader:`varying vec2 plane;void main(){
     float r=length(plane);
     float a=.66+.09*sin(r*32.)+.065*cos(r*119.)+.04*sin(r*211.);
     a*=smoothstep(1.30,1.38,r)*(1.-smoothstep(2.35,2.42,r));
     a*=smoothstep(.017,.041,abs(r-2.01))*smoothstep(.008,.026,abs(r-1.67));
     gl_FragColor=vec4(mix(vec3(.46,.58,.72),vec3(.96,.88,.73),.5+.4*sin(15.*r))*a*1.42,a);
    }`});
  const ring=new T.Mesh(new T.RingGeometry(1.29,2.42,192),mat);
  ring.rotation.x=-Math.PI/2+ringTilt;ring.rotation.y=-.20;
  return ring;
 }
 return {ink,globe,haloRing};
})();
