import * as T from './vendor/three.module.js'
import {buildRoom,stations,anchors,walkable} from './world.js?v=33'
import {headset} from './headset.js?v=33'
import {cpuRenderer} from './cpu.js'
import {stages,marks} from './case.js'

const $=q=>document.querySelector(q),V=(...v)=>new T.Vector3(...v),clamp=T.MathUtils.clamp
const glyph=(d,s=21)=>'<svg aria-hidden="true" width="'+s+'" height="'+s+'" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="1.85"><path d="'+d+'"/></svg>'
const extra={
 vr:'M6 5h12c2 0 3 1 3.5 3l1 7a3 3 0 0 1-3 3.5H16l-3-3a1.5 1.5 0 0 0-2 0l-3 3H4.5A3 3 0 0 1 1.5 15l1-7C3 6 4 5 6 5ZM7 11.5h1m8 0h1',
 menu:'M4 6h16M4 12h16M4 18h16',
 pan:'M2 6q10 5 20 0v12q-10-5-20 0V6zm8 6h4',
 move:'M12 2v20m-3-3 3 3 3-3m-6-14 3-3 3 3M2 12h20m-3-3 3 3-3 3M5 9l-3 3 3 3',
 back:'M20 12H4m7-7-7 7 7 7',
 entry:'M4 4h12v16H4V4Zm9 8h.1M18 6h2v14h-2'
}
export function createSpace({icon,action,toast,mark,toClassic}){
 const scene=new T.Scene(),rig=new T.Group(),camera=new T.PerspectiveCamera(60,1,.021,18),ray=new T.Raycaster()
 const host=document.createElement('div');host.id='space';document.body.prepend(host)
 const pic=(key,n=20)=>extra[key]?glyph(extra[key],n):icon(key,n)
 const control=(k,sym,label,cls='',text=false)=>'<button data-v="'+k+'" class="'+cls+'" title="'+label+'" aria-label="'+label+'">'+pic(sym)+(text?label:'')+'</button>'
 const chip=(k,sym,label)=>control(k,sym,label,'frost',true)
 host.innerHTML='<div id="port"><canvas aria-label="可環顧與移動的牙科 3D 模擬診間" tabindex="0"></canvas></div>'+
 '<div class="chrome"><button data-v="lobby" class="vrlogo frost"><b>'+pic('tooth',24)+'</b><strong>牙科互動診間</strong><em>WEB VR</em></button>'+
 '<div class="bar"><strong class="time" hidden></strong>'+control('sound','sound','關閉病人語音')+control('help','help','操作說明','optional')+control('full','full','全螢幕','optional')+'<span class="divide"></span>'+control('vr','vr','進入 VR','headset',true)+control('menu','menu','診間選單')+'</div></div>'+
 '<div class="dock"><button class="tutorial frost" data-v="dismiss">'+pic('move',17)+'<span>拖曳環顧・搖桿移動・點選標記開始</span>'+pic('close',15)+'</button><div class="navrow" aria-label="六個模擬場次"></div></div>'+
 '<div class="move" title="拖曳搖桿移動，也可用 WASD"><i></i></div>'+
 '<div class="viewbox">'+chip('entry','entry','入口')+chip('lobby','pan','全景')+'</div>'+
 '<div class="captionbar" hidden>'+control('replay','sound','重播病人語音')+'<span role="status"></span></div>'+
 '<div class="subtools" hidden></div><small class="flatnote" hidden>3D 相容模式</small>'+
 '<div class="wait"><section>'+pic('tooth',50)+'<b>正在載入 3D 牙科診間</b><progress></progress><span>準備診療椅、病人與器械台</span></section></div>'
 let canvas=$('#port canvas'),renderer,room,xr,cpu=false,shown=false,ready=false,entered=false,d,station='lobby',running=false
 let zoom=1,w=0,h=0,motion=null,lastTime=0,lastCPU=0,movingAt=0,swallow=false,speechUntil=0,closed=false
 const keys=new Set(),stick={x:0,z:0},touch=new Map()
 const pins=anchors.map(([k,label,p,key],i)=>{
  const el=document.createElement('button');el.className='pin'+(!i?' mainpin':'');el.dataset.v=key
  el.innerHTML=pic(k,18)+'<span>'+label+'</span>';host.append(el)
  return {el,pos:V(...p),key}
 })
 const virtual=$('#space .move')
 const view=$('#port')
 camera.rotation.order='YXZ';rig.add(camera);scene.add(rig)
 const active=()=>station!=='lobby'&&station!=='entry'
 function msg(t){if(xr?.active)xr.notify(t);else toast(t)}
 function updateTime(t){
  if(!d)return;d.remaining=t
  $('.time').hidden=!d.exam;$('.time').textContent=d.exam?t:''
  xr?.update()
 }
 function renderTask(){
  const task=$('#task')
  if(!task||!d)return
  if(!task.querySelector('.vrclose')){
   const close=document.createElement('button');close.className='vrclose square';close.innerHTML=pic('close')
   close.title='收起任務，返回全景';close.setAttribute('aria-label',close.title);close.onclick=()=>go('lobby')
   task.querySelector('.tasktop').append(close)
  }
  $('.captionbar').hidden=station!=='patient'
  $('.captionbar span').textContent=d.patient;$('.captionbar span').scrollTop=0
  const subs=$('.subtools')
  subs.hidden=station!=='study'&&station!=='jaw'
  subs.innerHTML=station==='study'?chip('focus','target','對準螢幕')+chip('zoom','zoom','檢視原圖'):
    station==='jaw'?chip('mouth','tooth',closed?'張口':'閉口')+chip('resetJaw','reset','模型復位')+chip('focus','target','就位'):''
  $('.navrow').innerHTML=stages.map((label,i)=>control('stage-'+i,d.completed[i]?'check':marks[i],label,
    (d.stage===i?'on ':'')+(d.completed[i]?'done ':'')+(d.exam&&d.stage!==i?'locked':''),true)).join('')
  const audio=host.querySelector('[data-v=sound]');audio.innerHTML=pic(d.sound?'sound':'mute');audio.title=d.sound?'關閉病人語音':'開啟病人語音';audio.setAttribute('aria-label',audio.title)
  updateTime(d.remaining);room?.display(d,station)
 }
 function clearInput(){
  keys.clear();touch.clear();stick.x=stick.z=0;virtual.firstElementChild.style.transform=''
 }
 function displayPins(){
  const seen=[]
  for(const {el,pos} of pins){
   if(active()||!ready||xr?.active){el.hidden=true;continue}
   const p=pos.clone().project(camera)
   let x=(p.x+1)*w/2,y=(1-p.y)*h/2-36
   const mobile=w<650
   const tw=el.offsetWidth||103
   if(p.z<0||p.z>1||x<-(mobile?75:20)||x>w+20||y<49||y>h-65){
    el.hidden=true;continue
   }
   x=clamp(x,tw/2+10,w-tw/2-10)
   if(seen.some(([a,b])=>Math.abs(x-a)<(mobile?104:116)&&Math.abs(y-b)<53)){
    y+=60
    if(seen.some(([a,b])=>Math.abs(x-a)<104&&Math.abs(y-b)<48)){el.hidden=true;continue}
   }
   seen.push([x,y]);el.hidden=false;el.style.left=x+'px';el.style.top=y+'px'
  }
 }
 function resize(){
  if(!shown||!renderer||xr?.active)return
  w=Math.max(1,view.clientWidth);h=Math.max(1,view.clientHeight)
  camera.aspect=w/h
  if(!cpu)renderer.setSize(w,h,false)
  project();displayPins()
 }
 function project(){
  let base=stations[station].fov,angle=({study:34,jaw:30,lobby:24,entry:26,patient:20})[station]
  if(h<470&&active())base+=7
  camera.fov=Math.max(base,T.MathUtils.radToDeg(2*Math.atan(Math.tan(T.MathUtils.degToRad(angle))/camera.aspect)))
  camera.zoom=zoom;camera.updateProjectionMatrix()
 }
 function go(next,instant=false){
  const prev=station
  station=next;zoom=1;motion=null;clearInput()
  document.body.classList.toggle('doing',active())
  if(room&&d){
   if(next==='jaw'&&prev!=='jaw'){room.jaw.resetView();if(closed){room.jaw.toggleMouth();closed=false}}
   room.display(d,next)
  }
  renderTask()
  if(xr?.active){motion=null;xr.focus(next);return}
  resize()
  const st=stations[next],q=new T.Quaternion().setFromRotationMatrix(new T.Matrix4().lookAt(st.pos,st.look,V(0,1,0)))
  // Long movements use a short fade so a transition never travels through equipment.
  if(ready&&!instant&&prev!==next&&!matchMedia('(prefers-reduced-motion: reduce)').matches){
   view.animate?.([{opacity:.34},{opacity:1}],{duration:360,easing:'ease-out'})
  }
  camera.position.copy(st.pos);camera.quaternion.copy(q);camera.updateMatrixWorld(true);displayPins()
  if($('#task'))$('#task').scrollTop=0
 }
 const subject=()=>d.screen==='study'?'study':d.screen==='jaw'?'jaw':'patient'
 function update(data,focus=false){
  const newCase=d?.id!==data.id
  if(d?.patient!==data.patient&&d)speechUntil=performance.now()+Math.min(6400,data.patient.length*180)
  const changed=d?.screen!==data.screen||d?.stage!==data.stage
  d=data
  if(newCase||focus){
   const which=newCase&&!entered&&!data.exam&&data.stage===0&&!data.completed[0]?'lobby':subject()
   entered=true;go(which,newCase)
  }else if(changed&&active())go(subject())
  else renderTask()
 }
 function draw(t,frame){
  if(!ready||!shown||!d)return
  const vr=xr?.active
  if(!vr&&(document.hidden||cpu&&t-lastCPU<48))return
  const dt=clamp((t-lastTime)*.001,0,cpu?.155:.06);lastTime=t
  if(vr)xr.frame(frame,dt)
  else{
   if(!$('#modal').open){
    const x=stick.x+Number(keys.has('KeyD'))-Number(keys.has('KeyA'))
    const z=stick.z+Number(keys.has('KeyS'))-Number(keys.has('KeyW'))
    const r=Number(keys.has('ArrowLeft'))-Number(keys.has('ArrowRight'))
    const u=Number(keys.has('ArrowUp'))-Number(keys.has('ArrowDown'))
    if(r||u)turnBy(r*dt*1.32,u*dt*1.15)
    if(x||z)move(x,z,dt)
    if(motion){
     camera.position.lerp(motion,1-Math.exp(-dt*6))
     if(camera.position.distanceTo(motion)<.009)motion=null
     movingAt=t
    }
   }
   camera.updateMatrixWorld(true);displayPins()
   if(cpu){
    const pixels=t-movingAt<260?195000:720000
    const scale=Math.min(1.4,Math.sqrt(pixels/(w*h)))
    renderer.setSize(w*scale,h*scale);lastCPU=t
   }
  }
  room.patient.update(t/1000,!!(d.sound&&(window.speechSynthesis?.speaking||t<speechUntil)),d.relieved)
  if(room.jaw.root.visible)room.jaw.update(d.model,dt)
  renderer.render(scene,camera)
 }
 const animate=t=>{if(!running)return;draw(t);requestAnimationFrame(animate)}
 function run(){
  if(!ready||!shown||running)return
  running=true;resize()
  if(cpu)requestAnimationFrame(animate)
  else renderer.setAnimationLoop(draw)
 }
 function fallback(msg){
  const wrap=$('#space .wait');wrap.hidden=false
  wrap.innerHTML='<section>'+pic('tooth',47)+'<b>診間尚未載入完成</b><p style="color:#dcedf0">'+msg+'</p><button data-v="retry">重新載入</button><button data-v="classic">開啟平面教材</button></section>'
 }
 async function init(){
  try{
   try{
    const context=canvas.getContext('webgl2',{alpha:false,antialias:true,powerPreference:'high-performance'})
    if(!context)throw Error('No WebGL 2')
    renderer=new T.WebGLRenderer({canvas,context,antialias:true,alpha:false})
    renderer.setPixelRatio(Math.min(window.devicePixelRatio||1,1.65))
    canvas.addEventListener('webglcontextlost',e=>{e.preventDefault();fallback('3D 顯示連線中斷，請重新載入。')})
   }catch{
    const fresh=canvas.cloneNode();canvas.replaceWith(fresh);canvas=fresh
    cpu=true;renderer=cpuRenderer(canvas);$('.flatnote').hidden=false
   }
   room=await buildRoom(scene)
   if(!cpu)xr=headset({renderer,rig,scene,dispatch,clicked,room:()=>room,data:()=>d,
    announce:msg,reset:()=>{if(shown)go(station,true)}})
   ready=true
   if(shown){go(station,true);draw(performance.now())}
   $('#space .wait').hidden=true;run()
  }catch(err){console.error('3D clinic',err);fallback('請確認網路連線或更新瀏覽器再試。')}
 }
 function hide(){
  shown=false;clearInput();motion=null;xr?.leave();running=false
  if(!cpu)renderer?.setAnimationLoop(null)
  document.body.classList.remove('doing')
 }
 function show(){shown=true;run()}
 function dispatch(k){
  if(k==='retry')return location.reload()
  if(k==='classic')return toClassic()
  if(!ready)return
  if(k==='exit')return xr?.leave()
  if(k==='menu'){clearInput();return action('menu')}
  if(k==='left'||k==='right'){room.jaw.rotate(k==='left'?-.28:.28,0);return}
  if(k==='resetJaw'){room.jaw.resetView();go('jaw');return}
  if(k==='mouth'){closed=!room.jaw.toggleMouth();renderTask();return}
  if(k==='lobby'||k==='entry')return go(k)
  if(k==='focus')return go(subject())
  if(k==='patient'){
   if(d.stage===2&&d.screen==='study'&&d.hit&&d.completed[2])return action('returnPatient')
   if(d.screen==='room')return go('patient')
   return action('stage-0')
  }
  if(k==='study'||k==='jaw'){
   if(d.exam&&d.stage!==(k==='study'?2:4))return msg('計時測驗請依照場次順序操作。')
   return action(k==='study'?'images':'tray')
  }
  if(k==='light'){
   room.lamp.intensity=room.lamp.intensity?0:.42
   pins[3].el.querySelector('span').textContent=room.lamp.intensity?'關閉燈光':'診療燈'
   return msg(room.lamp.intensity?'已開啟診療燈':'已關閉診療燈')
  }
  if(k==='vr'){
   if(!xr||!navigator.xr)return showVRInfo()
   return xr.enter(station)
  }
  if(k==='full'){
   if(document.fullscreenElement)return document.exitFullscreen()
   if(document.documentElement.requestFullscreen)return document.documentElement.requestFullscreen().catch(()=>msg('此瀏覽器無法全螢幕顯示。'))
   return msg('此裝置可橫向使用。')
  }
  if(k==='dismiss'){$('.tutorial').hidden=true;return}
  if(k.startsWith('stage-')&&d.exam){
    if(+k.slice(6)===d.stage)return go(subject())
    return msg('測驗進行中，請先完成當前場次。')
  }
  if(k==='next'&&d.stage===5&&xr?.active&&!d.completed.every(Boolean))return msg('尚有場次未完成，請用上方場次列返回補做。')
  if(k==='replay')speechUntil=performance.now()+Math.min(6800,d.patient.length*160)
  action(k)
 }
 function showVRInfo(){
  const modal=$('#modal')
  modal.innerHTML='<div class="modhead"><h2 id="modtitle">進入沉浸式 VR</h2><button class="square" aria-label="關閉" data-do="close">'+pic('close')+'</button></div><div class="modbody"><p>目前裝置可在畫面上操作 3D 診間。若要用頭戴裝置，請在支援 WebXR 的瀏覽器開啟同一個網址，再選「進入 VR」。</p><p class="notice" style="overflow-wrap:anywhere"></p><p>用控制器光束指向病人、器械或任務板，按下扳機選取。按側握鍵可將任務板移到面前。</p><button class="primary wide gap" data-do="close">繼續使用 3D 診間</button></div>'
  modal.querySelector('.notice').textContent=location.origin+location.pathname
  modal.showModal()
 }
 host.addEventListener('click',e=>{const el=e.target.closest('[data-v]');if(el)dispatch(el.dataset.v)})
 new ResizeObserver(resize).observe(view)


 function turnBy(x,y){
  camera.rotation.y+=x;camera.rotation.x=clamp(camera.rotation.x+y,-1.32,1.34);movingAt=performance.now()
 }
 function move(x,z,dt){
  motion=null;const v=V(x,0,z).applyAxisAngle(V(0,1,0),camera.rotation.y).multiplyScalar(dt*.89/Math.max(1,Math.hypot(x,z)))
  const p=camera.position
  if(walkable(p.x+v.x,p.z))p.x+=v.x
  if(walkable(p.x,p.z+v.z))p.z+=v.z
  movingAt=performance.now()
 }
 function clickFloor(r){
  const dest=r.ray.intersectPlane(new T.Plane(V(0,1,0),0),V())
  if(!dest||!walkable(dest.x,dest.z))return
  dest.y=camera.position.y
  // Reject travel through the chair or trolley, including on long taps.
  const v=V();for(let i=1;i<=36;i++){
   v.lerpVectors(camera.position,dest,i/36)
   if(!walkable(v.x,v.z))return
  }
  motion=dest
 }
 function clicked(r){
  if(!ready||!shown)return false
  if(room.study.visible){
   const hit=r.intersectObject(room.screen,false)[0]
   if(hit){
    const pt=hit.uv;mark((343+pt.x*180)/10.24,(183+(1-pt.y)*238)/5.60);return true
   }
   if(r.intersectObject(room.study,true).length)return true
  }
  if(room.jaw.root.visible){
   if(room.rack.pick(r,d.model,action,msg))return true
   if(room.jaw.select(r)){
    if(!d.model.picked&&!d.model.aspirated)msg('請先選擇規格並拿起針筒。')
    return true
   }
   if(r.intersectObject(room.jaw.root,true).length)return true
  }
  const boxes=[
   ['patient',[-.73,.77,-1.96],[-.26,1.35,-1.43]],
   ['study',[-.50,1.14,-.20],[.06,1.51,-.09]],
   ['study',[-1.08,1.35,-2.27],[-.48,1.7,-2.15]],
   ['jaw',[-.065,.79,-2.37],[.56,1.14,-1.76]],
   ['light',[-.62,1.68,-1.93],[-.256,1.87,-1.60]]
  ]
  const hits=boxes.map(([key,a,b])=>[key,r.ray.intersectBox(new T.Box3(V(...a),V(...b)),V())])
   .filter(([,p])=>p&&r.ray.origin.distanceTo(p)<4)
   .sort((a,b)=>a[1].distanceToSquared(r.ray.origin)-b[1].distanceToSquared(r.ray.origin))
  if(hits.length){
   const key=hits[0][0]
   if(key==='patient'&&station==='patient')dispatch('replay')
   else dispatch(key)
   return true
  }
  return false
 }
 function aim(e){
  const r=canvas.getBoundingClientRect()
  camera.updateMatrixWorld()
  ray.setFromCamera({x:(e.clientX-r.left)*2/r.width-1,y:1-(e.clientY-r.top)*2/r.height},camera)
  return ray
 }
 function magnify(delta){zoom=clamp(zoom*delta,.7,2.55);project();movingAt=performance.now()}
 let pinch=0
 function span(){
  const [a,b]=[...touch.values()];return Math.hypot(a.x-b.x,a.y-b.y)
 }
 view.addEventListener('pointerdown',e=>{
  if(!ready||e.button>0)return
  motion=null;view.setPointerCapture(e.pointerId)
  touch.set(e.pointerId,{x:e.clientX,y:e.clientY,ox:e.clientX,oy:e.clientY,turnJaw:station==='jaw'&&aim(e).intersectObject(room.jaw.root,true).length>0})
  if(touch.size===2){pinch=span();swallow=true}else if(touch.size===1)swallow=false
 })
 view.addEventListener('pointermove',e=>{
  const p=touch.get(e.pointerId)
  if(!p){
   if(room?.jaw.root.visible&&d.model.picked&&e.pointerType==='mouse')room.jaw.hover(aim(e))
   return
  }
  const dx=e.clientX-p.x,dy=e.clientY-p.y;p.x=e.clientX;p.y=e.clientY
  if(touch.size>1){const a=span();if(pinch>4&&a>4)magnify(a/pinch);pinch=a;return}
  if(Math.hypot(p.x-p.ox,p.y-p.oy)>5)swallow=true
  if(!swallow)return
  if(p.turnJaw)room.jaw.rotate(dx*.008,dy*.007)
  else turnBy(dx*.0038/zoom,dy*.0038/zoom)
  if(!active())$('.tutorial').hidden=true
 })
 view.addEventListener('pointerup',e=>{
  const p=touch.get(e.pointerId);touch.delete(e.pointerId)
  if(!p||swallow||Math.hypot(e.clientX-p.ox,e.clientY-p.oy)>7)return
  if(!clicked(aim(e)))clickFloor(ray)
 })
 view.addEventListener('pointercancel',e=>touch.delete(e.pointerId))
 view.addEventListener('pointerleave',()=>room?.jaw.hover(null))
 view.addEventListener('wheel',e=>{e.preventDefault();magnify(Math.exp(-clamp(e.deltaY,-140,140)*.0016))},{passive:false})
 function joystick(e){
  const r=virtual.getBoundingClientRect(),dx=e.clientX-r.left-r.width/2,dz=e.clientY-r.top-r.height/2
  const scale=Math.max(1,Math.hypot(dx,dz)/(r.width*.315))
  stick.x=dx/(scale*r.width*.315);stick.z=dz/(scale*r.width*.315)
  virtual.firstElementChild.style.transform='translate('+dx/scale+'px,'+dz/scale+'px)'
 }
 virtual.addEventListener('pointerdown',e=>{
  virtual.setPointerCapture(e.pointerId);$('.tutorial').hidden=true;joystick(e)
 })
 virtual.addEventListener('pointermove',e=>{if(virtual.hasPointerCapture(e.pointerId))joystick(e)})
 virtual.addEventListener('lostpointercapture',clearInput)
 virtual.addEventListener('pointerup',clearInput)
 window.addEventListener('blur',clearInput)
 window.addEventListener('keydown',e=>{
  if(!shown||!ready||$('#modal').open||e.altKey||e.ctrlKey||e.metaKey)return
  if(e.code==='Escape'&&active()){go('lobby');return}
  if(!/^(Key[WASD]|Arrow(Up|Down|Left|Right))$/.test(e.code))return
  e.preventDefault();keys.add(e.code);$('.tutorial').hidden=true
 })
 window.addEventListener('keyup',e=>keys.delete(e.code))
 init()
 return {show,hide,update,setTime:updateTime}
}
