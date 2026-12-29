import * as T from './vendor/three.module.js';
import {OrbitControls} from './vendor/OrbitControls.js';

// Local coordinates face the examiner. A positive contact lies to the viewer’s right.
const targetIndex=1;
const PI=Math.PI, {sin,cos,sqrt,abs,pow}=Math;
const angles=[0,.277,.508,.754,.995,1.218,1.506,1.799];
const gumDepth=[.45,.45,.46,.5,.55,.6,.65,.68];
function location(index){
  const k=abs(index),u=Math.sign(index)*angles[k];
  return new T.Vector3(3.62*sin(u),1.32-(k>1?.10:0),4.52*cos(u)-4.52+gumDepth[k]+.015);
}
function grid(nx,ny,sample){
  const verts=[], colors=[],faces=[];
  for(let j=0;j<=ny;j++)for(let i=0;i<=nx;i++){
    const [x,y,z,c]=sample(i/nx,j/ny);
    verts.push(x,y,z); colors.push(c.r,c.g,c.b);
    const a=(nx+1)*j+i,b=a+nx+1;
    if(i<nx&&j<ny)faces.push(a,a+1,b,b,a+1,b+1);
  }
  const geo=new T.BufferGeometry();
  geo.setAttribute('position',new T.Float32BufferAttribute(verts,3));
  geo.setAttribute('color',new T.Float32BufferAttribute(colors,3));
  geo.setIndex(faces);geo.computeVertexNormals();
  // Smooth the seam where the parameterized surface wraps around.
  const normals=geo.attributes.normal;
  const blend=(a,b)=>{
    const n=new T.Vector3().fromBufferAttribute(normals,a).add(new T.Vector3().fromBufferAttribute(normals,b)).normalize();
    normals.setXYZ(a,n.x,n.y,n.z);normals.setXYZ(b,n.x,n.y,n.z);
  };
  if(nx===56)for(let j=0;j<=ny;j++)blend(j*(nx+1),j*(nx+1)+nx);
  else for(let i=0;i<=nx;i++)blend(i,i+ny*(nx+1));
  return geo;
}
function add(parent, geo,material,x=0,y=0,z=0){
  const obj=new T.Mesh(geo,material);obj.position.set(x,y,z);parent.add(obj);return obj;
}
function arch(parent,isLower,hits,ivory,flesh){
  const offs=[.10,.20,.06,.19,.18,.13,.12];
  for(let idx=0;idx<7;idx++)for(const side of [-1,1]){
    const start=angles[idx],end=angles[idx+1],a=side*(start+end)*.5;
    const width=Math.hypot(3.62*(sin(end)-sin(start)),4.52*(cos(start)-cos(end)))*.508;
    const thick=[.357,.33,.41,.465,.47,.55,.55][idx],molar=idx>2;
    const affected=!isLower&&side===1&&idx<2; // Chart in the case script: 21, 22
    const h=[1.34,1.16,1.38,1.08,1.04,1.01,.98][idx];
    const toon=new T.Color(0xfffcef),dentin=new T.Color(0xe8c3a1);
    const rows=[
      [.001,.001,.02],[.5,.57,.006],[.82,.81,.015],[.948,.917,.053],
      [.99,.98,.135],[1,1,.32],[.974,1,.56],[.924,.96,.72],[.85,.89,.86],
      [.75,.77,1],[.6,.62,1.12],[.001,.001,1.24]
    ];
    const tooth=add(parent,grid(56,rows.length-1,(t,f)=>{
      const [w,d,v]=rows[Math.round(f*(rows.length-1))];
      const rounded=x=>Math.sign(x)*pow(abs(x),molar?.72:.59);
      let u=rounded(cos(t*2*PI)),r=rounded(sin(t*2*PI));
      const x=u*width*w;
      const cusp=molar?.115*(cos(2*PI*t*4)+1)*.42:idx===2?.26*abs(u):.026*u*u;
      const y=offs[idx]+v*h+(1-Math.min(1,v*2))*(cusp+(molar?.14*(1-d):0));
      const ridge=(molar?.05:.018)*sin(u*PI*2.5)**2*r;
      const z=(r-ridge)*thick*d+(idx<2?.13*(1-v)-.02:0)+.045*sin(PI*v);
      const c=toon.clone().lerp(dentin,.12+.62*pow(Math.min(1,v),3));
      c.multiplyScalar(1-.21*pow(abs(u),6)-.31*Math.max(-r,0)-.29*(idx/6)-.04*Math.max(0,v-.35));
      if(affected)c.lerp(new T.Color(0xb4a89d),.22);
      return [x,y,z,c];
    }),ivory,3.62*sin(a),0,4.52*cos(a)-4.52);
    tooth.rotation.y=Math.atan2(4.52*sin(a),3.62*cos(a));
    hits.push(tooth);
  }
  const dark=new T.Color(0x9f3049),base=new T.Color(0xf48d91),rose=new T.Color(0xe06072);
  const gum=add(parent,grid(280,60,(s,t)=>{
    let along=s*14-7,index=Math.min(6,Math.floor(abs(along))),fraction=abs(along)-index;
    const u=Math.sign(along)*(angles[index]*(1-fraction)+angles[index+1]*fraction);
    const v=2*PI*t,yt=sin(v),z=cos(v);
    const peak=sin(fraction*PI)**1.35;
    const rad=pow(abs(z),.73)*Math.sign(z);
    const arc=(gumDepth[index]*(1-fraction)+gumDepth[index+1]*fraction);
    const margin=.92+.29*peak-.03*index;
    const maxY=2.29-.024*index+.018*cos(2*u);
    const y=(maxY+margin)/2+Math.sign(yt)*pow(abs(yt),.58)*(maxY-margin)/2;
    const relief=(.067*peak+.005*cos(11*y))*Math.max(0,z);
    const dep=rad*arc+relief;
    const tint=base.clone().lerp(rose,.22+.24*(1-peak)+.33*Math.max(0,yt));
    tint.lerp(dark,(1-peak)*.19+.48*Math.max(-yt,0)+.4*Math.max(-z,0)+.18*index/6);
    return [(3.62+dep)*sin(u),y,(4.52+dep)*cos(u)-4.52,tint];
  }),flesh);hits.push(gum);
  // Rounded acrylic base and a recessed palate, as on a dental training cast.
  const baseM=new T.MeshStandardMaterial({color:0xcd5e71,roughness:.5});
  const plate=add(parent,new T.SphereGeometry(1,72,30),baseM,0,1.864,-3.51);
  plate.scale.set(3.49,.348,3.37);hits.push(plate);
  if(isLower){parent.scale.set(.925,-.89,.925); parent.position.z=-.22;}
}
function instrument(scene){
  const group=new T.Group();scene.add(group);
  const mat=(color,opt={})=>new T.MeshStandardMaterial({color,roughness:.3,...opt});
  const blue=mat(0x2688a9),aqua=mat(0xcce6ea),black=mat(0x173446),silver=mat(0xc6dce6,{metalness:.5}),fluid=mat(0xffbc1f,{emissive:0xb17106,emissiveIntensity:.35});
  const glaze=mat(0xafddeb,{transparent:true,opacity:.27,depthWrite:false,roughness:.12,side:T.DoubleSide});
  const rod=(r,y,length,m,r2=r)=>add(group,new T.CylinderGeometry(r2,r,length,40),m,0,y,0);
  const needle=rod(.018,.365,.73,silver);
  rod(.061,.764,.09,blue,.098);rod(.105,.913,.21,blue);rod(.108,1.048,.074,aqua);
  rod(.19,1.12,.09,aqua,.221);
  const barrel=rod(.224,1.98,1.64,glaze);barrel.renderOrder=2;
  rod(.23,2.81,.055,aqua);rod(.354,2.86,.06,aqua);
  const liquid=rod(.204,1.17,1,fluid);
  const plunger=rod(.082,1.97,1.87,aqua);
  const piston=rod(.208,1.23,.115,black);
  const ring=rod(.209,1.33,.046,blue);
  const handle=rod(.263,3.18,.108,blue);
  for(let i=0;i<=15;i++){
    const tick=add(group,new T.BoxGeometry(i%5?.09:.17,.012,.02),black,0,1.25+i*.093,.224);
    tick.rotation.y=0;
  }
  return {group,update(gauge,progress){
    const r=gauge===18?1:gauge===20?.75:.57;needle.scale.set(r,1,r);
    const amount=1.1*progress;
    liquid.visible=progress>.001;liquid.scale.y=amount;liquid.position.y=1.16+amount*.5;
    piston.position.y=1.215+amount;ring.position.y=1.3+amount;
    plunger.position.y=2.215+amount;handle.position.y=3.157+amount;
    group.scale.setScalar(.91);
    const direction=group.position.x>.12?2.34:-2.34;
    group.rotation.set(.51,0,direction,'ZXY');
  }};
}
export function mountJaw(el,options={}){
  const cfg={needle:null,picked:false,position:null,aspirated:false,guide:false,...options};
  const surface=document.createElement('div');
  surface.style.cssText='position:relative;width:100%;height:100%;overflow:hidden;background:radial-gradient(ellipse 35% 4% at 50% 94%,#36607925,transparent),radial-gradient(ellipse at 50% 36%,#ffffff 0%,#e6f1f6 70%,#d5e6ef 100%);touch-action:none;user-select:none';
  el.append(surface);
  let renderer;
  const canvas=document.createElement('canvas');
  try{
    const ctx=canvas.getContext('webgl2',{alpha:true,antialias:true,powerPreference:'low-power'});
    if(!ctx)return flat(surface,cfg);
    renderer=new T.WebGLRenderer({canvas,context:ctx,alpha:true,antialias:true});
  }
  catch{ return flat(surface,cfg); }
  renderer.setPixelRatio(Math.min(devicePixelRatio||1,2));
  renderer.setClearColor(0xffffff,0);
  canvas.style.cssText='display:block;width:100%;height:100%;touch-action:none;outline-offset:-4px';
  canvas.tabIndex=0;canvas.setAttribute('aria-label','牙齒模型，拖曳旋轉，左右鍵移動選點，Enter 鍵確認');
  surface.append(canvas);
  const scene=new T.Scene(),cam=new T.PerspectiveCamera(32,1,.1,88);
  const controls=new OrbitControls(cam,canvas);
  controls.enablePan=false;controls.enableDamping=false;
  controls.minPolarAngle=.78;controls.maxPolarAngle=2.43;
  controls.minAzimuthAngle=-1.18;controls.maxAzimuthAngle=1.18;
  const top=new T.Group(),bottom=new T.Group(),hits=[];
  scene.add(top,bottom);
  const ivory=new T.MeshPhysicalMaterial({vertexColors:true,side:T.DoubleSide,roughness:.36,clearcoat:.28,clearcoatRoughness:.23});
  const flesh=new T.MeshPhysicalMaterial({vertexColors:true,side:T.DoubleSide,roughness:.52,clearcoat:.25,clearcoatRoughness:.31});
  arch(top,false,hits,ivory,flesh);arch(bottom,true,hits,ivory,flesh);
  const gun=instrument(scene);
  scene.add(new T.HemisphereLight(0xfffaf5,0xf0e3f1,1.32));
  for (const [x,y,z,i,c] of [[-4,8,6,2.07,0xfff6e9],[6,-1,5,.77,0xd6edff],[4,6,-8,2,0xffffff]]){
    const light=new T.DirectionalLight(c,i);light.position.set(x,y,z);scene.add(light);
  }
  const point=add(scene,new T.RingGeometry(.108,.159,48),new T.MeshBasicMaterial({color:0x058d99,side:T.DoubleSide,depthTest:false,depthWrite:false,transparent:true}));
  const outline=add(point,new T.RingGeometry(.15,.189,48),new T.MeshBasicMaterial({color:0xffffff,side:T.DoubleSide,depthTest:false,depthWrite:false,transparent:true}));
  point.renderOrder=6;outline.renderOrder=5;
  const hint=point.clone();hint.material=point.material.clone();scene.add(hint);
  hint.position.copy(location(targetIndex));
  let opened=true,dropped=.39,filled=cfg.aspirated?1:0,wrong=new T.Vector3(-1.87,.9,.07);
  let dragTip=null,keyPos=null,raf=0,disposed=false,actual=0;
  const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
  function render(t){
    raf=0;if(disposed)return;
    const dt=reduced?1:Math.min(.05,Math.max(.008,(t-actual)*.001));actual=t;
    let dropGoal=opened?.39:-.13;
    dropped+=Math.sign(dropGoal-dropped)*Math.min(abs(dropGoal-dropped),dt*2.5);
    filled=cfg.aspirated?Math.min(1,filled+dt*.85):0;
    bottom.position.y=-dropped;bottom.position.z=-.25-dropped*.12;
    const target=cfg.position==='wrong'?wrong:location(targetIndex);
    gun.group.position.copy(dragTip||(cfg.position?target:new T.Vector3(-.55,-.06,1.12)));
    gun.group.visible=!!cfg.picked;gun.update(cfg.needle,filled);
    point.visible=!!cfg.picked&&!cfg.aspirated&&(!!cfg.position||cfg.guide||keyPos!==null);
    point.position.copy(keyPos!==null?location(keyPos):cfg.guide&&dragTip?location(targetIndex):target);
    point.quaternion.copy(cam.quaternion);point.material.color.set(keyPos!==null?0x2059b8:cfg.position==='wrong'&&!dragTip?0xcd5332:0x078793);
    hint.visible=point.visible&&cfg.guide&&cfg.position==='wrong'&&!dragTip;
    hint.quaternion.copy(cam.quaternion);
    renderer.render(scene,cam);
    if(abs(dropped-dropGoal)>.001||(cfg.aspirated&&filled<1))invalidate();
  }
  function invalidate(){if(!raf&&!disposed)raf=requestAnimationFrame(render);}
  function resetView(){
    const w=surface.clientWidth||700,h=surface.clientHeight||490;
    renderer.setSize(w,h,false);cam.aspect=w/h;cam.updateProjectionMatrix();
    const d=Math.max(6.17,8.1/cam.aspect)/(2*Math.tan(cam.fov*PI/360));
    controls.target.set(0,-.11,-2.38);cam.position.set(.08,.52,d);
    controls.minDistance=5;controls.maxDistance=Math.max(16,d*1.4);controls.update();invalidate();
  }
  const observer=new ResizeObserver(resetView);observer.observe(surface);
  const ray=new T.Raycaster();
  let start;
  function aim(e){
    const rect=canvas.getBoundingClientRect();
    const nx=(e.clientX-rect.left)/rect.width*2-1,ny=1-(e.clientY-rect.top)/rect.height*2;
    ray.setFromCamera({x:nx,y:ny},cam);
    return {rect,nx,ny};
  }
  canvas.addEventListener('pointerdown',e=>{
    start=e.isPrimary?[e.clientX,e.clientY]:null;
    if(!start||!cfg.picked||cfg.aspirated)return;
    aim(e);
    if(ray.intersectObject(gun.group,true).length){
      controls.enabled=false;canvas.setPointerCapture(e.pointerId);
      dragTip=gun.group.position.clone();canvas.style.cursor='grabbing';
    }
  },{capture:true});
  canvas.addEventListener('pointermove',e=>{
    if(!dragTip||!e.isPrimary||!start||Math.hypot(e.clientX-start[0],e.clientY-start[1])<6)return;
    aim(e);
    const hit=ray.intersectObjects(hits,false)[0];
    if(hit)dragTip.copy(hit.point);
    else ray.ray.intersectPlane(new T.Plane(new T.Vector3(0,0,1),-.8),dragTip);
    invalidate();
  });
  function release(){
    start=dragTip=null;controls.enabled=true;canvas.style.cursor=cfg.picked&&!cfg.aspirated?'crosshair':'grab';invalidate();
  }
  canvas.addEventListener('pointercancel',release);
  canvas.addEventListener('pointerup',e=>{
    const submit=start&&(dragTip||Math.hypot(e.clientX-start[0],e.clientY-start[1])<=7)&&!cfg.aspirated;
    release();if(!submit)return;
    keyPos=null;
    const {rect,nx,ny}=aim(e);
    const hit=ray.intersectObjects(hits,false)[0],ndc=location(targetIndex).project(cam);
    const dx=abs(ndc.x-nx)*rect.width*.5,dy=abs(ndc.y-ny)*rect.height*.5;
    const unit=rect.height/(2*Math.tan(PI*cam.fov/360)*cam.position.distanceTo(location(targetIndex)));
    const correct=dx<Math.max(15,unit*.37)&&dy<Math.max(22,unit*(ny<ndc.y?.94:.68));
    if(!hit&&!correct)return;
    if(!correct)wrong=hit.point.clone();
    cfg.onTarget?.(correct);invalidate();
  });
  canvas.addEventListener('keydown',e=>{
    if(cfg.aspirated||!cfg.picked)return;
    if(['ArrowLeft','ArrowRight'].includes(e.key)){
      keyPos=T.MathUtils.clamp((keyPos??0)+(e.key==='ArrowLeft'?-1:1),-3,3);
    }else if(e.key==='Enter'||e.key===' '){
      const k=keyPos??0;keyPos=null;
      if(k!==targetIndex)wrong=location(k);cfg.onTarget?.(k===targetIndex);
    }else return;
    invalidate();e.preventDefault();
  });
  function setState(patch){Object.assign(cfg,patch);canvas.style.cursor=cfg.picked&&!cfg.aspirated?'crosshair':'grab';invalidate();}
  controls.addEventListener('change',invalidate);resetView();setState({});
  return {setState,resetView,toggleMouth(){opened=!opened;invalidate();return opened;},destroy(){
    disposed=true;observer.disconnect();cancelAnimationFrame(raf);controls.dispose();
    scene.traverse(obj=>{obj.geometry?.dispose();obj.material?.dispose();});
    renderer.dispose();renderer.forceContextLoss();surface.remove();
  }};
}

