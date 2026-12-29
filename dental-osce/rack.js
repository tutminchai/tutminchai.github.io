import * as T from './vendor/three.module.js'
// The rack, its caps and the barrel are picked using the same world ray as
// the tooth surfaces. Selection stays synchronized with the assessment.
export function rackOn(parent){
 const root=new T.Group();parent.add(root)
 root.position.set(0,-.196,-.088)
 root.rotation.x=-.29
 const body=new T.Mesh(new T.BoxGeometry(.564,.099,.011),new T.MeshStandardMaterial({color:0xd3e8ed}))
 root.add(body)
 const paper=document.createElement('canvas');paper.width=1410;paper.height=240
 const ctx=paper.getContext('2d'),map=new T.CanvasTexture(paper)
 map.colorSpace=T.SRGBColorSpace;map.anisotropy=4
 const face=new T.Mesh(new T.PlaneGeometry(.56,.096),new T.MeshBasicMaterial({map}))
 face.position.z=.006;root.add(face)
 const mat=color=>new T.MeshStandardMaterial({color,roughness:.33})
 function rod(group,x,y,r,w,m){
  const part=new T.Mesh(new T.CylinderGeometry(r,r,w,12),m)
  part.rotation.z=Math.PI/2;part.position.set(x,y,.021);group.add(part)
 }
 const gauges=[18,20,22],silver=mat(0x84969e)
 for(let i=0;i<3;i++){
  const x=-.226+i*.108
  rod(root,x-.013,.019,.0027,.048,silver)
  rod(root,x+.019,.019,.011,.025,mat([0x168c9c,0xd59945,0x9b77b9][i]))
  rod(root,x+.032,.019,.013,.006,mat(0xb5ccd7))
 }
 const gun=new T.Group();root.add(gun)
 const ink=mat(0x18455c),aqua=mat(0x48a1b8)
 rod(gun,.086,.018,.0019,.057,silver);rod(gun,.125,.018,.007,.025,aqua)
 rod(gun,.17,.018,.014,.078,mat(0xcce9ec));rod(gun,.214,.018,.019,.007,aqua)
 rod(gun,.232,.018,.006,.032,silver);rod(gun,.25,.018,.018,.007,aqua)
 for(let i=0;i<5;i++)rod(gun,.145+i*.013,.018,.0145,.002,ink)
 let last=''
 function update(m){
  const signature=[m.picked,m.needle,m.aspirated,m.position,m.explained].join('-')
  if(signature===last)return;last=signature
  ctx.fillStyle='#dce9ed';ctx.fillRect(0,0,1410,240)
  ctx.textAlign='center';ctx.textBaseline='middle';ctx.font='bold 61px "Noto Sans TC",sans-serif'
  for(let i=0;i<4;i++){
   const on=i<3?m.needle===gauges[i]:m.picked
   ctx.fillStyle=on?'#06786f':'#f9fcff'
   ctx.beginPath();ctx.roundRect(9+i*272,8,i===3?574:256,224,21);ctx.fill()
   ctx.fillStyle=on?'#fff':'#103647'
   const txt=i<3?gauges[i]+' G':!m.picked?'拿起針筒':m.aspirated?'已完成':m.position==='correct'&&m.explained?'模擬抽吸':'放回針筒'
   ctx.fillText(txt,i===3?1112:137+i*272,i===3&&m.picked?123:169)
  }
  gun.visible=!m.picked;map.needsUpdate=true
 }
 function pick(ray,m,action,notify){
  const hit=ray.intersectObject(face,false)[0];if(!hit)return false
  const i=Math.floor(hit.uv.x*1410/272)
  if(m.aspirated)return true
  if(i<3)action('needle-'+gauges[i])
  else if(!m.needle)notify('請先選擇針頭規格。')
  else if(m.position==='correct'&&m.explained)action('fluid')
  else action('grab')
  return true
 }
 return {update,pick,distance(ray){return ray.intersectObject(face,false)[0]?.distance}}
}
