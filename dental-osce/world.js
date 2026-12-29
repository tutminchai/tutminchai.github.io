import {rackOn} from './rack.js'
import * as T from './vendor/three.module.js'
import {makePatient} from './patient.js'
import {makeJawSpace} from './jaw-space.js'
import {loadClinic} from './clinic3d.js'

const V=(...v)=>new T.Vector3(...v)
const frame=(x,y,z,a,b,c,fov)=>({pos:V(x,y,z),look:V(a,b,c),fov})
export const stations={
 lobby:frame(1.26,1.49,-2.36,-.40,1.14,-1.58,60),
 patient:frame(.074,1.345,-2.15,-.48,1.15,-1.66,52),
 study:frame(.105,1.45,-1.074,-.205,1.37,-.40,59),
 jaw:frame(1.076,1.398,-2.04,.435,1.343,-2.105,51),
 entry:frame(1.245,1.497,.125,-.42,1.02,-1.81,63)
}
export const anchors=[
 ['talk','病人問診',[-.41,1.40,-1.51],'patient'],
 ['monitor','X 光判讀',[-.22,1.37,-.24],'study'],
 ['syringe','器械台',[.34,1.12,-2.06],'jaw'],
 ['bulb','診療燈',[-.436,1.81,-1.771],'light']
]
export function walkable(x,z){
 if(x< -1.77||x>1.73||z< -3.01||z>1.28||z>=-.11&&x<.23)return false
 for(const [a,b,c,d] of [[-1.18,.08,-.67,0],[-1.96,-1.11,-1.37,0],[-1.29,-.18,-2.84,-1.32],[-.09,.59,-2.37,-1.76],[.55,1.68,-3.06,-2.47],[.17,.49,-3.02,-2.71]])
  if(x>a-.07&&x<b+.07&&z>c-.07&&z<d+.07)return false
 return Math.hypot(x+.27,z+.93)>.29&&Math.hypot(x-1.52,z+1.51)>.32
}
export function panel(width,height,src,basic=true){
 const tex=src?.isTexture?src:new T.CanvasTexture(src)
 tex.colorSpace=T.SRGBColorSpace;tex.anisotropy=4
 const material=new T.MeshBasicMaterial({map:tex,side:T.FrontSide,toneMapped:false,transparent:!basic})
 return new T.Mesh(new T.PlaneGeometry(width,height),material)
}
function solid(root,size,at,color){
 const m=new T.Mesh(new T.BoxGeometry(...size),new T.MeshStandardMaterial({color,roughness:.55}))
 root.add(m);m.position.set(...at);return m
}
export async function buildRoom(scene){
 const [clinic,xray]=await Promise.all([loadClinic(),new T.TextureLoader().loadAsync('./xray.png')])
 const hemi=new T.HemisphereLight(0xfffdf9,0xe0edff,2.05)
 const sun=new T.DirectionalLight(0xfff7e8,1.45);sun.position.set(3.4,4.8,-3.6)
 const bounce=new T.DirectionalLight(0xdbfaff,.55);bounce.position.set(-2,2,3)
 scene.background=new T.Color(0xe7f3f7);scene.add(hemi,sun,bounce,clinic)
 const patient=makePatient(), jaw=makeJawSpace()
 const rack=rackOn(jaw.root)
 const monitor=panel(.507,.291,xray);monitor.position.set(-.226,1.312,-.154);monitor.rotation.y=Math.PI;scene.add(monitor)
 const lamp=new T.SpotLight(0xfffae7,0,1.45,.54,.7,1.5)
 lamp.position.set(-.4,1.702,-1.79);lamp.target.position.set(-.43,1.17,-1.66)
 scene.add(lamp,lamp.target,patient.root,jaw.root)
 jaw.root.visible=false;jaw.root.position.set(.435,1.361,-2.105);jaw.root.rotation.y=1.47
 // The enlarged teaching monitor sits directly in front of the desk display.
 const study=new T.Group();study.position.set(-.205,1.37,-.40);study.rotation.y=2.709
 const screen=panel(.782,.428,xray);screen.position.y=.09
 study.add(screen);scene.add(study);study.visible=false
 solid(study,[.818,.65,.036],[0,0,-.022],0x152f3e)
 const marker=new T.Mesh(new T.RingGeometry(.013,.017,40),new T.MeshBasicMaterial({color:0x41ffe5}))
 marker.position.z=.004;screen.add(marker);marker.visible=false
 const outline=new T.Mesh(new T.RingGeometry(.011,.019,40),new T.MeshBasicMaterial({color:0x132635}));outline.position.z=-.001;marker.add(outline)
 const chart=document.createElement('canvas');chart.width=1224;chart.height=270
 const g=chart.getContext('2d')
 g.fillStyle='#eaf5f9';g.fillRect(0,0,1224,270)
 g.fillStyle='#12665f';g.fillRect(0,0,1224,68)
 g.textAlign='center';g.textBaseline='middle'
 ;[['牙位','12','11','21','22'],['變色','無','無','有','有'],['牙髓反應','有','有','無','無'],['敲診疼痛','無','無','有','有']].forEach((row,i)=>{
  g.font=(i?'500':'700')+' 42px sans-serif';g.fillStyle=i?'#112f44':'#fff'
  row.forEach((v,j)=>g.fillText(v,160+j*235,34+i*67))
 })
 const table=panel(.782,.173,chart);table.position.y=-.22;study.add(table)
 // Contact shadows at equipment bases soften the transition to the floor.
 const shade=document.createElement('canvas');shade.width=shade.height=128
 const sc=shade.getContext('2d'),gr=sc.createRadialGradient(64,64,0,64,64,64)
 gr.addColorStop(0,'#1e2b39b5');gr.addColorStop(.52,'#1e2b3950');gr.addColorStop(1,'#1e2b3900')
 sc.fillStyle=gr;sc.fillRect(0,0,128,128)
 for(const [x,z,w,d] of [[-.55,-1.9,1.42,2.4],[-.27,-.934,.82,.82],[1.52,-1.51,.76,.76],[-1.09,-1.97,.62,.76],[1.26,-2.76,1.86,1.26]]){
  const sh=panel(w,d,shade,false);sh.material.depthWrite=false;sh.rotation.x=-Math.PI/2;sh.position.set(x,.004,z);scene.add(sh)
 }
 return {clinic,patient,jaw,rack,lamp,screen,study,marker,
  display(data,station){
    study.visible=station==='study';jaw.root.visible=station==='jaw'
    marker.visible=!!data.point
    if(data.point){
     marker.position.set((data.point[0]/100-.5)*.782,(.5-data.point[1]/100)*.428,.005)
     marker.material.color.set(data.hit?0x45ffe7:0xffae7c)
    }
    if(jaw.root.visible){jaw.update(data.model,0);rack.update(data.model)}
  }
 }
}
