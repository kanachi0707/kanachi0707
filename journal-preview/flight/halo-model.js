// Halo's design orbits. Time in story hours, lengths in Niva semi-major axes.
// Y is north. X toward -Z is positive longitude, the clock runs in the opposite direction.
const HaloDynamics=(()=>{
 const rad=Math.PI/180, tau=2*Math.PI;
 const elements=[
  // period, epoch phase, signed tilt, eccentricity, node, periapsis argument
  [36,8.06384,31.82019,.062,  53, 24],
  [72,0,       0,       0,     0,  0],
  [108,0,     -27,     .046, -41, 78],
  [144,168,    15,     .077, 115,-36],
  [216,-64,   -19,     .096,  19,132],
  [288,-139,   39,     .062, -78, 14]
 ].map(([period,phase,tilt,e,node,arg])=>{
  const cn=Math.cos(node*rad),sn=Math.sin(node*rad);
  const ca=Math.cos(arg*rad),sa=Math.sin(arg*rad);
  const ci=Math.cos(tilt*rad),si=Math.sin(tilt*rad);
  const axis=(x,y)=>[x*cn-y*ci*sn,y*si,-x*sn-y*ci*cn];
  return {period,phase,tilt,e,node,arg,a:(period/72)**(2/3),
   epoch:(12.5737-phase-node-arg)*rad,u:axis(ca,sa),v:axis(-sa,ca)};
 });
 function anomaly(k,hours){
  const {period,epoch,e}=elements[k];
  const M=epoch-tau*(hours%period)/period;
  let E=M;
  for(let n=0;n<4;n++)E-=(E-e*Math.sin(E)-M)/(1-e*Math.cos(E));
  return E;
 }
 function position(k,E,out,axis=elements[k].a){
  const {u,v,e}=elements[k];
  const x=axis*(Math.cos(E)-e),y=axis*Math.sqrt(1-e*e)*Math.sin(E);
  return out.set(x*u[0]+y*v[0],x*u[1]+y*v[1],x*u[2]+y*v[2]);
 }
 return {elements,anomaly,position};
})();
