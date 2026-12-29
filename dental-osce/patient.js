import * as T from './vendor/three.module.js';

// All measurements below are in millimetres in chair coordinates. Local +Z faces the feet.
export function makePatient(){
 const V=(x=0,y=0,z=0)=>new T.Vector3(x,y,z), C=c=>new T.Color(c);
 const {sin,cos,sqrt,abs,exp,PI,max,min}=Math, TAU=2*PI;
 const root=new T.Group();root.name='標準病人';root.position.set(-.531,0,-1.68);root.rotation.y=PI+.087;root.scale.setScalar(.001);
 const part=(parent,x=0,y=0,z=0)=>{const g=new T.Group();g.position.set(x,y,z);parent.add(g);return g};
 const body=part(root), chest=part(root), head=part(root,0,1197,-76), eyes=part(head,0,-1,0), mouth=part(head,0,-55,0),lower=part(head);
 const skin=0xe9ac89, blush=0xcd795f,hair=0x302326,strand=0x443033,linen=0xd88c79,shade=0xb3655c,light=0xe9aa96,denim=0x354563,bib=0x78cdd0,ivory=0xf8f4ed,ink=0x372225;
 // One vertex-coloured draw per animated part, including trims.
 const groups=new Map();
 function add(p,g,c){
  if(!groups.has(p))groups.set(p,{pos:[],idx:[],clr:[],norm:[]});
  let {pos,idx,clr,norm}=groups.get(p),off=pos.length/3,a=g.attributes;
  const color=C(c);
  for(let i=0;i<a.position.count;i++){
   for(let [q,v] of [[pos,a.position],[norm,a.normal]])q.push(v.getX(i),v.getY(i),v.getZ(i));
   if(a.color)clr.push(a.color.getX(i),a.color.getY(i),a.color.getZ(i));else clr.push(color.r,color.g,color.b)
  }
  for(let i=0;i<g.index.count;i++)idx.push(off+g.index.getX(i));g.dispose()
 }
 function orb(p,c,x,y,z,a,b,d,rx=0,ry=0,rz=0,n=14){
  const g=new T.SphereGeometry(1,n,Math.max(6,n>>1));g.scale(a,b,d);g.rotateX(rx);g.rotateY(ry);g.rotateZ(rz);g.translate(x,y,z);add(p,g,c)
 }
 function patch(p,c,w,h,sample,reverse=false){
  const g=new T.BufferGeometry(),pts=[],colors=[],idx=[];
  for(let j=0;j<=h;j++)for(let i=0;i<=w;i++){
   const k=pts.length/3,[x,y,z,tint]=sample(i/w,j/h);
   pts.push(x,y,z);if(tint)colors.push(tint.r,tint.g,tint.b);
   if(i&&j){const a=k-w-2,b=a+1,d=k-1;reverse?idx.push(a,d,b,d,k,b):idx.push(a,b,d,d,b,k)}
  }
  g.setAttribute('position',new T.Float32BufferAttribute(pts,3));g.setIndex(idx);g.computeVertexNormals();
  if(colors.length)g.setAttribute('color',new T.Float32BufferAttribute(colors,3));add(p,g,c)
 }
 const clamp=t=>min(1,max(0,t));
 function interp(rows,x){
  let i=1;while(i<rows.length-1&&x>rows[i][0])i++;
  const a=rows[i-1],b=rows[i],u=rows[max(0,i-2)],v=rows[min(rows.length-1,i+1)],d=b[0]-a[0],t=clamp((x-a[0])/d);
  return a.slice(1).map((val,j)=>{j++;return val+(b[j]-val)*t*t*(3-2*t)+d*t*(1-t)*((1-t)*(b[j]-u[j])/(b[0]-u[0])-t*(v[j]-a[j])/(v[0]-a[0]))})
 }
 // Tapered tubes following smooth splines, with an optional oval section.
 function sweep(p,c,rows,n=12,m=8,ref=V(0,0,1),ratio=1){
  const path=new T.CatmullRomCurve3(rows.map(r=>V(...r))),rads=rows.map((r,i)=>[i/(rows.length-1),r[3]]);
  const rings=Array.from({length:n+1},(_,i)=>{
   const a=path.getPoint(i/n),d=path.getTangent(i/n),r=interp(rads,i/n)[0];
   const x=d.clone().cross(ref).normalize(),y=d.clone().cross(x).normalize();return [a,x,y,r]
  });
  patch(p,c,m,n,(s,t)=>{const [a,x,y,r]=rings[Math.round(t*n)];return a.clone().addScaledVector(x,r*cos(TAU*s)).addScaledVector(y,r*sin(TAU*s)*ratio).toArray()})
 }
 const sides=[-1,1],fade=(x,y,sx,sy)=>exp(-((x/sx)**2+(y/sy)**2));
 // Trousers and shoes follow the curve of the chair support.
 for(const k of sides){
  const leg=[[0,2,2,713],[28,55,46,713],[94,96,85,722],[190,91,80,729],[305,81,78,739],[428,71,75,748],[472,70,69,746],[510,68,64,730],[565,67,68,707],[635,68,71,692],[717,63,67,679],[793,55,58,665],[860,54,51,655],[876,52,49,653],[885,48,46,650]];
  patch(body,denim,26,47,(u,v)=>{
   const z=885*v,[a,b,h]=interp(leg,z),w=u*TAU;
   const crease=1+.011*sin(w*7+v*12)+.023*(fade(z-496,0,44,1)+fade(z-858,0,22,1))*sin(z*.255+sin(w)*4);
   return [k*(90-17*v)+a*cos(w)*crease,h+b*sin(w)*crease,z,C(denim).multiplyScalar(.91+.09*sin(w)+.055*cos(w*6))]});
  sweep(body,0x51617c,leg.map(([z,a,b,h])=>[k*(90-17*z/885+a*.995),h,z,1.45]),30,5,V(0,1,0));
  orb(body,0xede8e5,k*74,651,892,44,46,50);
  const shoe=part(root,k*77,630,954);shoe.rotation.z=-.13*k;
  orb(shoe,0x967661,0,58,34,51,116,15,0,0,0,20);
  orb(shoe,0xf6eee1,0,58,23,53,118,22,0,0,0,22);
  orb(shoe,0xe6ded5,0,55,-6,50,114,44,0,0,0,22);
  orb(shoe,0xd8cbc2,0,43,-36,29,60,18);
  for(let j=0;j<5;j++)for(const i of sides)sweep(shoe,ivory,[[i*28,78-j*11,-43,2.6],[0,74-j*11,-55,2.6],[-i*28,69-j*11,-45,2.6]],5,6);
 }
 orb(body,denim,0,713,111,181,79,124,0,0,0,30);
 const torso=[[708,174,113,102],[742,184,129,105],[770,182,125,103],[813,159,112,87],[858,144,102,67],[920,161,115,35],[971,168,119,6],[1021,177,98,-14],[1045,160,78,-24],[1060,123,66,-32],[1080,59,49,-40]];
 patch(chest,linen,44,36,(u,v)=>{
  const y=708+372*v,[a,b,z]=interp(torso,y),w=u*TAU-PI,r=1+.012*sin(w*11+y*.019)+.023*sin(y*.19+6*cos(w))*fade(y-812,0,77,1);
  const x=a*sin(w)*r,front=cos(w);
  return [x,y,z+(b+22*max(0,-front)*fade(y-920,0,105,1))*front*r,C(front>.65&&abs(x)<65?ivory:linen).multiplyScalar(.85+.15*front+.07*sin(w*13+y*.017))]});
 for(const k of sides){
  sweep(chest,light,[[k*67,739,227,5],[k*67,775,216,6],[k*68,835,177,4],[k*71,928,128,4],[k*80,1015,71,4]],23,7);
  // Sleeves on either side, forearms folded across the lap.
  const sleeve=[[k*121,1032,-17,27],[k*163,996,-3,59],[k*187,928,48,56],[k*204,848,96,53],[k*220,826,131,51],[k*206,822,187,50],[k*165,846,238,45],[k*111,858,269,39],[k*99,858,275,36]];
  sweep(body,linen,sleeve,38,22,V(0,1,-1));
  sweep(body,shade,[[k*126,855,262,39],[k*112,858,269,40],[k*94,858,279,38],[k*91,858,281,35]],9,18,V(0,1,0));
  sweep(body,light,[[k*120,856,265,40],[k*117,857,267,40]],3,16,V(0,1,0));
  const hand=part(root,96*k,845+k*10,285);hand.rotation.y=(.44+k*.06)*k;hand.rotation.x=.1;hand.rotation.z=.12+k*.14;
  orb(hand,skin,-k*29,-2,0,58,23,36);
  for(let j=0;j<4;j++){
   const z=-20+j*14,len=[106,120,114,95][j],y=2-j*1.1;
   sweep(hand,skin,[[-k*45,y,z,10],[-k*71,y,z,9],[-k*(len-9),y-7,z+5,7],[-k*len,y-12,z+6,4],[-k*(len+2),y-13,z+6,.3]],10,8,V(0,0,1));
   orb(hand,0xf6c0ab,-k*(len-6),y-2,z+6,7,1.7,4,0,0,.46*k)
  }
  sweep(hand,skin,[[-k*10,4,-21,13],[-k*30,11,-33,12],[-k*55,13,-41,9],[-k*68,10,-42,7],[-k*73,8,-42,.4]],14,9);
 }
 // Neck and contoured disposable bib with contrast binding and metal clips.
 patch(chest,skin,28,10,(u,v)=>{const y=1044+119*v,w=u*TAU,r=44+10*(1-v)**5;return [r*sin(w),y,-33-38*v+r*cos(w),C(skin).multiplyScalar(.82-.21*v)]});
 const drape=(u,v)=>{
  const y=845+218*v+9*u*u+(v**10)*(36*u*u-28),x=u*(131-40*v**3-13*(1-v)**8);
  const [a,b,z]=interp(torso,y);return [x,y,z+b*sqrt(max(.0,1-(x/a)**2))+15+1.7*cos(17*u+v*3)+.9*sin(33*v+u)]};
 patch(chest,bib,34,32,(s,t)=>{const u=s*2-1;return [...drape(u,t),C(bib).multiplyScalar(.93+.052*cos(17*u+t*3)+.02*sin(t*63))]});
 for(const k of sides){
  sweep(chest,0xc2edeb,Array.from({length:16},(_,i)=>[...drape(k,i/15),2]),22,6,V(1,0,0));
  const [x,y,z]=drape(k*.86,.92);
  sweep(chest,0x657d85,[[x,y,z,2],[k*96,1053,41,2.4],[k*78,1073,-22,2],[k*58,1077,-73,1]],14,7,V(1,0,0));
  orb(chest,0xb5c4c6,x,y,z+4,7,15,4,-.52,0,k*.34);
  orb(chest,0x566d72,x,y,z+8,3,3,2)
 }
 for(const v of [0,.045,.075,1])sweep(chest,0xc3ebe7,Array.from({length:15},(_,i)=>[...drape(i/7-1,v),1.3]),25,6,V(0,1,0));
 // Cheeks, bridge, brow and chin are continuous with the facial surface.
 const profile=[[-100,1,1,46],[-96,19,22,38],[-89,34,37,30],[-74,49,54,18],[-54,59,68,6],[-28,67,79,-2],[-10,69,80,-6],[18,71,84,-6],[43,71,84,-7],[68,66,77,-11],[92,54,59,-13],[105,34,41,-14],[115,1,1,-16]];
 function contour(x,y){
  const X=abs(x);
  return 6*fade(X-38,y+26,21,17)-6*fade(X-30,y,21,11)+3.7*fade(X-31,y-17,23,9)
   +10*fade(x,y+14,8,25)+14*fade(x,y+30,10,9)+6*fade(X-11,y+33,5,5)
   +3*fade(x,y+54,22,13)+4*fade(x,y+84,18,11)-1.5*fade(x,y+69,17,6);
 }
 function surf(x,y){
  const [a,b,z]=interp(profile,y),u=max(0,1-(x/a)**2);
  return z+b*u**.403+contour(x,y)*min(1,u*5)
 }
 patch(head,skin,86,64,(u,v)=>{
  const y=-100+215*v,[a,b,z]=interp(profile,y),w=(u-.5)*TAU,x=a*sin(w),f=cos(w),X=abs(x);
  const tone=C(skin).lerp(C(0xe68071),.36*fade(X-40,y+29,24,19)+.17*fade(x,y+32,13,12)).lerp(C(0x954f45),.23*fade(X-30,y-2,23,10)).multiplyScalar(.97+.03*f-.12*fade(x,y+61,29,7));
  return [x,y,f>0?surf(x,y):z+b*f,tone]});
 for(const k of sides){
  orb(head,skin,k*69,-19,0,12,22,12,-.17,0,-k*.1);
  orb(head,blush,k*75,-17,7,6,14,6);
  orb(head,0xffe4c1,k*72,-38,11,4.5,5,4.5);
  orb(head,0x874a43,k*8,-35,surf(k*8,-35),3.2,1.4,1.5,0,k*.45,-k*.12);
  // A curved sclera narrows toward both canthi. The lid, pupil and highlights blink together.
  const eyePt=(u,v)=>{
   const x=k*(30+u*15.5),y=1.4*u+(v-.43)*11.5*(1-u*u),z=surf(x,y-1)+1.3+3.3*(1-u*u);
   return [x,y,z]};
  patch(eyes,0xfff5e9,32,14,(s,t)=>{
   const u=s*2-1,[x,y,z]=eyePt(u,t),r=Math.hypot(x-30*k+1,y-.1);
   const tone=r<4.2?C(0x1d1720):r<6.6?C(y<0?0x794632:0x533021):r<7.5?C(ink):C(0xfff7ef).multiplyScalar(.95-.26*t*t);
   return [x,y,z,tone]
  },k<0);
  for(const [v,c,r] of [[1,ink,1.25],[0,0xa35b51,.51],[1.37,0xac6a58,.74]]){
   const rows=Array.from({length:15},(_,i)=>{const u=i/7-1,[x,y,z]=eyePt(u,v);return [x,y,z+.29,r*(.27+.88*(1-u*u)**.4)]});
   sweep(eyes,c,rows,19,5)
  }
  const [a,b,d]=eyePt(-k*.19,.62);orb(eyes,0xffffff,a,b,d+1,1.46,1.39,1.02);
  orb(eyes,0xffe1cd,k*30+2,-2,eyePt(.08,.28)[2]+1,.64,.64,.64);
  patch(head,hair,20,4,(s,v)=>{
   const x=k*(12+s*41),y=17.6+5.3*sin(s*PI)-s*4+(v-.5)*(5.2-4.6*s*s)*(.4+.6*sin(PI*s)**.3);
   return [x,y,surf(x,y)+1.4+sin(v*PI)]},k<0)
 }
 // Move the lower lip and mouth opening independently of the upper lip.
 const lip=(u)=>-55+1.6*(u**2)-.6*exp(-u*u*24);
 patch(mouth,0x54232c,26,6,(s,v)=>{
  const u=2*s-1,x=u*23,y=lip(u)-v*(1-u*u)*11;
  return [x,y+55,surf(x,y)+1.6,C(v>.14&&v<.52&&abs(u)<.79?0xf8e3d9:0x652b35)]},true);
 for(const k of sides)patch(k>0?head:lower,k>0?0xb35054:0xd97172,34,8,(s,v)=>{
  const u=2*s-1,x=u*23.5,y=lip(u)+k*v*(1-u*u)*(k>0?5.6-1.2*cos(4*PI*u):6.3);
  return [x,y,surf(x,y)+1.5+(1-u*u)*(2+2.2*sin(v*PI)),C(k>0?0xb45354:0xd7746d).multiplyScalar(.73+.28*sin(v*PI*.8))]
 },k<0);
 // Chestnut bob, with a side part and hand-combed highlights.
 orb(head,hair,0,-20,-59,82,119,56,-.09,0,0,26);
 patch(head,hair,64,23,(s,t)=>{
  const u=(s-.5)*TAU,a=.08+(.99+1.95*clamp((abs(u-.035)-.38)/1.05)-.12*cos(u*3.6))*t;
  const width=1+.05*t*sin(u*5);
  return [83*sin(u)*sin(a)*width,122*cos(a),-14+105*cos(u)*sin(a),C(hair).multiplyScalar(.97+.18*sin(s*128+t*1.9))]});
 orb(head,hair,0,52,-20,80,76,85,-.07,0,0,36);
 for(const k of sides){
  const lock=[[k*40,71,-14,26],[k*63,30,-19,32],[k*71,-35,-24,26],[k*75,-91,-11,24],[k*73,-122,-4,17],[k*59,-148,5,1]];
  sweep(head,hair,lock,21,12,V(0,0,1),2.1);
  for(let i=0;i<7;i++){
   const w=i/6,side=k>0?1:0;
   const row=[[-23+w*5,76+w*28,62-30*w,3], [k*(22+w*4)-16,68+26*w,76-17*w,10],
    [k*(48-13*(1-side)+9*w),51+w*24,65-15*w,10],[k*(62+10*w),31+14*w,42-w*18,10],
    [k*(75+9*w),-19,28-w*28,7],[k*(75+9*w),-69,38-w*22,6],[k*(70+9*w),-117,29-w*9,4],[k*(58+9*w),-140+12*w,15,0]];
   sweep(head,i%3===0?0x39292b:hair,row,24,8);
   sweep(head,i%2===0?strand:0x533637,row.map(([x,y,z,r])=>[x+k*2,y,z+r,r*.083]),23,4)
  }
 }
 const mat=new T.MeshStandardMaterial({vertexColors:true,roughness:.76,side:T.DoubleSide});
 groups.forEach(({pos,idx,clr,norm},parent)=>{
  const g=new T.BufferGeometry();
  for(const [key,a] of [['position',pos],['color',clr],['normal',norm]])g.setAttribute(key,new T.Float32BufferAttribute(a,3));
  g.setIndex(idx);const mesh=new T.Mesh(g,mat);mesh.receiveShadow=true;mesh.castShadow=true;parent.add(mesh)
 });
 groups.clear();
 let speaking=0;
 function update(t,talking,relieved){
  const breath=sin(t*1.75);
  chest.position.y=1.3*breath;chest.position.z=.92*breath;
  head.rotation.set(-.19+.014*sin(t*1.47)+(talking?.018*sin(t*7):0),-.683+.029*sin(t*.93),-.035+.026*sin(t*1.24)+(relieved?.043:0),'YXZ');
  head.position.y=1197+.9*breath;
  eyes.scale.y=1-.962*exp(-1*(((t+2.25)%4.2-2.1)/.088)**2);
  speaking+=(Number(Boolean(talking))-speaking)*.24;
  const open=.001+speaking*(.55+.29*sin(t*16)+.16*sin(t*23))**1.1;
  mouth.visible=open>.1;mouth.scale.y=open;lower.position.y=-open*9.7;lower.position.z=-open*1.3;
  lower.scale.x=relieved?1.045:1
 }
 update(0,false,false);
 const face=head.localToWorld(V(0,-12,84));
 return {root,face,update}
}
