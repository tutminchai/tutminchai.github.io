'use strict';
const $=id=>document.getElementById(id);
const drawings={
 play:'<path fill="currentColor" stroke="none" d="M5 4.6C5 3 6.1 2.3 7.5 3.1l13 7.5c1.2.7 1.2 2.2 0 2.9L7.5 21c-1.4.8-2.5.1-2.5-1.5Z"/>',
 download:'<path d="M12 3v12m-5-5 5 5 5-5M4 15v5h16v-5"/>',
 book:'<path d="M12 6c-2-2-6-3-10-2v15c4-1 8 0 10 2 2-2 6-3 10-2V4c-4-1-8 0-10 2Zm0 0v15"/>',
 search:'<circle cx="10.5" cy="10.5" r="7.5"/><path d="m16 16 5 5"/>',
 close:'<path d="m6 6 12 12M6 18 18 6"/>',right:'<path d="m9 5 7 7-7 7"/>',arrow:'<path d="M3 12h18m-7-7 7 7-7 7"/>',
 grid:'<rect x="3" y="3" width="7" height="7" rx="1.5"/><rect x="14" y="3" width="7" height="7" rx="1.5"/><rect x="3" y="14" width="7" height="7" rx="1.5"/><rect x="14" y="14" width="7" height="7" rx="1.5"/>',
 copy:'<rect x="8" y="8" width="13" height="13" rx="2"/><path d="M4 16H3V3h13v1"/>',
 code:'<path d="m6 7-5 5 5 5m12-10 5 5-5 5m-4-14L10 21"/>',
 qr:'<path d="M3 3h6v6H3zM15 3h6v6h-6zM3 15h6v6H3zM15 15h2v2h-2zm5 1v5h-4m-4-9h4m5 0h-1m-8 6v3M7 12H3"/>',
 print:'<path d="M6 8V3h12v5M6 18H3V8h18v10h-3M6 14h12v7H6zm11-3h1"/>',
 expand:'<path d="M3 9V3h6m6 0h6v6m0 6v6h-6m-6 0H3v-6"/>',
 page:'<path d="M5 2h9l5 5v15H5zm9 0v6h5M8 12h8m-8 4h6"/>',
 spark:'<path d="m10 4 2.1 6.4L18 13l-5.9 2.4L10 22l-2.2-6.6L2 13l5.8-2.6ZM19 2v6m-3-3h6"/>',
 link:'<path d="m9 15 6-6m-4-3 2-2a5 5 0 0 1 7 7l-2 2m-5 5-2 2a5 5 0 0 1-7-7l2-2"/>'
};
const icon=s=>'<svg class="icon" aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">'+drawings[s]+'</svg>';
const btn=(label,act,ic,cl='',i='')=>'<button class="btn '+cl+'" data-action="'+act+'" data-id="'+i+'">'+(ic?icon(ic):'')+label+'</button>';
const go=(label,path,ic='',cl='')=>'<a class="btn '+cl+'" href="#'+path+'">'+(ic?icon(ic):'')+label+'</a>';
const pad=n=>String(n).padStart(2,'0');
const chapter=n=>'ch'+pad(n);
const canonical='https://tutminchai.github.io/AI-Game-Book/';
const linkTo=n=>canonical+(n?'#'+chapter(n):'');
const launch=x=>[11,12].includes(x.n)?'開啟工具':'立即試玩';
const tag='<script src="p5.min.js"></script>';
function gameFile(x){return x.raw.replace(tag,()=>engine)}
const encodeForScript=s=>JSON.stringify(s).replace(/</g,'\\u003c');
function labFile(x){return x.layout.replace('@@P5@@',()=>encodeForScript(engine)).replace('@@SOURCE@@',()=>encodeForScript(x.raw))}
const allGames=[1,3,5,6,7,8,9,10].map(n=>lessons[n-1]);
const parts={'1':'遊戲製作入門','3':'英語與國語文','6':'數學','9':'自然與社會','11':'教學與分享'};
const art=x=>'<div class="cover" aria-hidden="true" style="--left:'+(x.art%2?'99.4':'0.6')+'%;--top:'+(.25+Math.floor(x.art/2)*33.16)+'%"></div>';
const related={1:2,2:1,3:4,4:3,11:12,12:11};
const esc=s=>s.replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');
let subject='全部',search='',lastY=0,lastPath='',current=0,noticeTimer,zipBusy=false;
function note(t){clearTimeout(noticeTimer);$('toast').textContent=t;$('toast').hidden=false;noticeTimer=setTimeout(()=>$('toast').hidden=true,3500)}
function save(file,name,type='text/html;charset=utf-8'){
 const a=document.createElement('a'),blob=file instanceof Blob?file:new Blob([file],{type});
 a.download=name;a.href=URL.createObjectURL(blob);document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(a.href),30000)
}
function dial(title,body){
 $('dialtitle').textContent=title;$('dialbody').innerHTML=body;
 if(!$('modal').open)$('modal').showModal();
 $('modal').scrollTop=0;
}
async function copyText(txt){
 try{await navigator.clipboard.writeText(txt);
 if($('modal').open){let el=$('dialbody').querySelector('.copyok')||document.createElement('p');el.className='copyok';el.setAttribute('role','status');el.textContent='已複製到剪貼簿';$('dialbody').append(el)}
 else note('已複製到剪貼簿')}
 catch{dial('選取並複製文字','<p>瀏覽器未開放自動複製，請複製下方選取的文字。</p><textarea id="manual" readonly></textarea>');$('manual').value=txt;$('manual').focus();$('manual').select()}
}
function share(n){
 const link=linkTo(n),q=qrcode(0,'M');q.addData(link);q.make();
 const sz=q.getModuleCount(),c=document.createElement('canvas'),u=18;c.width=c.height=(sz+8)*u;const g=c.getContext('2d');
 g.fillStyle='#fff';g.fillRect(0,0,c.width,c.height);g.fillStyle='#061b29';
 for(let i=0;i<sz;i++)for(let j=0;j<sz;j++)if(q.isDark(i,j))g.fillRect((j+4)*u,(i+4)*u,u,u);
 dial(n?'第 '+pad(n)+' 章　'+lessons[n-1].title:'AI 遊戲教室', '<div class="qrarea"><img alt="分享網址的 QR Code" src="'+c.toDataURL()+'"><a href="'+link+'">'+link+'</a><div class="row">'+btn('複製連結','link','link','',n)+'<a class="btn primary" download="AI-Game-Lab-'+(n?chapter(n):'home')+'.png" href="'+c.toDataURL()+'">'+icon('download')+'儲存圖碼</a></div></div><p>連結開啟公開原版。自行更換的題庫，請從遊戲內匯出後另外分享。</p>')
}
function help(){
 dial('第一次使用遊戲教室', '<h3>先玩一輪</h3><p>選一款遊戲，按「立即試玩」。想依書本進度練習，可從「章節索引」挑選第 1 至 12 章。</p><h3>換成自己的教材</h3><p>在第三章打開「編輯單字」，或到第十二章的「備課區」，貼入自己的詞彙，匯出遊戲給孩子。請用虛構題材，別輸入學生的姓名或成績。</p><h3>下載與修改</h3><p>「下載範例」會取得原版 HTML。要保存修改，請在「修改程式」中按「重新執行」，再按「下載遊戲」。整包 ZIP 請先解壓縮，以電腦瀏覽器開啟 Play.html 或 Lab.html。</p><h3>授課時分享</h3><p>按「分享」取得本章網址和 QR Code。學習單可直接列印。手機若只能預覽檔案，請改在瀏覽器中開啟網站。活動進度不會上傳，離開本章前請先保存所需資料。</p><div class="row">'+go('查看章節索引','chapters','book','primary')+btn('分享首頁','qr','qr')+'</div>')
}
function home(){
 return '<section class="hero"><div class="wrap"><div class="heroCopy"><div class="heroTag">'+icon('book')+'《生成式 AI 遊戲開發實戰》隨書平台</div><h1>AI 遊戲教室</h1><p>和孩子一起玩，也一起改遊戲。<br>從 8 款跨學科遊戲開始，用 AI 和 p5.js 做自己的教材。</p><div class="row">'+btn('探索遊戲','explore','play','primary')+btn('下載全部範例','all','download')+'</div></div></div></section>'+
 '<div class="wrap" id="games"><div class="sectionTitle"><h2>遊戲大廳 <span id="amount" class="nmark">8 款</span></h2><label class="searchbox">'+icon('search')+'<input id="search" type="search" aria-label="搜尋遊戲或主題" placeholder="搜尋遊戲或主題" value="'+esc(search)+'"></label></div><div class="toolbar"><div class="filters" id="subjects">'+['全部','英語','國語文','數學','自然','社會'].map(a=>'<button class="pill" data-action="filter" aria-pressed="'+(subject===a)+'">'+a+'</button>').join('')+'</div><a href="#chapters" class="navline">查看 12 章索引 '+icon('arrow')+'</a></div><div class="grid" id="cards"></div>'+
 '<section class="teaser"><div><h3>把這週的單字變成遊戲</h3><p>貼上五組英中詞彙，匯出有提示的家庭版或無提示的班級版。</p></div>'+go('開啟出題工具','ch12','code','primary')+'</section></div>'
}
function filterCards(){
 const term=search.trim().toLowerCase();
 const games=allGames.filter(x=>{
 const y=lessons[related[x.n]-1];
 let tags=[x.subject,x.grade,x.title,x.desc,x.skill,x.sub,x.n===3?'英文 鍵盤 射擊 apple':x.n===10?'地理 台南 地圖':x.n===9?'科學':x.n===5?'中文 國文 語文':'',y?.title,y?.desc,y?.sub].join(' ').toLowerCase();
 return (subject==='全部'||x.subject===subject)&&tags.includes(term)
 });
 $('amount').textContent=games.length+' 款';
 $('cards').innerHTML=games.map(x=>{
 const range=x.n===1?'01–02':x.n===3?'03–04':pad(x.n);
 return '<article class="card" data-sub="'+x.subject+'"><div class="cardPic">'+art(x)+'<span class="chip">CH '+range+'</span></div><div class="cardContent"><div class="cardMeta"><span class="badge">'+x.subject+'</span>'+x.grade+'</div><h3><a class="openLink" href="#'+chapter(x.n)+'">'+x.title+'</a></h3><p>'+x.desc+'</p><div class="cardBottom">'+go('立即試玩',chapter(x.n),'play','primary')+btn('下載範例','game','download','',x.n)+'</div></div></article>'
 }).join('')||'<div class="empty"><p>目前的篩選條件找不到遊戲。</p>'+btn('顯示全部遊戲','clear','grid')+'</div>'
}
function inner(title,desc,body){return '<div class="wrap inner"><div class="crumb"><a href="#home">遊戲大廳</a>'+icon('right')+title+'</div><h1>'+title+'</h1><p class="lead">'+desc+'</p>'+body+'</div>'}
function chapters(){
 return inner('章節索引','選擇書中的章節，直接進入對應的遊戲或教學工具。',lessons.map(x=>{
 let a=x.n;
 return (parts[a]?'<h2 class="part">'+parts[a]+'</h2>':'')+'<div class="item" data-sub="'+x.subject+'"><span class="idx">'+pad(a)+'</span><a class="itemtitle" href="#'+chapter(a)+'"><strong>'+x.title+'</strong><span>'+x.sub+'</span></a><span class="badge">'+x.subject+'</span><div class="tools">'+go(launch(x),chapter(a),'play','primary')+btn('下載範例','game','download','',a)+btn('分享','qr','qr','',a)+'</div></div>'
 }).join(''))
}
function resources(){
 return inner('教學資源','每章一組可複製的提示詞，配合三個操作步驟和三道延伸題。', '<div class="teaser"><div><h3>一起備課</h3><p>選一章試玩，或一次列印全套 12 份公開學習單。</p></div><div class="tools">'+btn('整套學習單','sheet','print','',0)+btn('下載全部範例','all','download','primary')+'</div></div>'+
 lessons.map(x=>'<div class="item"><span class="idx">'+pad(x.n)+'</span><a class="itemtitle" href="#'+chapter(x.n)+'"><strong>'+x.title+'</strong><span>'+x.skill+'　·　'+x.grade+'</span></a><div class="tools">'+btn('AI 提示詞','prompt','spark','',x.n)+btn('學習單','sheet','page','',x.n)+go('改程式',chapter(x.n)+'/lab','code')+'</div></div>').join(''))
}
function updates(){
 return inner('更新紀錄','每次改版都會列出受影響的章節，供讀者核對。','<div class="paper"><div class="badge">v1.0　·　2026.12.26</div><h2>開放第一版隨書範例</h2><p>八款學習遊戲、十二章範例與程式練習室開放使用。各章附公開練習用的提示詞、學習單和分享圖碼。</p><p>第十二章公開版提供家庭版和班級版匯出，保留遊戲核對用的單字，適合平時練習。公開下載不含書稿、教師解答或進階教材。</p><div class="row">'+btn('下載 v1.0 範例','all','download','primary')+go('查看章節','chapters','book')+'</div></div>')
}
function worksheet(lesson){
 let all=lesson?[lesson]:lessons;
 return '<!doctype html><html lang="zh-Hant"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>AI 遊戲教室｜'+(lesson?lesson.title:'全套')+'學習單</title><style>'+
 '@page{size:A4 portrait;margin:16mm 18mm}*{box-sizing:border-box}body{margin:0;font:16px/1.65 system-ui,sans-serif;color:#123044;background:#eff5f4}button{background:#006e5d;color:white;font:inherit;font-weight:700;padding:10px 18px;border:0;border-radius:8px;cursor:pointer}nav{display:flex;justify-content:center;margin:18px auto}article{margin:12px auto;background:white;max-width:800px;padding:5%;border-radius:12px;break-after:page}article:last-child{break-after:auto}small{font-weight:700;letter-spacing:.04em}h1{font-size:26px;margin:8px 0 10px}h2{font-size:18px;margin:1em 0 .2em;border-bottom:2px solid #244858}ol{padding-left:1.8em;margin:.4em 0}li{padding:.2em 0}p{margin:1.1em 0 0}div{height:2em;border-bottom:1px solid #9cabad}footer{font-size:.84em;color:#48626a;margin-top:2em;overflow-wrap:anywhere}@media print{body{font-size:11pt;color:#111;background:#fff}nav{display:none}article{margin:0;padding:0}p,li{break-inside:avoid}div{height:2.4em}}'+
 '</style><nav><button onclick="window.print()">列印或另存 PDF</button></nav>'+
 all.map(x=>'<article><small>AI Game Lab　／　第 '+pad(x.n)+' 章　／　'+x.subject+'</small><h1>'+x.title+'　學習單</h1>日期　＿＿＿＿＿＿　　小組　＿＿＿＿＿＿<h2>先動手試一試</h2><ol>'+x.steps.map(s=>'<li>'+esc(s)+'</li>').join('')+'</ol><h2>記下你的發現</h2>'+x.questions.map((q,i)=>'<p>'+(i+1)+'．'+esc(q)+'</p><div></div><div></div><div></div>').join('')+'<footer>開啟遊戲　'+linkTo(x.n)+'</footer></article>').join('')+'</html>'
}
function paper(n){
 dial((n?lessons[n-1].title:'全套 12 章')+'學習單','<div class="actionline">'+btn('下載學習單','saveSheet','download','',n)+btn('列印或另存 PDF','print','print','primary')+'</div><iframe title="學習單預覽" id="sheet"></iframe>');
 $('sheet').srcdoc=worksheet(lessons[n-1])
}
function promptPanel(x){
 dial('第 '+pad(x.n)+' 章　AI 提示詞','<p>複製這段文字，換成想練習的主題，再貼給 ChatGPT。使用前請逐題核對。</p><blockquote>'+esc(x.prompt)+'</blockquote><div class="row">'+btn('複製提示詞','clip','copy','primary',x.n)+btn('存成文字檔','promptFile','download','',x.n)+'</div>')
}
function single(x,lab){
 const i=x.n,other=lessons[related[i]-1],id=chapter(i);
 return '<div class="wrap inner lesson"><div class="crumb"><a href="#home">遊戲大廳</a>'+icon('right')+'<a href="#chapters">章節索引</a>'+icon('right')+'第 '+pad(i)+' 章</div>'+
 '<div class="boardbar"><div><h1>'+x.title+'</h1><p>'+x.subject+'　／　'+x.grade+'　／　'+x.skill+'</p></div><div class="tools">'+btn('分享','qr','qr','',i)+btn('下載範例','game','download','primary',i)+'</div></div>'+
 '<div class="tabs"><a href="#'+id+'" '+(!lab?'aria-current="page"':'')+'>'+icon('play')+launch(x)+'</a><a href="#'+id+'/lab" '+(lab?'aria-current="page"':'')+'>'+icon('code')+'修改程式</a><button data-action="prompt" data-id="'+i+'">'+icon('spark')+'AI 提示詞</button><button data-action="sheet" data-id="'+i+'">'+icon('page')+'學習單</button><button id="full" data-action="full">'+icon('expand')+'放大</button></div>'+
 '<div class="activity '+(lab?'labmode':'')+'" id="activity"><div class="stage" id="stage"><iframe title="'+x.title+(lab?'程式練習室':'互動範例')+'" id="playframe" sandbox="allow-scripts allow-downloads allow-forms allow-modals"></iframe><button class="exit" data-action="full" hidden>'+icon('close')+' 縮小</button></div>'+
 '<aside class="guide"><h2>'+ (lab?'修改並保存':'操作步驟')+'</h2><ol>'+(lab?['在程式區搜尋想修改的文字或數字。','修改一處後按「重新執行」，在預覽區測試。','用練習室內的「下載遊戲」保存修改。離開時未儲存的內容會消失。']:x.steps).map(s=>'<li>'+esc(s)+'</li>').join('')+'</ol>'+
 (other?'<a class="nextlesson" href="#'+chapter(other.n)+'"><small>延伸練習　／　第 '+pad(other.n)+' 章</small><b>'+other.title+' '+icon('arrow')+'</b></a>':'')+
 '</aside></div><div class="bottomBar"><span>下載範例會取得公開原版。修改程式後，請在練習室按「下載遊戲」。</span><div class="tools">'+btn('下載練習室','lab','code','',i)+btn('下載原始碼','source','download','',i)+'</div></div></div>'
}
function loadStage(x,lab) {
 const frame=$('playframe');
 const html=lab?labFile(x):gameFile(x);
 // Measure only the original frame, with no same-origin access.
 const measure='<script>document.currentScript.remove();addEventListener("load",()=>{const m=document.querySelector("main")||document.body;const update=()=>parent.postMessage({size:Math.ceil(m.offsetHeight+Math.max(0,m.getBoundingClientRect().top+scrollY)*2+4)},"*");new ResizeObserver(update).observe(m);update()});</script>';
 frame.srcdoc=html.replace(/<meta charset=[^>]+>/i,a=>a+measure)
}
window.addEventListener('message',e=>{
 const f=$('playframe');if(!f||e.source!==f.contentWindow||!Number.isFinite(e.data?.size))return;
 f.style.height=Math.min(2400,Math.max(240,e.data.size))+'px'
});
function big(on){
 const box=$('stage');if(!box)return;
 box.classList.toggle('max',on);box.querySelector('.exit').hidden=!on;document.body.classList.toggle('locked',on);
 if(on)box.querySelector('.exit').focus();else $('full').focus({preventScroll:true})
}
async function all(){
 if(zipBusy)return;
 zipBusy=true;const b=[...document.querySelectorAll('[data-action="all"]')],old=b.map(a=>a.innerHTML);
 b.forEach(a=>{a.disabled=true;a.textContent='正在打包…'});
 try{const file=await makeBundle();save(file,'AI-Game-Book-v1.0.zip');note('已準備 12 章公開範例，請解壓縮後開啟 Play.html。')}
 catch{note('打包失敗，請重新整理或改用單章下載。')}
 finally{zipBusy=false;b.forEach((a,i)=>{a.disabled=false;a.innerHTML=old[i]})}
}
function route(){
 let path=location.hash.slice(1)||'home',m=path.match(/^ch(0[1-9]|1[0-2])(\/lab)?$/);
 if(path==='main')path='home';
 if(!m&&!['home','chapters','updates','resources'].includes(path))path='home';
 if(lastPath==='home')lastY=scrollY;
 if($('modal').open)$('modal').close();document.body.classList.remove('locked');
 current=m?+m[1]:0;const x=lessons[current-1];
 document.querySelectorAll('#nav a').forEach(a=>{if(a.hash==='#'+(m?'chapters':path))a.setAttribute('aria-current','page');else a.removeAttribute('aria-current')});
 $('main').innerHTML=m?single(x,!!m[2]):({home,chapters,updates,resources})[path]();
 if(m)loadStage(x,!!m[2]);
 if(path==='home'){filterCards();$('search').oninput=e=>{search=e.target.value;filterCards()}}
 document.title=(document.querySelector('main h1')?.textContent||'AI 遊戲教室')+'｜'+(m?'AI 遊戲教室':'生成式 AI 遊戲開發實戰');
 window.scrollTo(0,path==='home'&&lastPath&&lastPath!=='home'?lastY:0);lastPath=path
}
function filter(v){
 subject=v;
 document.querySelectorAll('#subjects button').forEach(a=>a.setAttribute('aria-pressed',a.textContent===subject));
 filterCards()
}
document.addEventListener('click',e=>{
 if(e.target.closest('a')?.hash==='#home'&&lastPath==='home'){e.preventDefault();window.scrollTo(0,0);return}
 const a=e.target.closest('button[data-action]');
 if(!a){if(e.target.closest('a[href^="#"]')&&$('modal').open)$('modal').close();return}
 let n=Number(a.dataset.id||0),x=lessons[n-1],file=x?'第'+pad(x.n)+'章_'+x.title:'AI遊戲教室';
 switch(a.dataset.action){
 case 'game':save(gameFile(x),file+'.html');note('請用瀏覽器開啟下載的 HTML 檔，可離線操作。');break;
 case 'lab':save(labFile(x),file+'_練習室.html');break;
 case 'source':dial('下載本章原始碼','<p>兩個檔案請放在同一資料夾。用文字編輯器修改 index.html，再用瀏覽器開啟查看結果。</p><div class="row">'+btn('index.html','html','download','primary',n)+btn('p5.min.js','engine','download','',n)+'</div><p><a class="navline" href="LICENSES.txt" target="_blank" rel="noopener">查看程式庫授權</a></p>');break;
 case 'html':save(x.raw,'index.html');break;
 case 'engine':save(engine.match(/<script>([\s\S]*?)<\/script>/)[1],'p5.min.js','text/javascript');break;
 case 'prompt':promptPanel(x);break;
 case 'promptFile':save('\ufeff'+x.prompt,file+'_提示詞.txt','text/plain;charset=utf-8');break;
 case 'clip':copyText(x.prompt);break;
 case 'sheet':paper(n);break;
 case 'saveSheet':save(worksheet(x),file+'_學習單.html');break;
 case 'print':$('sheet').contentWindow.print();break;
 case 'help':help();break;
 case 'full':big(!$('stage').classList.contains('max'));break;
 case 'qr':share(n);break;
 case 'link':copyText(linkTo(n));break;
 case 'all':all();break;
 case 'explore':$('games').scrollIntoView({behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'auto':'smooth'});break;
 case 'filter':filter(a.textContent);break;
 case 'clear':search='';$('search').value='';filter('全部');break;
 }
});
$('close').onclick=()=>$('modal').close();
$('modal').setAttribute('aria-labelledby','dialtitle');
$('modal').addEventListener('click',e=>{if(e.target===$('modal')){let r=e.target.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)e.target.close()}});
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&$('stage')?.classList.contains('max'))big(false)});
document.querySelectorAll('[data-icon]').forEach(e=>e.outerHTML=icon(e.dataset.icon));
window.addEventListener('hashchange',route);
history.scrollRestoration='manual';
route();
