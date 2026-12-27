(()=>{
'use strict';
const $=byId,canvas=$('city'),panel=$('panel'),article=$('article'),box=$('diorama');
let idx=temples.indexOf(site),turn=0,active=null,moved=false,scheduled=0,stream=null,animation=null,printing=null;
const pins=temples.map((t,i)=>{
 const el=document.createElement('button');el.className='marker';el.setAttribute('aria-label',t.name+'，'+t.nickname);
 el.onclick=()=>{if(!moved)select(i)};el.innerHTML='<b><i>'+roman(i)+'</i>'+t.name+'</b>';$('markers').appendChild(el);return el
});
function paintMap(){
 scheduled=0;
 const w=Math.max(330,box.clientWidth),px=Math.min(2.25,Math.max(1.01,w*devicePixelRatio/900));
 canvas.width=Math.round(900*px);canvas.height=Math.round(750*px);
 const pts=moonCity(canvas,turn,idx,px);
 pins.forEach((el,i)=>{
   el.style.left=(pts[i][0]/9)+'%';el.style.top=(pts[i][1]/7.5)+'%';el.setAttribute('aria-pressed',String(i===idx))
 })
}
function request(){if(!scheduled)scheduled=requestAnimationFrame(paintMap)}
box.addEventListener('pointerdown',e=>{
 if(active||e.button!==0)return;
 active={x:e.clientX,a:turn,id:e.pointerId};moved=false
});
box.addEventListener('pointermove',e=>{
 if(!active||e.pointerId!==active.id)return;
 let d=(e.clientX-active.x)/box.clientWidth;
 if(!moved&&Math.abs(d*box.clientWidth)<5)return;
 moved=true;box.setPointerCapture(e.pointerId);turn=Math.max(-.186,Math.min(.191,active.a+d*.82));request()
});
function drop(e){if(e.pointerId===active?.id){active=null;setTimeout(()=>moved=false,40)}}
box.onpointerup=box.onpointercancel=box.onlostpointercapture=drop;
window.addEventListener('resize',request);
function select(i,url=true){
 idx=(i+4)%4;const t=temples[idx];
 $('title').textContent=t.name;$('story').textContent=t.story;$('ribbon').textContent=t.nickname;
 $('seal').innerHTML=stamped(t)?stamp(t):'';$('count').textContent=countStamps()+'/4';
 $('cover').src=t.id+'.webp?v=28e';$('cover').alt=t.name+'・'+t.nickname+'的 3D 場景';
 $('enter').href='./tour.html?site='+t.id;
 if(url)history.replaceState(null,'','?site='+t.id);
 request()
}
function cleanup(){
 hush();if(stream){stream.getTracks().forEach(x=>x.stop());stream=null}cancelAnimationFrame(animation);animation=null;printing=null
}
function dismiss(){panel.close();if(location.hash)history.replaceState(null,'','?site='+temples[idx].id)}
function show(title,body){
 cleanup();article.innerHTML='<h2>'+title+'</h2>'+body;
 if(!panel.open)panel.showModal();article.scrollTop=0
}
$('close').onclick=dismiss;panel.onclose=()=>{cleanup();if(location.hash)history.replaceState(null,'','?site='+temples[idx].id)};
panel.onclick=e=>{if(e.target===panel)dismiss()};
function linkTo(t,label='開始漫遊'){return '<a class="action" href="tour.html?site='+t.id+'">'+label+' →</a>'}
$('prev').onclick=()=>select(idx-1);$('next').onclick=()=>select(idx+1);
$('listen').onclick=()=>{
 const t=temples[idx];
 show(t.nickname,'<p>'+t.story+'</p>'+audioUI()+'<p class="note">中文、英文、日文由裝置朗讀。實際可用語音依瀏覽器而異。</p>'+linkTo(t,'前往'+t.name));
 connectAudio(t,t.name+'。'+t.story);$('speak').click()
};
$('find').onclick=()=>{
 const choices=[['我想認識新朋友',2],['我想和心儀的人更靠近',0],['我想讓感情升溫',1],['我想化解彼此的心結',3],['我想放下不適合的關係',0]];
 show('今天，想求哪一種緣？','<p>依府城四位月老的民間故事，挑一間作為出發點。</p><div class="stoplist">'+choices.map(([z],i)=>'<button data-n="'+i+'"><em>'+roman(i)+'</em>'+z+'<span>→</span></button>').join('')+'</div><p class="note">選擇不會儲存，也不需要提供個人資料。</p>');
 article.querySelectorAll('[data-n]').forEach(b=>b.onclick=()=>{
   const n=choices[+b.dataset.n][1],t=temples[n];select(n);
   show(t.name+'・'+t.nickname,'<p>'+t.story+'</p><div class="callout">'+t.rite+'</div>'+linkTo(t,'從這裡出發')+'<div class="row"><button id="again">再選一次</button><button id="see">看地圖</button></div>');
   $('again').onclick=()=>$('find').click();$('see').onclick=dismiss
 })
};
function details(t){
 show(t.full||t.name,'<p>'+t.addr+'<br>'+outside(sight(t),'台南旅遊網')+'</p><p>'+t.visit+'</p><p>'+outside(mapURL('台南 '+t.near),'順遊 '+t.near)+'</p><a class="action" rel="noopener noreferrer" target="_blank" href="'+mapURL(address(t))+'">用 Google 地圖前往 ↗</a><div class="row"><button id="whole">四廟散步</button><button id="shareSpot">本廟 QR Code</button></div><p class="note">行前請確認開放時間，參拜及拍攝方式以各廟現場公告為準。</p>');
 $('whole').onclick=route;$('shareSpot').onclick=()=>showQR(t)
}
$('go').onclick=()=>details(temples[idx]);
function route(){
 const order=[2,0,1,3].map(i=>temples[i]),path=order.map(address);
 show('從成功路走到中正路','<p>從北區往南走，將相鄰的武廟和大天后宮排在一起，最後走進文學館旁的小巷。</p><ol class="stops">'+order.map((t,i)=>'<li><b>'+roman(i)+'　'+(t.full||t.name)+'</b><small>'+t.addr+'</small><div>'+outside(mapURL(address(t)),'看位置')+'　'+outside(mapURL('台南 '+t.near),'順遊 '+t.near)+'</div></li>').join('')+'</ol><a class="action" target="_blank" rel="noopener noreferrer" href="'+routeURL(path[0],path[3],path.slice(1,3))+'">開啟四廟步行導航 ↗</a><p>沿途想吃點心，可繞到'+outside(mapURL('台南 水仙宮市場'),'水仙宮市場')+'，找找鳳片、蒜茸枝等台南傳統茶點。</p><p class="note">這是建議行程。部分手機地圖會略過中途站，也可以逐站點「看位置」。實際路況以現場為準。</p>')
}
$('walk').onclick=route;
function passport(){
 const n=countStamps();
 show('姻緣護照　'+n+'/4','<p>'+(n===4?'四枚印章都收齊了，替這趟府城散步留張紀念吧。':'進入任一間廟，按「帶我找月老」。抵達後讀故事、蓋下這一站的印章。')+'</p><div class="pass">'+temples.map((t,i)=>'<button data-temple="'+i+'">'+stamp(t,stamped(t))+'<b>'+t.name+'</b><small>'+(stamped(t)?'已蓋章':'前往集章 →')+'</small></button>').join('')+'</div><p class="note">印章存在這個瀏覽器。清除網站資料會清除進度，換裝置不會同步。</p>'+(n===4?'<button id="create" class="action">製作良緣紀念卡</button>':'<p class="callout">再收集 '+(4-n)+' 枚，解鎖個人紀念卡。</p>')+'<button id="cam" class="next">拍一張月老合照</button>');
 article.querySelectorAll('[data-temple]').forEach(b=>b.onclick=()=>{location.href='./tour.html?site='+temples[+b.dataset.temple].id});
 if(n===4)$('create').onclick=card;
 $('cam').onclick=selfie
}
$('book').onclick=passport;
function letter(a,x,y,content,size,color){
 a.textAlign='center';a.textBaseline='middle';a.fillStyle=color;a.font='700 '+size+'px "Noto Serif TC","Songti TC","Noto Serif CJK TC",serif';a.fillText(content,x,y)
}
function toPNG(c){return new Promise(resolve=>c.toBlob(resolve,'image/png'))}
function download(c,name){
 const a=document.createElement('a');a.href=c.toDataURL('image/png');a.download=name+'.png';document.body.appendChild(a);a.click();a.remove()
}
function saveButtons(c,name){
 $('save').onclick=()=>download(c,name);
 $('share').onclick=async()=>{
   try{
     const file=new File([await toPNG(c)],name+'.png',{type:'image/png'});
     if(navigator.canShare?.({files:[file]}))await navigator.share({files:[file],title:name});
     else $('status').textContent='此瀏覽器未提供檔案分享，請先存成圖片，再從相簿分享。'
   }catch(e){if(e.name!=='AbortError')$('status').textContent='可以使用「儲存圖片」從相簿分享。'}
 }
}
const saveUI='<div class="row"><button id="save" class="action">儲存圖片</button><button id="share">分享</button></div><p id="status" class="note" aria-live="polite"></p>';
function card(){
 show('我的良緣紀念卡','<label>署名（可留白）<input id="name" maxlength="12" placeholder="府城旅人" autocomplete="off"></label><canvas id="card" width="960" height="1320"></canvas>'+saveUI);
 const c=$('card'),a=c.getContext('2d'),city=document.createElement('canvas');city.width=1800;city.height=1500;moonCity(city,0,idx,2);
 function draw(){
   a.fillStyle='#11353b';a.fillRect(0,0,960,1320);a.drawImage(city,18,109,924,770);a.fillStyle='#fff0ce';a.fillRect(0,853,960,467);
   a.strokeStyle='#cb9e62';a.lineWidth=3;a.strokeRect(27,27,906,1266);
   letter(a,480,101,'月 下 良 緣',63,'#ffe8b4');
   letter(a,480,923,($('name').value.trim()||'府城旅人')+' 的姻緣護照',43,'#24433f');
   temples.forEach((t,i)=>{
     const x=166+209*i;a.save();a.translate(x,1050);a.rotate((i%2?1:-1)*.055);a.strokeStyle=t.ink;a.lineWidth=6;a.strokeRect(-62,-62,124,124);a.lineWidth=2;a.strokeRect(-53,-53,106,106);
     letter(a,0,2,t.word,72,t.ink);a.restore();letter(a,x,1151,t.name,26,'#723424')
   });
   letter(a,480,1227,'四廟結緣　·　'+new Date().toLocaleDateString('zh-TW',{timeZone:'Asia/Taipei'}),26,'#6f6046')
 }
 $('name').oninput=draw;draw();saveButtons(c,'月下良緣_四廟紀念卡')
}
async function selfie(){
 const t=temples[idx];
 show('與'+t.nickname+'合照','<p>用前鏡頭拍一張府城紀念照。照片只在裝置上處理，不會上傳。請在允許拍攝的地方使用。</p><video id="cameraFeed" autoplay playsinline muted></video><canvas id="card" width="900" height="1120" hidden></canvas><button id="snap" class="action">開啟前鏡頭</button><div hidden id="exports">'+saveUI+'</div>');
 const c=$('card'),a=c.getContext('2d'),video=$('cameraFeed'),btn=$('snap'),img=new Image();img.src=t.id+'.webp?v=28e';
 let ready=false;
 function draw(){
   if(!stream)return;
   const w=video.videoWidth,h=video.videoHeight;
   if(w&&h){
     const f=Math.max(900/w,963/h);a.save();a.translate(900,0);a.scale(-1,1);a.drawImage(video,(900-w*f)/2,(963-h*f)/2,w*f,h*f);a.restore();
     a.fillStyle='#143735';a.fillRect(0,961,900,159);a.strokeStyle='#edca86';a.lineWidth=5;a.strokeRect(18,18,864,1084);
     a.save();a.beginPath();a.arc(717,868,143,0,Math.PI*2);a.clip();a.drawImage(img,515,726,403,285);a.restore();a.stroke();
     letter(a,300,1034,'月下良緣・'+t.name,46,'#ffefd4');letter(a,717,1059,t.nickname,33,'#ffd392');ready=true
   }
   animation=requestAnimationFrame(draw)
 }
 btn.onclick=async()=>{
   if(ready){cleanup();$('exports').hidden=false;btn.hidden=true;saveButtons(c,'府城合照');return}
   btn.disabled=true;
   try{
     await img.decode();
     const media=await navigator.mediaDevices.getUserMedia({audio:false,video:{facingMode:'user'}});
     if(!panel.open||!video.isConnected){media.getTracks().forEach(t=>t.stop());return}
     stream=media;video.srcObject=media;await video.play();if(!stream)return;
     c.hidden=false;btn.textContent='拍照';draw()
   }catch{cleanup();btn.textContent='未能開啟相機，按此再試'}finally{btn.disabled=false}
 }
}
function showQR(t){
 show(t?t.name:'分享府城漫遊','<p>掃描這個 QR Code，直接開啟'+(t?t.name+'的 3D 場景':'四大月老總覽')+'。</p><canvas id="square"></canvas>'+saveUI+'<div class="stoplist">'+[null,...temples].map((x,i)=>'<button data-code="'+i+'">'+(x?x.name:'四廟總覽')+'<span>QR ↗</span></button>').join('')+'</div>');
 const c=$('square'),a=c.getContext('2d'),r=codes[t?.id||'all'];c.height=c.width=(r.length+8)*14;a.fillStyle='white';a.fillRect(0,0,c.width,c.height);a.fillStyle='#112b29';
 r.forEach((row,y)=>Array.from(row,(v,x)=>{if(v==='1')a.fillRect((x+4)*14,(y+4)*14,14,14)}));
 saveButtons(c,(t?t.name:'四大月老')+'_QR');article.querySelectorAll('[data-code]').forEach(b=>b.onclick=()=>showQR(temples[+b.dataset.code-1]))
}
$('qr').onclick=()=>showQR(null);
$('info').onclick=()=>{
 show('月下良緣','<p>一趟可以自己走的台南四大月老文化之旅。首頁是可轉動的立體縮景，廟內可自由走動。民俗故事因傳承而有不同說法，線上行禮與擲筊為文化體驗。</p><p>空間依公開資料和照片重建，部分階梯、距離、配殿、神像背面及街景經簡化。首頁的四張場景圖由模型實際渲染。</p><p>原有的'+outside('../wumiao-3d/','武廟十站參拜')+'仍可單獨使用。</p><div class="credits"><h3>祀典武廟</h3>'+outside(sight(temples[0]),'台南旅遊網')+temples.map(t=>sources[t.id]).join('')+'<h3>沿途茶點</h3>'+outside('https://www.twtainan.net/zh-tw/event/newsdetail/7804/','台南旅遊網・水仙宮市場')+'<p>本平台非廟方官方網站。引用的攝影及其改作部分依各來源所列授權分享。</p></div>')
};
window.addEventListener('pagehide',cleanup);
window.addEventListener('pageshow',()=>select(idx,false));window.addEventListener('storage',()=>select(idx,false));
select(idx,false);if(location.hash==='#passport')passport()
})();