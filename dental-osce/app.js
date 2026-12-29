import {createSpace} from './space.js?v=33'
let space, immersive=!new URLSearchParams(location.search).has('classic')
import {icon} from './icons.js';
import {stages,marks,rubric,hints,base,asks,plans,choices,prompts,grade} from './case.js';
import {mountJaw} from './jaw.js?v=32';
import {openObserver} from './observer.js';
const $=s=>document.querySelector(s), main=$('#main'), box=$('#modal');
const esc=x=>String(x??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]))
const uid=()=>Date.now().toString(36)+Math.random().toString(36).slice(2,7)
const read=(k,d)=>{try{return JSON.parse(localStorage.getItem('dent3.'+k))??d}catch{return d}}
const write=(k,d)=>{try{localStorage.setItem('dent3.'+k,JSON.stringify(d))}catch{toast('瀏覽器無法儲存，離開前請先匯出紀錄。')}}
const pad=x=>String(x).padStart(2,'0'),time=n=>pad(Math.floor(n/60))+':'+pad(n%60)
const btn=(a,t,cls='',ico='',attrs='')=>'<button type="button" class="'+cls+'" data-do="'+a+'" '+attrs+'>'+(ico?icon(ico):'')+t+'</button>'
const ib=(a,n,t,cls='')=>btn(a,'','square '+cls,n,'title="'+t+'" aria-label="'+t+'"')

