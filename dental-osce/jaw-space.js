import * as T from './vendor/three.module.js';
import { arch, instrument, jawContact, targetIndex } from './jaw.js?v=32';

const SCALE = .055;
const clamp = T.MathUtils.clamp;

// Bake a collection of rigidly connected pieces in the parent's local space.
// The two arches then cost two draw calls, regardless of how many teeth they hold.
function combine(parent, pieces, material) {
  const p=[], n=[], c=[], indices=[];
  const originalMaterials=new Set();
  for(const piece of pieces){
    const geom=piece.geometry;
    const {position,normal,color}=geom.attributes;
    const base=p.length/3;
    piece.updateMatrix();
    const nm=new T.Matrix3().getNormalMatrix(piece.matrix);
    const v=new T.Vector3();
    function copy(i){
      v.fromBufferAttribute(position,i).applyMatrix4(piece.matrix);p.push(v.x,v.y,v.z);
      v.fromBufferAttribute(normal,i).applyMatrix3(nm).normalize();n.push(v.x,v.y,v.z);
      if(color)c.push(color.getX(i),color.getY(i),color.getZ(i));
      else {const {r,g,b}=piece.material.color;c.push(r,g,b)}
    }
    // Keep the seams, cusp profiles and vertex shading of the detailed cast.
    // Thin only the uniformly spaced gum grid and the perimeter of each crown.
    const gum=position.count===281*61, tooth=position.count===57*12;
    if(gum||tooth){
      const x= gum?140:28, y=gum?30:11;
      for(let j=0;j<=y;j++)for(let i=0;i<=x;i++){
        copy(j*(gum?562:57)+2*i);
        if(i<x&&j<y){
          const a=base+j*(x+1)+i,b=a+x+1;
          indices.push(a,a+1,b,b,a+1,b+1);
        }
      }
    }else{
      for(let i=0;i<position.count;i++)copy(i);
      for(let i=0;i<geom.index.count;i++)indices.push(base+geom.index.getX(i));
    }
    parent.remove(piece);geom.dispose();
    originalMaterials.add(piece.material);
  }
  for(const original of originalMaterials)
    if(original!==material&&!parent.children.some(o=>o.material===original))original.dispose();
  const g=new T.BufferGeometry();
  for(const [name,values] of [['position',p],['normal',n],['color',c]])
    g.setAttribute(name,new T.Float32BufferAttribute(values,3));
  g.setIndex(indices);g.computeBoundingBox();g.computeBoundingSphere();
  const m=new T.Mesh(g,material);
  parent.add(m);return m;
}

function backing(){
  const shape=new T.Shape(), x=.47, y=.31, r=.045;
  shape.moveTo(-x+r,-y);shape.lineTo(x-r,-y);shape.quadraticCurveTo(x,-y,x,-y+r);
  shape.lineTo(x,y-r);shape.quadraticCurveTo(x,y,x-r,y);shape.lineTo(-x+r,y);
  shape.quadraticCurveTo(-x,y,-x,y-r);shape.lineTo(-x,-y+r);shape.quadraticCurveTo(-x,-y,-x+r,-y);
  const g=new T.ShapeGeometry(shape,8), colors=[];
  for(let i=0;i<g.attributes.position.count;i++){
    const h=(g.attributes.position.getY(i)+y)/(2*y);
    const tint=new T.Color(0x102937).lerp(new T.Color(0x315b6b),h);
    colors.push(tint.r,tint.g,tint.b);
  }
  g.setAttribute('color',new T.Float32BufferAttribute(colors,3));
  const card=new T.Mesh(g,new T.MeshBasicMaterial({vertexColors:true,toneMapped:false}));
  card.position.z=-.47;
  const trim=new T.LineLoop(new T.BufferGeometry().setFromPoints(shape.getPoints(12)),
    new T.LineBasicMaterial({color:0x89cdcd}));
  trim.position.z=.001;card.add(trim);
  return card;
}

function reticle(color){
  const node=new T.Group();
  for(const [r1,r2,tint] of [[.133,.223,0xffffff],[.148,.202,color]]){
    const disc=new T.Mesh(new T.RingGeometry(r1,r2,40),
      new T.MeshBasicMaterial({color:tint,side:T.DoubleSide,toneMapped:false,transparent:true,depthWrite:false}));
    disc.renderOrder=node.children.length+4;disc.material.forceSinglePass=true;node.add(disc);
  }
  node.visible=false;return node;
}

