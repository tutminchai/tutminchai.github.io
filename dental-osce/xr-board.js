import * as T from './vendor/three.module.js'
import {panel} from './world.js?v=33'
import {plans} from './case.js'

const W=940,H=1280
// This is a world-space canvas plane. No browser overlay is needed in a headset.
export function makeBoard(dispatch){
 const c=document.createElement('canvas');c.width=W;c.height=H
 const g=c.getContext('2d'),mesh=panel(.61,.61*H/W,c,false),map=mesh.material.map
 map.generateMipmaps=false;map.minFilter=T.LinearFilter
 mesh.renderOrder=220;mesh.material.depthTest=false;mesh.material.depthWrite=false
 const white='#f6fbff',dark='#102b39',mint='#7ef6d7'
 let boxes=[],data,detail=null,notice='',page=0,last='',until=0
 function box(x,y,w,h,bg,r=20){
  g.fillStyle=bg;g.beginPath();g.roundRect(x,y,w,h,r);g.fill()
 }
 function font(n,bold=false){g.font=(bold?'700 ':'500 ')+n+'px "Noto Sans TC","Microsoft JhengHei",sans-serif';g.textBaseline='middle';g.textAlign='left'}
 function lines(t,w,n,limit=4){
  font(n);let a=['']
  for(const ch of String(t||'')){
   if(g.measureText(a.at(-1)+ch).width>w||ch==='\n')a.push('')
   if(ch!=='\n')a[a.length-1]+=ch
  }
  if(a.length>limit){a.length=limit;a[limit-1]=a[limit-1].slice(0,-1)+'…'}
  return a
 }
 function label(t,x,y,n=32,color=white,bold=false,max=880){font(n,bold);g.fillStyle=color;g.fillText(String(t),x,y,max)}
 function button(x,y,w,h,title,key,style='normal',size=31){
  const bg=style==='main'?mint:style==='on'?'#087e77':style==='idle'?'#253e48':'#294958'
  box(x,y,w,h,bg,15)
  if(key)boxes.push({x,y,w,h,key})
  let arr=Array.isArray(title)?title:[title]
  for(let i=0;i<arr.length;i++)label(arr[i],x+17,y+h/2+(i-(arr.length-1)/2)*(size+10),size,style==='main'?dark:style==='idle'?'#8fa7b1':white,style==='main',w-34)
 }
 function paint(){
  if(!data)return
  const s=data,area=document.querySelector('#task')
  if(!area)return
  const timer=s.exam?s.remaining:'練習'
  boxes=[];g.clearRect(0,0,W,H);box(0,0,W,H,'#0d2737f9',32)
  label((s.stage+1)+' / 6   '+s.stageName,32,62,43,white,true,415)
  label(timer,452,62,32,mint,false,121)
  button(590,23,143,75,'重播','replay')
  button(745,23,164,75,'離開 VR','exit')
  for(let i=0;i<6;i++){
    const locked=s.exam&&i!==s.stage
    button(30+i*148,117,138,75,(i+1)+' '+['初診','病史','判讀','決策','抽吸','衛教'][i],locked?null:'stage-'+i,i===s.stage?'main':locked?'idle':s.completed[i]?'on':'normal',28)
  }
  let y=231
  for(const t of lines('病人　'+s.patient,874,32,3)){label(t,32,y,32,mint);y+=42}
  y+=10
  const q=area.querySelector('.question')?.textContent
  const info=notice||s.feedback||s.hint||(s.screen==='study'?(s.hit?'已標記暗區。':s.point?'請重新標記暗區。':'用光束點選 X 光片上的異常位置。'):area.querySelector('.note')?.textContent)||area.querySelector('.brief,.notice')?.textContent
  if(detail!=null){
    const [title,desc,benefit,limit]=plans[detail]
    label(title,32,y+25,42,white,true);y+=98
    for(const t of [desc,benefit,limit,s.duration?.[detail]||'療程時間待牙醫部確認。']){for(const line of lines(t,870,34,3)){label(line,32,y,34);y+=46}y+=18}
    button(30,970,225,92,'返回','back');button(272,970,637,92,'向病人說明','tell-'+detail,'main')
  }else{
    if(info)for(const l of lines(info,870,30,2)){label(l,32,y,30,notice||s.feedback?'#ffdfa3':'#c3dfeb');y+=39}
    if(q&&s.stage!==4){label(q,32,y+8,34,white,true);y+=48}
    y+=5
    const els=[...area.querySelectorAll('#taskbody [data-do]')].filter(b=>!['asktext','orientation'].includes(b.dataset.do))
    const rows=[]
    for(const el of els){
     let key=el.dataset.do
     if(key.startsWith('needle-')){if(key==='needle-18')rows.push({type:'sizes',height:83});continue}
     const title=el.querySelector('span')?.textContent||el.textContent
     let list=lines(title,826,32,4)
     rows.push({key:el.disabled?null:key,text:list,style:el.disabled?'idle':el.classList.contains('selected')?'on':'normal',height:Math.max(82,32+42*list.length)})
    }
    const pages=[[]];let used=y
    for(const r of rows){
     if(used+r.height>953&&pages.at(-1).length){pages.push([]);used=y}
     pages.at(-1).push(r);used+=r.height+11
    }
    page=Math.min(page,pages.length-1)
    for(const r of pages[page]){
     if(r.type==='sizes'){
      for(const [i,n] of [18,20,22].entries())button(30+i*297,y,284,83,n+' G','needle-'+n,s.model.needle===n?'on':'normal')
     }else button(30,y,879,r.height,r.text,r.key,r.style,32)
     y+=r.height+11
    }
    if(pages.length>1){
     button(30,964,245,69,'上一頁',page?'prev':null,page?'normal':'idle',28)
     label((page+1)+' / '+pages.length,424,996,30)
     button(663,964,246,69,'下一頁',page+1<pages.length?'more':null,page+1<pages.length?'normal':'idle',28)
    }
    const next=area.querySelector('.bottom button')
    if(next)button(30,1050,879,89,next.textContent,next.disabled?null:next.dataset.do,next.disabled?'idle':'main',36)
  }
  let list=[['全景','lobby'],['就位','focus'],['診療燈','light'],[s.exam?'音效':s.hint?'收提示':'提示',s.exam?'sound':'hint']]
  if(s.screen==='jaw')list=[['轉左','left'],['轉右','right'],['復位','resetJaw'],s.exam?['開合','mouth']:['提示','hint']]
  list.forEach(([l,k],i)=>button(30+222*i,1160,213,86,l,k,'normal',30))
  map.needsUpdate=true
 }
 function update(d){data=d;const id=[d.id,d.stage,d.screen,document.querySelector('#task .bottom button')?.dataset.do].join('/')
  if(last!==id){last=id;page=0;detail=null;notice=''}
  paint()
 }
 function select(uv){
  const x=uv.x*W,y=(1-uv.y)*H
  const k=boxes.find(b=>x>=b.x&&x<=b.x+b.w&&y>=b.y&&y<=b.y+b.h)?.key
  if(!k)return
  notice=''
  if(k==='prev')page--
  else if(k==='more')page++
  else if(k.startsWith('plan-'))detail=+k.split('-')[1]
  else if(k==='back')detail=null
  else{detail=null;dispatch(k)}
  paint()
 }
 return {mesh,select,update,notify(msg){notice=msg;until=performance.now()+3500;paint()},tick(t){if(notice&&t>until){notice='';paint()}}}
}