const teacher={}, views=['home','editor','history']
let cases=[base,...read('cases',[])],records=read('records',[]),sound=read('sound',true),which='home',editcase,report,askFn,toastTimer
let s=read('active',null),jaw=null,screen='room',hint=false,reply='',tempMsg=''
function fresh(c=base,exam=false){return {id:uid(),c:structuredClone(c),stage:0,exam,start:exam?Date.now():0,a:{},selected:{},errors:{},needle:null,picked:false,position:null,aspirated:false,patient:c.lines[0],log:[],manual:rubric.map(()=>null),overall:0,done:false}}
if(!s||s.done)s=fresh()
const now=()=>s.start?Math.max(0,Math.floor((Date.now()-s.start)/1000)):0
const remaining=()=>s.exam?time(Math.max(0,s.c.seconds-now())):'不計時'
const auto=()=>!s.exam&&s.c.guide
const persist=()=>{if(!s.done)write('active',{...s,uiReply:reply,uiScreen:screen});sync()}
function toast(msg){let e=$('#toast');e.textContent=msg;e.hidden=false;clearTimeout(toastTimer);toastTimer=setTimeout(()=>e.hidden=true,3000)}
function modal(title,html,style=''){box.className=style;box.innerHTML='<div class="modhead"><h2 id="modtitle">'+esc(title)+'</h2>'+ib('close','close','關閉')+'</div><div class="modbody">'+html+'</div>';if(!box.open)box.showModal();box.scrollTop=0}
function confirmIt(t,msg,action,label='確定'){askFn=action;modal(t,'<p>'+esc(msg)+'</p><div class="actions">'+btn('close','取消','soft')+btn('confirm',label,'primary')+'</div>','compact')}
function hush(){window.speechSynthesis?.cancel()}
function speak(str,force=false){
 if(!sound&&!force)return
 if(!window.speechSynthesis||!window.SpeechSynthesisUtterance){if(force)toast('此裝置無法朗讀，請閱讀畫面字幕。');return}
 hush();let u=new SpeechSynthesisUtterance(str);u.lang='zh-TW';u.rate=.97
 const vs=speechSynthesis.getVoices(),v=vs.find(v=>/Meijia|美佳|HsiaoChen|HanHan|曉臻/.test(v.name))||vs.find(v=>/zh[-_]TW/i.test(v.lang))||vs.find(v=>/^zh/.test(v.lang))
 if(v)u.voice=v
 u.onerror=e=>{if(!/interrupted|canceled/.test(e.error)&&force)toast('語音未播放，請確認裝置有中文語音。')}
 speechSynthesis.speak(u)
}
function log(who,text){if(!s.start)s.start=Date.now();s.log.push({who,text,stage:s.stage,time:time(now())});if(s.log.length>250)s.log.shift()}
function say(t){s.patient=t;log('病人',t);speak(t)}
function dialogue(doc,pat){log('醫師',doc);if(pat)say(pat)}
function snap(){return {id:s.id,title:s.c.title,stage:s.stage,scene:stages[s.stage],remaining:remaining(),log:s.log,caseLines:s.c.lines,caseHistory:s.c.history,patient:s.patient,rubric,manual:s.manual,overall:s.overall,done:s.done}}
function sync(){for(const k in teacher)if(teacher[k]?.isOpen())teacher[k].update(snap())}
function observe(role){
 if(teacher[role]?.isOpen()){teacher[role].close()}
 teacher[role]=openObserver(role,snap(),ev=>{
 if(ev.type==='say'&&!s.done){say(ev.text);if(which==='home'){if(screen==='room'||immersive)refresh();else toast(s.patient)}persist()}
 if(ev.type==='score'){s.manual=ev.manual;s.overall=ev.overall;if(s.done){saveRecord(s);if(which==='report'&&report===s)draw()}else persist()}
 })
 if(!teacher[role])return inlineTeach(role)
 box.close()
}
function stopObservers(){Object.values(teacher).forEach(w=>w?.close())}
function nav(){
 $('#logo').innerHTML=icon('tooth',27)
 $('#nav').innerHTML=['模擬診間','情境編輯','練習紀錄'].map((v,i)=>btn(views[i],v,(which===views[i]||which==='report'&&i===2)?'active':'',['home','edit','history'][i])).join('')
 $('#tools').innerHTML=(!immersive?btn('spatial','3D 診間','primary vrback','box'):'')+ib('sound',sound?'sound':'mute',sound?'關閉病人語音':'開啟病人語音')+ib('help','help','操作說明')+((which==='home'||which==='report'&&s===report)?'<i></i>'+btn('role','教師視窗','outline','people','aria-label="教師視窗" title="教師視窗"'):'')
}
function spaceMenu(){
 modal('診間選單','<p>'+esc(s.c.title)+' ・ '+(s.exam?'測驗中 '+remaining():'自主練習')+'</p><div class="vrmenu">'+[['cases','選擇情境','guide'],[s.exam?'practice':'exam',s.exam?'自主練習':'計時測驗','clock'],['reset','重新開始','reset'],['end','結束並評分','checklist'],['role','教師視窗','people'],['log','對話紀錄','talk'],['editor','情境編輯','edit'],['history','練習紀錄','history'],['help','操作說明','help'],['classic','切換平面版','monitor']].map(([k,l,i])=>btn(k,l,'outline',i)).join('')+'</div><p class="note">本情境僅供教學模擬，操作與評分規準待牙醫部確認。紀錄只存於本機，請勿輸入真實病人資料。</p>')
}
function spaceData(){
 return {stage:s.stage,id:s.id,title:s.c.title,patient:s.patient,exam:s.exam,remaining:remaining(),sound,completed:stages.map((_,i)=>!!done(i)),hit:s.a.hit===2,point:s.point,screen,relieved:s.a.hygiene===2||s.a.result===2&&s.a.after===2,model:{...model(),onTarget:target,explained:!!s.a.explain},hint:hint?hints[s.stage]:'',feedback:tempMsg,
 stageName:stages[s.stage],stages,duration:s.c.durations}
}
function syncSpace(focus=false){
 if(space&&immersive&&which==='home')space.update(spaceData(),focus)
}
function draw(){
 const inSpace=immersive&&which==='home'
 document.body.classList.toggle('inSpace',inSpace)
 if(!inSpace&&space)space.hide()
 if(inSpace){
   document.body.classList.remove('enlarge')
   if(jaw){jaw.destroy();jaw=null}
   if(!space)space=createSpace({icon,toast,action:(k)=>action(k,{}),menu:spaceMenu,mark:markImage,toClassic:()=>{immersive=false;draw()}})
   space.show()
   main.innerHTML='<aside id="task"></aside>'
   right(true);tick();return
 }

 document.body.classList.remove("enlarge")
 if(jaw){jaw.destroy();jaw=null}nav()
 if(which==='editor')return editor()
 if(which==='history')return history()
 if(which==='report')return result()
 main.innerHTML='<div class="top"><div class="titles">'+btn('cases','<span>'+esc(s.c.title)+'</span>'+icon('down',22),'title')+'</div><div class="modes"><div class="switch">'+btn('practice','自主練習',s.exam?'':'chosen','guide')+btn('exam','計時測驗',s.exam?'chosen':'','clock')+'</div>'+ib('reset','reset','重新開始','outline')+'</div></div>'+
 '<div class="work"><section class="visual" id="visual"></section><aside id="task"></aside></div><div id="steps"></div>'+
 '<footer><span>本情境僅供教學模擬，操作與評分規準待牙醫部確認。</span><div>'+btn('log','對話紀錄','link','history')+btn('end','結束本次','link','file')+'</div></footer>'
 left();right();steps();tick()
}
function steps(){
 if(immersive)return
 $('#steps').innerHTML=stages.map((t,i)=>btn('stage-'+i,'<b>'+icon(done(i)?'check':marks[i],22)+'</b><span>'+t+'</span>',(s.stage===i?'current ':'')+(done(i)?'completed':''),'',s.stage===i?'aria-current="step"':'')).join('')
}
function left(){
 if(immersive)return
 if(jaw){jaw.destroy();jaw=null}
 let e=$('#visual');const big=e.classList.contains('enlarged');e.className='visual '+screen+(big?' enlarged':'')
 const top='<div class="scenehead">'+(screen==='room'?'<span class="live"><i></i>虛擬診間</span>':btn('room','返回診間','float','home'))+'<div>'+(screen==='jaw'?ib('center','reset','重設模型視角'):'')+ib('expand','full','切換放大顯示')+'</div></div>'
 const caption='<div class="caption"><div><div class="speaker">'+icon('wave',19)+'病人</div><div role="status" id="speech">'+esc(s.patient)+'</div></div>'+ib('replay','sound','重播病人語音')+'</div>'
 if(screen==='room'){
 e.innerHTML='<img class="person" src="'+(s.a.hygiene===2||s.a.result===2&&s.a.after===2?'relief.jpg':'clinic.jpg')+'" alt="坐在診療椅上的虛擬病人，左側為影像螢幕，右側為器械台">'+top+
 ['影像檢查','器械台'].map((v,i)=>btn(i?'tray':'images','<i></i><span>'+v+'</span>','hot h'+i)).join('')+caption
 }else if(screen==='jaw'){
 e.innerHTML='<div id="jaw"></div>'+top+'<div class="jawbar">'+btn('mouth','閉口','float','tooth')+'<span>拖曳旋轉 · 雙指或滾輪縮放</span></div>'
 jaw=mountJaw($('#jaw'),{...model(),onTarget:target})
 }else{
 const chart='<div class="chart"><h3>前牙檢查表</h3><table><thead><tr><th>牙位</th><th>12</th><th>11</th><th>21</th><th>22</th></tr></thead><tbody><tr><td>變色</td><td>無</td><td>無</td><td>有</td><td>有</td></tr><tr><td>牙髓反應</td><td>有</td><td>有</td><td>無</td><td>無</td></tr><tr><td>敲診疼痛</td><td>無</td><td>無</td><td>有</td><td>有</td></tr></tbody></table><small>依教案第 3 至 5 頁圖文整理，牙位待複核。</small></div>'
 const x='<div class="film"><button data-do="spot" aria-label="在 X 光片上指出病灶" class="scan"><img src="xray.png" alt="教案前牙根尖 X 光片">'+(s.point?'<b style="left:'+s.point[0]+'%;top:'+s.point[1]+'%" class="cross '+(s.a.hit===2?'ok':'')+'"></b>':'')+'</button>'+btn('zoom','檢視原圖','link','zoom')+'</div>'
 e.innerHTML=top+'<div class="studies">'+x+chart+'</div><div class="studyfoot">'+icon('target')+'<span>'+(s.a.hit===2?'已指出牙根上方的暗區。':s.point?'目前標記在其他區域，請再觀察牙根上方。':'點選 X 光片上的異常區域，再對照牙齒檢查表。')+'</span></div>'
 }
}
const model=()=>({needle:s.needle,position:s.position,picked:s.picked,aspirated:s.aspirated,guide:hint&&s.stage===4})
function done(i){
 const a=s.a
 return [a.greet!=null,asks.every((_,j)=>a['q'+j]),!!a.hit&&a.loc!=null&&a.cause!=null,a.care!=null&&a.p0&&a.p1&&a.p2&&a.plan!=null,s.aspirated,a.result!=null&&a.after!=null&&a.hygiene!=null][i]
}
function pick(k){
 return '<div class="question">'+esc(prompts[k])+'</div><div class="options">'+choices[k].map(([t],i)=>btn('pick-'+k+'-'+i,'<b>'+'ABC'[i]+'</b><span>'+esc(t)+'</span>','option '+(s.selected[k]===i?'selected':''))).join('')+'</div>'
}
function taskBody(){
 const i=s.stage,a=s.a
 if(i===0)return '<p class="brief">'+esc(s.c.intro)+'</p>'+pick('greet')
 if(i===1)return '<p class="brief">逐一詢問下列問題，聽病人回答。也可以自行輸入問句。</p><div class="options">'+asks.map((t,j)=>btn('ask-'+j,'<b>'+icon(a['q'+j]?'check':'talk',17)+'</b><span>'+esc(t)+'</span>','option '+(a['q'+j]?'selected':''))).join('')+'</div>'+btn('asktext','自行輸入問句','link gap','edit')
 if(i===2){
 if(screen!=='study'&&!a.hit)return btn('images','查看 X 光與檢查表','soft wide','monitor')
 if(a.loc==null||reply==='loc'||!a.hit)return '<p class="brief">請在 X 光片標出病灶，並根據檢查表選擇牙位。</p>'+pick('loc')+btn('orientation','改用方位選擇病灶','link gap','target')
 if(screen==='study'&&a.cause==null)return '<p class="brief">病人問「'+esc(s.patient)+'」</p>'+pick('cause')
 return pick('cause')
 }
 if(i===3){
 if(a.care==null||reply==='care')return pick('care')
 if(a.p0&&a.p1&&a.p2&&reply!=='plans')return pick('plan')+btn('plans','再看三種治療','link gap','guide')
 return '<p class="brief">逐項說明治療方式，讓病人比較好處和需要考量的事。</p><div class="options">'+plans.map(([name,t],j)=>btn('plan-'+j,'<b>'+icon(a['p'+j]?'check':'guide',18)+'</b><span><strong>'+name+'</strong><small>'+t+'</small></span>','option '+(a['p'+j]?'selected':''))).join('')+'</div>'
 }
 if(i===4){
 if(s.aspirated)return '<div class="notice success"><h3>模擬抽吸完成</h3>針筒內可見黃色液體。請向病人解釋這項發現與後續安排。</div>'
 if(screen!=='jaw')return btn('tray','開啟 3D 牙齒模型','soft wide','box')
 return '<p class="brief">'+(immersive?'先向病人說明目的。點選牙模下方的針頭與針筒，再點選抽吸位置。':'先說明目的，再選擇針頭、拿起針筒，點選模型上的抽吸位置。')+'</p>'+btn('explain',a.explain?'已說明抽吸目的':'向病人說明抽吸目的','soft wide',a.explain?'check':'talk')+
 '<div class="question">選擇針頭規格</div><div class="sizes">'+[18,20,22].map(n=>btn('needle-'+n,n+' G',s.needle===n?'selected':'')).join('')+'</div>'+
 btn('grab',s.picked?'放回針筒':'拿起針筒','outline wide gap','syringe',!s.needle?'disabled':'')+
 '<p class="note">'+(s.picked?s.position==='correct'?'已定位，可以抽吸。':s.position==='wrong'?'位置不符，請重新選擇。':'在牙齒模型點選位置。':'本操作限教案模型練習。')+'</p>'
 }
 if(a.result==null||reply==='result')return pick('result')
 if(a.after==null||reply==='after')return pick('after')
 return pick('hygiene')
}
function right(focus=false){
 const i=s.stage,a=s.a,complete=done(i)
 let next=['開始問診','查看檢查結果','討論治療方式','進入抽吸操作','說明抽吸結果','完成並查看評分'][i],allowed=!!complete,doNext='next'
 let sub=i===2&&reply==='loc'||i===3&&reply==='care'||i===3&&reply==='plans'||i===5&&['result','after'].includes(reply)
 if(sub){allowed=!(reply==='plans'&&!(a.p0&&a.p1&&a.p2))&&!(reply==='loc'&&!a.hit);next=({loc:'向病人解釋',care:'比較三種治療',plans:'討論療程與用藥',result:'說明回診警訊',after:'進行口腔衛教'})[reply];doNext='sub'}
 if(i===4&&!complete){next='模擬抽吸';allowed=s.picked&&s.position==='correct'&&a.explain;doNext='fluid'}
 $('#task').innerHTML='<div class="tasktop"><span class="badge">'+icon(marks[i],17)+'第 '+(i+1)+' 場 / 6</span>'+(s.exam?'<b class="timer" role="timer">'+remaining()+'</b>':auto()?btn('hint',hint?'收起提示':'提示','link','bulb'):'')+'</div>'+
 '<h1>'+stages[i]+'</h1>'+ (hint?'<p class="notice">'+hints[i]+'</p>':'')+'<div id="taskbody">'+taskBody()+'</div>'+
 (tempMsg?'<div class="feedback" role="status">'+esc(tempMsg)+'</div>':'')+
 '<div class="bottom">'+btn(doNext,next,'primary wide',i===4&&!complete?'syringe':i===5&&doNext==='next'?'checklist':'',allowed?'':'disabled')+'</div>'
 if(jaw)jaw.setState(model())
 syncSpace(focus)
}
function refresh(rebuild=false){
 persist()
 if(immersive){right();return}
 if(rebuild||screen==='study')left()
 else if(screen==='room'){ $('#speech').textContent=s.patient;$('.person').src=s.a.hygiene===2||s.a.result===2&&s.a.after===2?'relief.jpg':'clinic.jpg'}
 steps();right()
}
function goto(i){
 hush();s.stage=i;hint=false;reply='';tempMsg='';screen=i===2?'study':i===4?'jaw':'room'
 s.patient=s.c.lines[i];if(i>0){say(s.patient)}persist();draw()
 if(!immersive)main.scrollIntoView({block:'start'})
}
function target(ok){
 if(s.stage!==4||s.done||!s.picked||s.aspirated)return
 s.position=ok?'correct':'wrong';if(ok)s.rightSite=true;else s.errors.rightSite=true
 log('操作',ok?'在模型選中目標位置':'選取其他位置');refresh()
}
function tick(){
 if(s.done||!s.exam)return
 if(now()>=s.c.seconds)return finish(true)
 if(space&&immersive)space.setTime(remaining())
 if($('.timer')){$('.timer').textContent=remaining();$('.timer').classList.toggle('urgent',s.c.seconds-now()<=60)}
 sync()
}
setInterval(tick,1000)
function restart(c=s.c,exam=s.exam){
 hush();stopObservers();s=fresh(c,exam);which='home';goto(0);if(exam)speak(s.patient)
}
function start(c=s.c,exam=s.exam){
 const f=()=>restart(c,exam)
 if(!s.done&&(s.start||s.log.length))confirmIt('重新開始情境','目前的進度將被取代。已完成的練習紀錄會保留。',f,'重新開始')
 else f()
}
function saveRecord(r){if(records.some(v=>v.id===r.id))records=records.map(v=>v.id===r.id?r:v);else records=[r,...records].slice(0,30);write('records',records)}
function finish(expired=false){
 if(s.done)return
 box.close();hush();s.elapsed=expired?s.c.seconds:now();s.done=true;s.expired=expired;s.date=new Date().toLocaleString('zh-TW',{hour12:false});s.auto=grade(s)
 saveRecord(s);write('active',null);sync();report=s;which='report';draw();window.scrollTo(0,0)
}
function download(name,txt,mime='application/json'){
 const link=document.createElement('a'),url=URL.createObjectURL(new Blob([txt],{type:mime}));link.href=url;link.download=name;link.click();setTimeout(()=>URL.revokeObjectURL(url),3000)
}
function field(t,k,v='',multi=false,req=true){return '<label>'+esc(t)+(multi?'<textarea name="'+k+'" rows="2" maxlength="350" '+(req?'required':'')+'>'+esc(v)+'</textarea>':'<input name="'+k+'" maxlength="90" value="'+esc(v)+'" '+(req?'required':'')+'>')+'</label>'}
function editor(){
 let c=editcase||s.c
 main.innerHTML='<div class="top"><h1>情境編輯</h1><div class="actions">'+btn('import','匯入情境','outline','file')+btn('new','新增情境','primary','plus')+'<input type="file" hidden id="inputcase" accept=".json"></div></div>'+
 '<form id="caseform" class="paper"><div class="row"><label>以此情境為基礎<select id="edsel">'+cases.map(v=>'<option value="'+esc(v.id)+'" '+(c.id===v.id?'selected':'')+'>'+esc(v.title)+'</option>').join('')+'</select></label><label>測驗時間<select name="seconds">'+[300,480,600,720,900].map(n=>'<option value="'+n+'" '+(n===c.seconds?'selected':'')+'>'+(n/60)+' 分鐘</option>').join('')+'</select></label></div><p class="notice">可改編同一病灶的對話與時間。影像、牙位、操作條件和評分項目維持原教案。請使用虛構資料。</p>'+
 field('情境名稱','title',c.title)+field('考生題目','intro',c.intro,true)+'<label class="inline"><input type="checkbox" name="guide" '+(c.guide?'checked':'')+'>自主練習時提供操作提示</label>'+
 '<h2>各場病人台詞</h2><div class="row">'+stages.map((v,i)=>field(v,'line'+i,c.lines[i],true)).join('')+'</div>'+
 '<h2>問診回答</h2><div class="row">'+asks.map((v,i)=>field(v,'history'+i,c.history[i],true)).join('')+'</div>'+
 '<h2>治療時間</h2><p>原教案未提供時程，可由牙醫部確認後填寫。</p>'+plans.map((v,i)=>field(v[0],'d'+i,c.durations[i],false,false)).join('')+
 '<div class="actions">'+btn('export','匯出情境','outline','download')+btn('duplicate','另存副本','soft','plus')+btn('save','儲存並練習','primary','save')+'</div></form>'
 $('#edsel').onchange=e=>{editcase=cases.find(c=>c.id===e.target.value);editor()}
 $('#inputcase').onchange=async e=>{try{
 const f=e.target.files[0];if(!f||f.size>40000)throw 0
 const d=JSON.parse(await f.text());const valid=(ls,n,empty=false)=>Array.isArray(ls)&&ls.length===n&&ls.every(x=>typeof x==='string'&&x.length<=350&&(empty||x.trim()))
 if(!valid([d.title,d.intro],2)||!valid(d.lines,6)||!valid(d.history,5)||!valid(d.durations,3,true)||![300,480,600,720,900].includes(d.seconds))throw 0
 editcase={id:uid(),title:d.title.slice(0,90),intro:d.intro,lines:d.lines,history:d.history,durations:d.durations,guide:!!d.guide,seconds:d.seconds};editor();toast('已載入，請確認內容後儲存。')
 }catch{toast('檔案格式不符，請使用本系統匯出的情境。')}}
}
function saveCase(act){
 const f=$('#caseform');if(!f.reportValidity())return
 const d=new FormData(f),vals=(prefix,n)=>Array.from({length:n},(_,i)=>d.get(prefix+i).trim()),original=editcase||s.c
 const v={id:original.id==='base'||act==='duplicate'?uid():original.id,title:d.get('title').trim(),intro:d.get('intro').trim(),guide:d.has('guide'),seconds:Number(d.get('seconds')),lines:vals('line',6),history:vals('history',5),durations:vals('d',3)}
 if(![v.title,v.intro,...v.lines,...v.history].every(Boolean))return toast('請填寫所有題目和對話。')
 if(act==='export')return download('Dental_OSCE.json',JSON.stringify(v,null,2))
 if(cases.some(c=>c.id!==v.id&&c.title===v.title))v.title+=' ('+(cases.length+1)+')'
 cases=[...cases.filter(c=>c.id!==v.id),v];write('cases',cases.slice(1));editcase=v;toast('情境已存入這個瀏覽器。')
 if(act==='duplicate')editor();else if(s.done)restart(v,false);else start(v,false)
}
const total=r=>r.auto.reduce((a,b)=>a+b,0)
function history(){
 main.innerHTML='<div class="top"><h1>練習紀錄</h1>'+btn('home','返回診間','outline','home')+'</div><section class="paper"><p>此瀏覽器會保留最近 30 次紀錄。點選紀錄即可查看評分與操作過程。</p>'+
 (records.length?records.map((r,i)=>btn('record-'+i,'<span><strong>'+esc(r.c.title)+'</strong><small>'+esc(r.date)+' · '+(r.exam?'計時測驗':'自主練習')+' · '+time(r.elapsed)+'</small></span><b>'+total(r)+' / 26</b>','record')).join(''):'<div class="empty">'+icon('history',46)+'<h2>尚未完成練習</h2>'+btn('home','前往診間','primary')+'</div>')+'</section>'
}
function result(){
 const r=report,m=r.manual.filter(n=>n!=null)
 main.innerHTML='<div class="top"><h1>'+(r.expired?'時間到，測驗已結束':'本次評分')+'</h1><div class="actions">'+btn('csv','匯出 CSV','outline','download')+btn('again','再練一次','primary','reset')+'</div></div><section class="paper"><h2>'+esc(r.c.title)+'</h2><p>'+esc(r.date)+' · '+(r.exam?'計時測驗':'自主練習')+' · 用時 '+time(r.elapsed)+'</p><div class="summary"><div>系統初評<strong>'+total(r)+' / 26</strong></div><div>考官評分<strong>'+(m.length===13?m.reduce((a,b)=>a+b,0)+' / 26':'已評 '+m.length+' 項')+'</strong></div><div>整體表現<strong>'+(r.overall?r.overall+' / 5':'未評')+'</strong></div></div>'+
 '<h2>考官複核</h2><p>依教案五類重點拆成 13 項暫訂指標。系統僅比對選項與操作，未完成為 0 分，部分完成為 1 分，完成為 2 分。請由考官另評實際表達與整體表現。</p>'+
 '<table class="grades"><thead><tr><th>評量項目</th><th>初評</th><th>考官評分</th></tr></thead><tbody>'+rubric.map((t,i)=>'<tr><td>'+t+'</td><td>'+r.auto[i]+'</td><td>'+[0,1,2].map(n=>btn('score-'+i+'-'+n,n,'num '+(r.manual[i]===n?'selected':''),'','aria-label="'+t+' '+n+' 分"')).join('')+'</td></tr>').join('')+'</tbody></table>'+
 '<h3>整體表現</h3><div class="actions">'+[1,2,3,4,5].map(n=>btn('all-'+n,n+' 分',r.overall===n?'primary':'outline')).join('')+'</div><p>考官評分會自動儲存。再次點選同一分數可取消。</p>'+
 '<h2>複習重點</h2>'+(r.auto.every(n=>n===2)?'<p>系統記錄到所有操作。請與老師討論病人是否理解治療選項及後續安排。</p>':'<ul>'+[...new Set(r.auto.map((n,i)=>n!==2?hints[[0,1,1,1,2,2,3,3,4,4,4,5,5][i]]:null).filter(Boolean))].map(x=>'<li>'+x+'</li>').join('')+'</ul>')+
 '<div class="actions">'+btn('reportlog','查看完整歷程','soft','history')+btn('csv','匯出評分和歷程','primary','download')+'</div></section>'
}
function csv(){
 const r=report,rows=[['情境',r.c.title],['日期',r.date],['模式',r.exam?'測驗':'練習'],['用時(秒)',r.elapsed],['時間到',r.expired?'是':'否'],['項目','初評','考官'],...rubric.map((t,i)=>[t,r.auto[i],r.manual[i]]),['總分(26)',total(r),r.manual.includes(null)?'尚未評完':r.manual.reduce((a,b)=>a+b,0)],['整體表現(5)',r.overall||'未評'],[],['時間','場次','角色','內容'],...r.log.map(l=>[l.time,stages[l.stage],l.who,l.text])]
 const escape=x=>{let t=String(x??'');if(/^\s*[=+@-]/.test(t))t="'"+t;return '"'+t.replaceAll('"','""')+'"'}
 download('OSCE_'+r.id+'.csv','\ufeff'+rows.map(a=>a.map(escape).join(',')).join('\r\n'),'text/csv;charset=utf-8')
}
function transcript(r){
 modal('對話與操作紀錄',r.log.length?r.log.map(l=>'<div class="entry"><small>'+l.time+' · '+stages[l.stage]+' · '+esc(l.who)+'</small>'+esc(l.text)+'</div>').join(''):'<p>開始問診後，這裡會顯示對話和操作。</p>')
}
function help(){
 modal('操作說明',(immersive?'<h3>3D 診間</h3><p>拖曳畫面環顧四周，用 WASD 或左下搖桿移動，滾輪或雙指縮放。點病人、螢幕、器械台或下方場次即可就位。按「全景」回到診間入口。操作牙模時直接拖動模型旋轉，點選位置。按 Esc 可收起任務。</p><h3>VR 頭戴裝置</h3><p>用頭戴裝置的瀏覽器開啟網址，選「進入 VR」。用控制器光束指向目標按扳機，或點地面移動。左搖桿移動，右搖桿分段轉向。按側握鍵將任務板移到面前。請在安全範圍內操作。</p>':'')+'<h3>自主練習</h3><p>點選回答與診間中的標記，下方六個場次可自由切換。點「提示」查看重點。病人使用裝置的中文語音，無語音時可看字幕。自訂問句依關鍵詞配對腳本。</p><h3>計時測驗</h3><p>預設倒數 8 分鐘。進入下一場後無法回頭。切換分頁仍會計時，時間到自動結算。按「結束本次」可先交卷。</p><h3>影像與模型</h3><p>檢查時點選原始 X 光片的病灶。進入模型後可旋轉、縮放與張閉口。拿起針筒後點選目標。平面版的牙模另可用左右鍵選位置、按 Enter 鍵確認。</p><h3>教師視窗</h3><p>可在同頁扮演標準病人及考官。下載版可以另開視窗。考官可依操作歷程評分。情境與紀錄保存在此瀏覽器，無跨裝置同步。</p><h3>教材範圍</h3><p>依牙醫部 VR 教案白話腳本改編。診間及病人為模擬教材，判讀使用教案 X 光截圖。未提供獨立電腦斷層與臨床照片。針頭、牙位與動作只用來比對本題。實際診療請依專業判斷。</p><p>相關資料　<a href="https://pmc.ncbi.nlm.nih.gov/articles/PMC7398993/" target="_blank" rel="noopener">根尖病灶鑑別</a>　<a href="https://www.ada.org/resources/ada-library/oral-health-topics/pregnancy/" target="_blank" rel="noopener">孕期口腔照護</a></p>')
}
function choose(k,j){
 const [t,p,n]=choices[k][j]
 if(s.exam&&s.a[k]!=null)return toast('已記錄這個回答。')
 s.a[k]=n;s.selected[k]=j;reply=k;dialogue(t,p)
 tempMsg=auto()?(n===2?'':n===1?'可以再說得完整些，請留意病人的反應。':'請留意病人的疑慮，再試一次。'):''
 if(k==='loc'&&!s.a.hit)tempMsg='還要在 X 光上指出病灶。'
 refresh()
}
function ask(j,t=asks[j]){s.a['q'+j]=2;dialogue(t,s.c.history[j]);refresh()}
function inputAsk(){
 const t=$('#patientq').value.trim();if(!t)return toast('請輸入想問病人的問題。')
 box.close();const qs=[/不舒服|幾天|多久|症狀|腫|痛|主訴/,/轉診|抽神經|診所|看牙|牙科|治療過/,/外傷|受傷|撞|車禍|碰過/,/疾病|身體|病史|生病|懷孕|孕|慢性病/,/過敏|藥物反應/]
 const lines=[];qs.forEach((re,j)=>{if(re.test(t)){s.a['q'+j]=2;lines.push(s.c.history[j])}})
 dialogue(t,lines.join(' ')||'醫師，可以換個方式問我嗎？');refresh()
}
function planDetail(j){
 const [name,t,b,c]=plans[j],d=s.c.durations[j]
 modal(name,'<p>'+t+'</p><h3>好處</h3><p>'+b+'</p><h3>要考量的事</h3><p>'+c+'</p><h3>療程時間</h3><p>'+esc(d||'原教案待補，由牙醫部確認。')+'</p>'+btn('tell-'+j,'向病人說明','primary wide','talk'))
}
function spot(e){
 const rect=$('.scan').getBoundingClientRect();if(!e.detail)return modal('以方位選擇病灶','<p>請以 X 光片本身為範圍選擇方位。</p><div class="options">'+['左上','右上','左下','右下'].map((t,j)=>btn('area-'+j,t,'outline wide')).join('')+'</div>')
 let x=100*(e.clientX-rect.left)/rect.width,y=100*(e.clientY-rect.top)/rect.height
 if(s.exam&&s.a.hit===2)return toast('已記錄病灶位置。')
 return markImage(x,y)
}
function markImage(x,y){
 if(s.stage!==2||s.done||s.exam&&s.a.hit===2)return
 // The supplied slide includes an old menu and a table around the radiograph.
 const u=(10.24*x-343)/180,v=(5.60*y-183)/238
 const ok=u>=0&&u<=1&&v>=0&&v<=1&&((u-.335)/.34)**2+((v-.305)/.293)**2<1
 s.point=[x,y];s.a.hit=ok?2:0;tempMsg='';log('判讀',ok?'指出根尖上方暗區':'點選其他區域');refresh()
}
function preview(act){
 const stage=act==='images'?2:4
 if(s.exam&&s.stage!==stage)return toast('請依序進入「'+stages[stage]+'」。')
 if(s.stage===stage){screen=stage===2?'study':'jaw';left();right();persist();syncSpace(true);return}
 goto(stage)
}
function teacherMenu(){
 const secondary=window.top===window.self
 modal('教師視窗','<p>目前進行第 '+(s.stage+1)+' 場「'+stages[s.stage]+'」。老師可在同一頁扮演病人或查看操作紀錄並評分。</p>'+
 (!s.done?btn('inline-patient','標準病人　選擇或輸入回覆','outline wide','talk'):'')+btn('inline-examiner','考官　觀察歷程與評分','outline wide gap','checklist')+
 (secondary?'<h3>另開獨立視窗</h3><p>使用延伸螢幕時，可分開顯示學生與教師的畫面。</p><div class="actions">'+(!s.done?btn('observe-patient','病人視窗','soft','talk'):'')+btn('observe-examiner','考官視窗','soft','checklist')+'</div>':'<p>若要用延伸螢幕同步觀察，請下載後用電腦瀏覽器開啟。</p>')+
 '<p class="note">請使用虛構資料。教師評分與系統初評分開記錄，計時測驗會繼續倒數。</p>')
}
function patientLines(){return [...new Set([s.c.lines[s.stage],...(s.stage===1?s.c.history:[]), ...([['診所說片子上有黑影，我很擔心。'],[],['需要再做什麼檢查？'],['治療要多久？哪一種比較好？','我很怕影響到寶寶。'],['我有點害怕，可以先跟我說明嗎？'],['懷孕時要怎麼照顧牙齒？']][s.stage])])]}
function inlineTeach(role,stay=false){
 const old=stay?box.scrollTop:0
 const recent=s.log.slice(-5).map(x=>'<div class="entry"><small>'+esc(x.time)+' · '+esc(x.who)+'</small>'+esc(x.text)+'</div>').join('')
 if(role==='patient'){
 modal('標準病人','<p>選擇台詞，或輸入這次想說的話。</p><div class="options">'+patientLines().map((t,i)=>btn('recite-'+i,esc(t),'option')).join('')+'</div><label>自訂回覆<textarea id="teacherReply" rows="3" maxlength="300" placeholder="輸入病人的回覆"></textarea></label>'+btn('recite-text','送出回覆','primary wide','talk')+(recent?'<h3>最近的對話與操作</h3>'+recent:''))
 return
 }
 const grades=s.manual.filter(n=>n!=null)
 modal('考官評分','<p>已評 '+grades.length+' / 13 項，得分小計 '+grades.reduce((a,b)=>a+b,0)+'。點選分數即儲存，再點一次可取消。</p>'+
 (recent?'<details><summary>查看最近五筆操作</summary>'+recent+'</details>':'')+
 '<table class="grades"><thead><tr><th>評量項目</th><th>未做／部分／完成</th></tr></thead><tbody>'+rubric.map((t,j)=>'<tr><td>'+t+'</td><td>'+[0,1,2].map(n=>btn('rate-'+j+'-'+n,n,'num '+(s.manual[j]===n?'selected':''),'','aria-label="'+t+' '+n+' 分"')).join('')+'</td></tr>').join('')+'</tbody></table>'+
 '<h3>整體表現</h3><div class="actions">'+[1,2,3,4,5].map(n=>btn('overall-'+n,n+' 分',s.overall===n?'primary':'outline')).join('')+'</div>'+btn('close',s.done?'返回評分紀錄':'返回診間','primary wide gap','check'),'big')
 box.scrollTop=old
}