// The same contacts are selectable without a GPU.
function flat(surface,cfg){
  let opened=true, wrong=[232,144], keyPos=null;
  const selected=[400+targetIndex*84,144];
  let crowns='';
  for(const side of [-1,1])for(let k=4;k>=0;k--){
    const bounds=[0,84,152,221,276,320];
    const x=side*(bounds[k]+bounds[k+1])/2,w=(bounds[k+1]-bounds[k])*.5;
    const h=[110,91,101,83,72][k];
    crowns+='<path transform="translate('+x+' '+[-6,-11,-10,-14,-15][k]+') scale('+w/40+' '+h/100+')" fill="url(#jaw-enamel)" stroke="#c6b1a3" stroke-width="1" d="M-39 -9 Q-44 -97 -17 -100 Q-2 -107 16 -100 Q45 -95 39 -9 Q38 1 33 1 Q0 '+(k===2?26:4)+' -33 1 Q-38 1 -39 -9Z"/>';
  }
  surface.innerHTML='<svg viewBox="0 0 800 530" xmlns="http://www.w3.org/2000/svg" style="width:100%;height:100%;cursor:crosshair;display:block" tabindex="0" aria-label="牙齒平面示意，點選牙齒位置，或使用左右鍵移動選點並按 Enter 鍵確認">'+
    '<defs><linearGradient id="jaw-enamel"><stop stop-color="#d2c2af"/><stop offset=".17" stop-color="#fbf8e9"/><stop offset=".54" stop-color="white"/><stop offset="1" stop-color="#dfd5c4"/></linearGradient>'+
    '<radialGradient id="jaw-gums" cx=".52" cy=".25" r=".77"><stop stop-color="#fca4a0"/><stop offset="1" stop-color="#c64e61"/></radialGradient>'+
    '<g id="jaw-row"><path fill="url(#jaw-gums)" d="M-321 -55Q-354 -174 -306 -192 Q0 -233 306 -192Q354 -174 321 -55 Q0 -30 -321 -55Z"/>'+crowns+'</g></defs>'+
    '<use href="#jaw-row" transform="translate(400 243)"/><use href="#jaw-row" data-low="1"/>'+
    '<g transform="translate(400 0)" fill="#796960" opacity=".13"><path d="M1 227 Q-3 130 24 127 Q38 120 58 127 Q89 132 82 227 Q82 238 73 238 H11 Q1 238 1 227Z"/><path d="M84 224 Q80 146 103 141 Q117 135 131 141 Q156 145 151 224 Q151 231 146 231 H90 Q84 231 84 224Z"/></g>'+
    '<g data-gun="1" stroke="#25566a" stroke-width="1.4"><path stroke="#476876" stroke-width="3" d="M0 0H63"/><path fill="#1092aa" d="M61 -5H83V5H61Z"/><rect x="82" y="-17" width="137" height="34" rx="3" fill="#e4f3fa"/><rect x="84" y="-15" width="0" height="30" data-yellow="1" fill="#fac32d" stroke="none"/>'+
    '<g data-piston="1"><path fill="#d6ebf8" d="M99 -6 H249V-22H256V22H249V6H99Z"/><rect x="86" y="-15" width="14" height="30" fill="#20495c"/></g><path stroke-width="5" d="M220 -26V26"/><path stroke-width="6" stroke-dasharray="1 8" d="M90 -13H217"/></g>'+
    '<circle data-hint="1" r="13" fill="#fff6" stroke-width="5" stroke="#00858b"/>'+
    '<circle data-choice="1" r="13" fill="#fff6" stroke-width="5"/></svg>';
  const root=surface.querySelector('svg'),part=name=>root.querySelector('[data-'+name+']');
  const to=(name,x,y,extra='')=>part(name).setAttribute('transform','translate('+x+' '+y+') '+extra);
  function show(){
    to('low',400,opened?298:234,'scale(.97 -.88)');
    const p=cfg.position==='wrong'?wrong:selected,showGun=!!cfg.picked,tip=cfg.position?p:[290,251];
    to('gun',...tip,'rotate('+(tip[0]>420?142:38)+')');
    part('gun').style.display=showGun?'':'none';
    to('choice',...(keyPos===null?p:[400+keyPos*84,144]));
    part('choice').setAttribute('stroke',keyPos!==null?'#2059b8':cfg.position==='wrong'?'#c3492e':'#00858b');
    part('choice').style.display=showGun&&(cfg.position||cfg.guide||keyPos!==null)&&!cfg.aspirated?'':'none';
    to('hint',...selected);part('hint').style.display=showGun&&cfg.guide&&cfg.position==='wrong'&&!cfg.aspirated?'':'none';
    to('piston',cfg.aspirated?96:0,0);part('yellow').setAttribute('width',cfg.aspirated?100:0);
  }
  root.addEventListener('click',e=>{
    if(cfg.aspirated)return;
    const p=new DOMPoint(e.clientX,e.clientY).matrixTransform(root.getScreenCTM().inverse());
    if(p.x<65||p.x>735||p.y<27||p.y>494)return;
    keyPos=null;wrong=[p.x,p.y];
    cfg.onTarget?.(abs(p.x-selected[0])<37&&abs(p.y-selected[1])<(p.y>selected[1]?80:60));show();
  });
  root.addEventListener('keydown',e=>{
    if(!cfg.picked||cfg.aspirated)return;
    if(['ArrowLeft','ArrowRight'].includes(e.key))keyPos=T.MathUtils.clamp((keyPos??0)+(e.key==='ArrowLeft'?-1:1),-3,3);
    else if(e.key==='Enter'||e.key===' '){
      const k=keyPos??0;keyPos=null;wrong=[400+k*84,144];cfg.onTarget?.(k===targetIndex);
    }else return;
    show();e.preventDefault();
  });
  show();
  return {setState(p){Object.assign(cfg,p);show();},toggleMouth(){opened=!opened;show();return opened;},resetView(){keyPos=null;show();},destroy(){surface.remove();}};
}

// Share the case's exact cast, contact and syringe with the immersive scene.
export { arch, instrument, location as jawContact, targetIndex };