export function makeJawSpace(){
  const root=new T.Group();root.name='口腔操作模型';
  const spinner=new T.Group(), cast=new T.Group();
  root.add(spinner,backing());
  spinner.scale.setScalar(SCALE);spinner.position.z=-2*SCALE;
  cast.position.z=2;spinner.add(cast);
  spinner.rotation.order='YXZ';
  const porcelain=new T.MeshStandardMaterial({
    vertexColors:true,side:T.DoubleSide,roughness:.43,emissive:0x261413,emissiveIntensity:.36
  });
  const hits=[];
  function half(lower){
    const group=new T.Group();cast.add(group);
    arch(group,lower,[],porcelain,porcelain);
    const surface=combine(group,[...group.children],porcelain);
    surface.name=lower?'下顎':'上顎';hits.push(surface);return group;
  }
  half(false);const bottom=half(true);
  const syringe=instrument(cast);syringe.group.name='抽吸針筒';
  const ticks=syringe.group.children.filter(m=>m.geometry.type==='BoxGeometry');
  if(ticks.length)combine(syringe.group,ticks,new T.MeshStandardMaterial({vertexColors:true}));
  const target=jawContact(targetIndex), wrong=jawContact(-2);
  const tip=new T.Vector3(-1.23,-.16,1.22), preview=new T.Vector3(), rest=tip.clone();
  const neutral=new T.Quaternion().setFromEuler(new T.Euler(.51,0,-2.34,'ZXY')), attitude=neutral.clone();
  const guide=reticle(0x008988), site=reticle(0xdd4c32);
  cast.add(site,guide);guide.position.copy(target);
  guide.rotation.y=.23;guide.position.z+=.063;
  let cfg={},opened=true,drop=.39,amount=0,phase=0,aiming=false;
  const up=new T.Vector3(0,0,1),surfaceNormal=new T.Vector3(0,0,1);
  const lastRay=new T.Ray();let lastAim=-1;
  const local=new T.Vector3();
  function hitTest(raycaster){
    if(!root.visible||!raycaster)return;
    root.updateWorldMatrix(true,true);
    return raycaster.intersectObjects(hits,false)[0];
  }
  function hover(raycaster){
    if(!raycaster||!cfg.picked||cfg.aspirated||cfg.position==='correct'){
      aiming=false;lastAim=-1;return false;
    }
    if(lastAim>=0 && (phase-lastAim<.045 || lastRay.equals(raycaster.ray)))return aiming;
    lastAim=phase;lastRay.copy(raycaster.ray);
    const hit=hitTest(raycaster);aiming=!!hit;
    if(aiming){cast.worldToLocal(preview.copy(hit.point));preview.z+=.33}
    return aiming;
  }
  function select(raycaster){
    const hit=hitTest(raycaster);
    if(!hit)return false;
    if(!cfg.picked||cfg.aspirated)return true;
    cast.worldToLocal(local.copy(hit.point));
    const valid=hit.object===hits[0] && local.z>-.18 &&
      Math.abs(local.x-target.x)<.39 && local.y>target.y-.94 && local.y<target.y+.68;
    if(!valid){
      wrong.copy(local);
      surfaceNormal.copy(hit.face.normal).transformDirection(hit.object.parent.matrix);
      if(surfaceNormal.z<0)surfaceNormal.negate();
      site.position.copy(wrong).addScaledVector(surfaceNormal,.059);
      site.quaternion.setFromUnitVectors(up,surfaceNormal);
    }
    aiming=false;lastAim=-1;
    cfg.onTarget?.(valid);
    return true;
  }
  function update(state,dt=1/60){
    cfg=state||{};dt=clamp(dt,0,.1);phase+=dt;
    const gap=opened?.39:-.13;
    drop+=clamp(gap-drop,-2.5*dt,2.5*dt);
    bottom.position.set(0,-drop,-.25-drop*.12);
    const picked=!!cfg.picked, correct=cfg.position==='correct', invalid=cfg.position==='wrong';
    if(!picked||correct||cfg.aspirated){aiming=false;lastAim=-1}
    amount=cfg.aspirated?Math.min(1,amount+dt*.85):0;
    syringe.group.visible=picked;
    if(!picked){tip.copy(rest);attitude.copy(neutral)}
    else{
      const dest=aiming?preview:correct?target:invalid?wrong:rest;
      tip.lerp(dest,1-Math.exp(-dt*21));
      syringe.group.position.copy(tip);syringe.update(cfg.needle,amount);
      attitude.slerp(syringe.group.quaternion,1-Math.exp(-dt*17));
      syringe.group.quaternion.copy(attitude);
    }
    site.visible=picked&&!cfg.aspirated&&invalid;
    if(site.visible&&site.position.lengthSq()===0)site.position.copy(wrong).addScaledVector(up,.09);
    guide.visible=picked&&!cfg.aspirated&&(correct||!!cfg.guide);
    guide.scale.setScalar(correct?1:1.12+.14*Math.sin(phase*4.2));
  }
  function rotate(dx,dy){
    spinner.rotation.y=clamp(spinner.rotation.y+dx,-1,1);
    spinner.rotation.x=clamp(spinner.rotation.x+dy,-.68,.68);
    lastAim=-1;aiming=false;
  }
  function resetView(){spinner.rotation.set(0,0,0,'YXZ');lastAim=-1;aiming=false}
  function toggleMouth(){lastAim=-1;return opened=!opened}
  update({},0);
  return {root,update,select,hover,toggleMouth,resetView,rotate};
}