function action(key,e){
 if(key==='classic'||key==='spatial'){box.close();immersive=key==='spatial';if(immersive&&which!=='home'){which='home';if(s.done)return restart(s.c,false)}draw();return}
 if(key==='menu')return spaceMenu()
 if(key==='returnPatient'){screen='room';refresh(true);syncSpace(true);return}

 let [a,b,c]=key.split('-'),i=Number(b)
 if(s.exam&&!s.done&&now()>=s.c.seconds){finish(true);return}
 if(['home','editor','history'].includes(a)){
 if(s.exam&&!s.done&&a!=='home')return toast('請先完成或結束測驗。')
 if(a==='home'&&s.done)return restart(s.c,false)
 if(a==='editor')editcase=s.c
 which=a;box.close();hush();draw();return
 }
 if(a==='close'){box.close();return}
 if(a==='confirm'){box.close();let fn=askFn;askFn=null;fn?.();return}
 if(a==='help')return help()
 if(a==='sound'){sound=!sound;write('sound',sound);nav();if(sound)speak(s.patient,true);else hush();syncSpace();return toast(sound?'已開啟病人語音':'已關閉病人語音')}
 if(a==='replay')return speak(s.patient,true)
 if(a==='role')return teacherMenu()
 if(a==='inline')return inlineTeach(b)
 if(a==='recite'&&!s.done){
  const msg=b==='text'?$('#teacherReply').value.trim():patientLines()[i]
  if(!msg){$('#teacherReply').focus();return}
  box.close();say(msg);refresh();if(screen!=='room')toast(msg);return
 }
 if(a==='rate'||a==='overall'){
  if(a==='rate')s.manual[i]=s.manual[i]===+c?null:+c
  else s.overall=s.overall===i?0:i
  if(s.done){saveRecord(s);sync();if(which==='report')result()}else persist()
  return inlineTeach('examiner',true)
 }
 if(a==='observe')return observe(b)
 if(a==='log'||a==='reportlog')return transcript(a==='log'?s:report)
 if(a==='new'){editcase={...structuredClone(base),id:uid(),title:'巨大病灶情境改編'};return editor()}
 if(a==='import')return $('#inputcase').click()
 if(['export','save','duplicate'].includes(a))return saveCase(a)
 if(a==='record'){report=records[i];which='report';draw();window.scrollTo(0,0);return}
 if(a==='again')return start(report.c,report.exam)
 if(a==='csv')return csv()
 if(a==='score'||a==='all'){
 const r=report;if(a==='all')r.overall=r.overall===i?0:i;else r.manual[i]=r.manual[i]===+c?null:+c
 saveRecord(r);if(s.id===r.id){s=r;sync()}result();return
 }
 if(a==='cases')return modal('選擇情境',cases.map((v,j)=>btn('case-'+j,'<span>'+esc(v.title)+'<small>'+v.seconds/60+' 分鐘 · '+(j?'自訂情境':'牙醫部教案')+'</small></span>','record',s.c.id===v.id?'check':'file')).join('')+(!s.exam?btn('editor','編輯或新增情境','soft gap','edit'):''))
 if(a==='case'){box.close();if(cases[i].id!==s.c.id)start(cases[i]);return}
 if(a==='practice'&&s.exam)return start(s.c,false)
 if(a==='exam'&&!s.exam)return confirmIt('計時測驗','開始後倒數 '+s.c.seconds/60+' 分鐘，將取代當前練習進度。無提示，送出回答後無法修改。',()=>restart(s.c,true),'開始測驗')
 if(a==='reset')return confirmIt('重新開始','清除本次對話與進度，從第一場開始。',()=>restart(),'重新開始')
 if(a==='end')return confirmIt('結束本次','尚未完成的項目將依目前進度計分。',()=>finish(),'結束並評分')
 if(a==='expand'){$('#visual').classList.toggle('enlarged');document.body.classList.toggle('enlarge',$('#visual').classList.contains('enlarged'));return}
 if(a==='room'){screen='room';left();right();persist();return}
 if(a==='stage'){if(i===s.stage&&s.exam)return;if(s.exam)return toast('計時測驗請依序完成。');goto(i);return}
 if(a==='hint'){hint=!hint;right();return}
 if(a==='next'){if(s.stage===5){if(!stages.every((_,i)=>done(i)))return confirmIt('還有未完成的場次','未完成的項目會依目前進度計分。',()=>finish(),'結束並評分');return finish()}goto(s.stage+1);return}
 if(a==='sub'){const prev=reply;reply='';tempMsg='';if(prev==='loc'){screen='room';say(s.c.lines[2])}if(prev==='plans')say('治療要多久？哪一種比較好？');if(prev==='after')say('懷孕時要怎麼照顧牙齒呢？');refresh(true);if(prev==='loc')syncSpace(true);return}
 if(a==='pick')return choose(b,+c)
 if(a==='ask')return ask(i)
 if(a==='asktext')return modal('自行輸入問句','<p>依關鍵詞回應腳本內的問診內容。請勿輸入真實個資。</p><textarea id="patientq" rows="3" maxlength="160" placeholder="例如：您的臉以前受過傷嗎？"></textarea>'+btn('submitq','詢問病人','primary wide gap','talk'))
 if(a==='submitq')return inputAsk()
 if(a==='images'||a==='tray')return preview(a)
 if(a==='orientation')return spot({detail:0})
 if(a==='area'){box.close();return markImage((343+180*(i%2?.75:.25))/10.24,(183+238*(i>1?.75:.25))/5.6)}
 if(a==='spot')return spot(e)
 if(a==='zoom')return modal('教案原圖','<img class="original" src="xray.png" alt="教案第三頁原始影像截圖"><p>原教案僅提供此張 X 光畫面與部分檢查表，未附可切換的 CT 影像。</p>','big')
 if(a==='plans'){reply='plans';right();persist();return}
 if(a==='plan')return planDetail(i)
 if(a==='tell'){box.close();s.a['p'+i]=2;reply='plans';dialogue(plans[i].slice(0,4).join(' ')+s.c.durations[i],plans[i][4]);refresh();return}
 if(a==='mouth'){let opened=jaw.toggleMouth();$('[data-do="mouth"]').innerHTML=icon('tooth')+(opened?'閉口':'張口');return}
 if(a==='center')return jaw.resetView()
 if(a==='explain'){s.a.explain=2;dialogue('我先幫您把裡面的液體抽出來，減輕腫脹。','好，請您慢一點。');toast(s.patient);refresh();return}
 if(a==='needle'){s.needle=i;s.picked=false;s.position=null;log('操作','選擇 '+i+' G 針頭');if(i!==18)s.errors.rightNeedle=true;else s.rightNeedle=true;tempMsg='';refresh();return}
 if(a==='grab'){
 if(s.needle!==18){tempMsg='此規格不符合本題。請換一支針頭再試。';right();return}
 s.picked=!s.picked;s.position=null;log('操作',s.picked?'拿起針筒':'放回針筒');refresh();return
 }
 if(a==='fluid'&&s.position==='correct'&&s.picked&&s.needle===18&&s.a.explain){s.aspirated=true;s.a.fluid=2;log('操作','完成抽吸，顯示黃色液體');refresh()}
}
document.addEventListener('click',e=>{const el=e.target.closest('[data-do]');if(el&&!el.disabled)action(el.dataset.do,e)})
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&!box.open&&$('.enlarged'))action('expand',e)})
document.addEventListener('submit',e=>e.preventDefault())
window.speechSynthesis?.getVoices()
screen=s.uiScreen||(s.stage===2?'study':s.stage===4?'jaw':'room');reply=s.uiReply||''
draw()



function fitEmbedded(){
 if(window.self===window.top||!window.matchMedia)return
 const root=document.documentElement,body=document.body
 const toggle=document.createElement('button')
 toggle.type='button';toggle.className='frameToggle';toggle.hidden=true
 document.querySelector('.brand').after(toggle)
 let forced=null
 function size(){
   const portrait=window.innerHeight>window.innerWidth*1.14&&window.innerWidth>=600
   const scaled=portrait&&window.innerHeight>=1230&&window.innerWidth<=1280
   const compact=portrait&&(forced??scaled)
   body.classList.toggle('fit',compact);root.classList.toggle('portraitFrame',compact)
   body.classList.toggle('frameChoice',portrait)
   toggle.hidden=!portrait;toggle.textContent=compact?'滿寬':'窄版'
   if(compact)root.style.setProperty('--fitWidth',Math.floor(window.innerWidth/2)+'px')
   else root.style.removeProperty('--fitWidth')
 }
 toggle.onclick=()=>{forced=!body.classList.contains('fit');size()}
 window.addEventListener('resize',size);size()
}
fitEmbedded()
