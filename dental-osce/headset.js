import * as T from './vendor/three.module.js'
import {makeBoard} from './xr-board.js?v=33'
import {stations,walkable} from './world.js?v=33'
const V=(...a)=>new T.Vector3(...a), up=V(0,1,0)
const heading=v=>Math.atan2(-v.x,-v.z)
const ahead=a=>V(-Math.sin(a),0,-Math.cos(a))
// The reference space remains local. The rig maps the tracked origin to each
// learning station, also for seated learners. Physical head movement stays 1:1.
export function headset({renderer,rig,scene,dispatch,clicked,room,reset,announce,data}){
 const xr=renderer.xr
 xr.enabled=true;xr.setReferenceSpaceType('local');xr.setFramebufferScaleFactor(.91)
 const ray=new T.Raycaster(),board=makeBoard(dispatch),hands=[]
 let moveTo=null,session=null,locked=false,busy=false,ready=false
 const track=V(),facing=V(),q=new T.Quaternion(),floor=new T.Plane(up,0)
 const dotGeo=new T.SphereGeometry(.006,10,8),dotMat=new T.MeshBasicMaterial({color:0x48ffe8,depthTest:false,transparent:true,depthWrite:false})
 const castPlane=new T.Plane(),normal=V(),sample=V()
 const beamGeo=new T.BufferGeometry().setFromPoints([V(),V(0,0,-1)])
 const beamMat=new T.LineBasicMaterial({color:0x65ffdb,transparent:true,opacity:.78,depthWrite:false,depthTest:false})
 board.mesh.visible=false;scene.add(board.mesh)
 function eye(){return track.clone().applyQuaternion(rig.quaternion).add(rig.position)}
 function yaw(){return heading(facing)+rig.rotation.y}
 function placeBoard(a=yaw()-.75){
  const d=ahead(a)
  board.mesh.position.copy(eye()).addScaledVector(d,.91)
  board.mesh.position.y-=.075
  board.mesh.rotation.set(-.075,a,0,'YXZ');board.mesh.updateMatrixWorld()
 }
 function teleport(pos,angle){
  rig.rotation.y=angle-heading(facing)
  rig.position.copy(pos).sub(track.clone().applyQuaternion(rig.quaternion))
  rig.updateMatrixWorld(true);placeBoard()
 }
 function point(hand){
  hand.getWorldPosition(ray.ray.origin)
  ray.ray.direction.set(0,0,-1).transformDirection(hand.matrixWorld)
  const b=ray.intersectObject(board.mesh,false)[0]
  const p=ray.ray.intersectPlane(floor,V())
  const f=p&&p.distanceTo(ray.ray.origin)<4&&walkable(p.x,p.z)?p:null
  return {b,f}
 }
 function select(hand){
  if(!ready)return
  const {b,f}=point(hand)
  if(b)return board.select(b.uv)
  if(clicked(ray))return
  if(f){f.y=eye().y;teleport(f,yaw())}
 }
 for(let i=0;i<2;i++){
  const hand=xr.getController(i),line=new T.Line(beamGeo,beamMat),dot=new T.Mesh(dotGeo,dotMat)
  line.renderOrder=221;dot.renderOrder=222
  hand.add(line,dot);rig.add(hand);hands.push({hand,dot,line})
  hand.addEventListener('select',()=>select(hand))
  hand.addEventListener('squeezestart',()=>{if(ready)placeBoard(yaw())})
  hand.visible=false
 }
 function walk(dt){
  for(const input of session?.inputSources||[]){
   const a=input.gamepad?.axes
   if(!a?.length)continue
   const x=a.at(-2)||0,y=a.at(-1)||0
   if(input.handedness==='right'){
    if(Math.abs(x)<.3)locked=false
    if(!locked&&Math.abs(x)>.69){teleport(eye(),yaw()-Math.sign(x)*Math.PI/6);locked=true}
   }else if(Math.hypot(x,y)>.26){
    const step=ahead(yaw()).multiplyScalar(-y*dt*.76).addScaledVector(ahead(yaw()-Math.PI/2),x*dt*.76)
    const p=eye().add(step)
    if(walkable(p.x,p.z)){rig.position.add(step);board.mesh.position.add(step)}
   }
  }
 }
 function frame(frame,dt){
  if(!session||!frame)return
  const pose=frame.getViewerPose(xr.getReferenceSpace());if(!pose)return
  const p=pose.transform
  track.copy(p.position);q.copy(p.orientation);facing.set(0,0,-1).applyQuaternion(q)
  if(moveTo){
   const st=stations[moveTo]
   teleport(st.pos,heading(st.look.clone().sub(st.pos)))
   moveTo=null;ready=true;board.mesh.visible=true
  }
  walk(dt);rig.updateMatrixWorld(true);board.tick(performance.now())
  let aiming=false
  for(const {hand,line,dot} of hands){
   if(!hand.visible)continue
   const {b,f}=point(hand)
   const near=room().study.visible&&ray.intersectObject(room().screen,false)[0]
   let depth=b?.distance||near?.distance
   if(!b&&room().jaw.root.visible){
    depth=room().rack.distance(ray)
    if(!depth){
     const target=room().jaw.root
     normal.set(0,0,1).applyQuaternion(target.quaternion)
     castPlane.setFromNormalAndCoplanarPoint(normal,target.position)
     if(ray.ray.intersectPlane(castPlane,sample)&&sample.distanceTo(target.position)<.31){
      depth=sample.distanceTo(ray.ray.origin)
      if(!aiming)aiming=room().jaw.hover(ray)
     }
    }
   }
   const d=depth||(f?f.distanceTo(ray.ray.origin):1.1)
   line.scale.z=d;dot.position.z=-d+.003
  }
  if(!aiming)room().jaw.hover(null)
 }
 async function enter(station){
  if(session||busy)return
  busy=true
  try{
   if(!navigator.xr)throw Error('unavailable')
   const vr=await navigator.xr.requestSession('immersive-vr',{optionalFeatures:['local-floor','hand-tracking']})
   session=vr;ready=false;moveTo=station
   vr.addEventListener('end',()=>{
    session=null;ready=false;moveTo=null;board.mesh.visible=false
    for(const {hand} of hands)hand.visible=false
    rig.position.set(0,0,0);rig.rotation.set(0,0,0)
    requestAnimationFrame(reset)
   },{once:true})
   await xr.setSession(vr)
   board.update(data())
  }catch(err){
   if(session)session.end().catch(()=>{})
   announce(err.name==='NotAllowedError'?'這次未取得 VR 權限。請允許瀏覽器存取頭戴裝置後重試。':'此瀏覽器無法啟動沉浸模式。請在支援 WebXR 的頭戴裝置瀏覽器開啟本網址。')
  }finally{busy=false}
 }
 return {enter,frame,get active(){return !!session},leave(){session?.end().catch(()=>{})},
  update(){if(session)board.update(data())},notify(msg){if(session)board.notify(msg)},
  focus(k){if(session)moveTo=k}}
}
