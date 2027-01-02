import {nine,route,facts,key,zh,chant,choices,shuffle,nextStage,review} from './math.js';
import {icon} from './icons.js';

const app=document.querySelector('#app'), status=document.querySelector('#status');
const storageKey='forest99.v1';
let saved={};
try{saved=JSON.parse(localStorage.getItem(storageKey))||{}}catch{}
const stars=new Set(saved.stars||[]), tricky=new Set(saved.tricky||[]);
const history=saved.history||{};
let sound=saved.sound!==false;
function save(){
  try{ localStorage.setItem(storageKey,JSON.stringify({stars:[...stars],tricky:[...tricky],history,sound})); }catch{}
}
const synth=window.speechSynthesis;
let activeVoice,activeSpeech,voiceToken=0,speechTimeout,pageTimers=[],noticeTimer;
function detectVoice(){
  const list=synth?.getVoices?.()||[];
  const tw=list.filter(v=>/^zh[-_]TW/i.test(v.lang));
  activeVoice=tw.find(v=>/Meijia|美佳|Yating|雅婷/i.test(v.name))||tw[0]||
    list.find(v=>/^zh[-_]CN/i.test(v.lang));
}
detectVoice();
synth?.addEventListener?.('voiceschanged',detectVoice);
function notice(msg){
  status.textContent=msg;
  clearTimeout(noticeTimer); noticeTimer=setTimeout(()=>status.textContent='',2700);
}
function hush(){
  ++voiceToken;
  clearTimeout(speechTimeout);
  if(activeSpeech||synth?.speaking||synth?.pending) synth?.cancel();
  activeSpeech=null;
}
function later(fn,ms){
  const t=setTimeout(fn,ms); pageTimers.push(t);return t;
}
function stopPage(){
  pageTimers.forEach(clearTimeout);pageTimers=[];hush();
  document.querySelector('#sparkles').replaceChildren();
}
function say(text,done=null,delay=1800,rate=.88){
  hush();
  const token=voiceToken;
  let finished=false;
  function end(){if(finished||token!==voiceToken)return;finished=true;clearTimeout(speechTimeout);activeSpeech=null;done?.();}
  function fallback(){if(token!==voiceToken||finished)return;clearTimeout(speechTimeout);speechTimeout=setTimeout(end,delay);}
  if(!sound||!synth||!window.SpeechSynthesisUtterance){fallback();return;}
  try{
    const u=new SpeechSynthesisUtterance(text);
    if(activeVoice)u.voice=activeVoice;
    u.lang=activeVoice?.lang||'zh-TW';u.rate=rate;u.pitch=1.06;
    u.onend=end;u.onerror=fallback;activeSpeech=u;
    speechTimeout=setTimeout(end,Math.max(delay+1700,text.length*385+1200));
    if(synth.paused)synth.resume();
    synth.speak(u);
  }catch{fallback();}
}
const btn=(action,html,cls='',label='',data='')=>'<button type="button" class="'+cls+'" data-action="'+action+'"'+(label?' aria-label="'+label+'"':'')+(data!==''?' data-value="'+data+'"':'')+'>'+html+'</button>';
const mini=(action,i,label)=>btn(action,icon(i),'round cream',label);
const eq=f=>f.a+' × '+f.b+' = '+(f.a*f.b);
const full=f=>zh(f.a)+'乘以'+zh(f.b)+'，等於'+zh(f.a*f.b);
const phrase=f=>chant(f,true)+'。';
const number=n=>n===2?'兩':zh(n);
let screen='',round,bookA=2,bookTimer,bookPlaying=false;
let selected=route[nextStage(stars)]?.a||2;
const allFacts=route.flatMap(facts);
const stageNum=a=>route.findIndex(x=>x.a===a);
function total(a){return allFacts.filter(f=>f.a===a&&stars.has(key(f))).length;}
function meter(){
  return '<span class="star-count">'+icon('star')+'<strong>'+stars.size+'</strong><span>/ 81</span></span>';
}
function audioButton(){return mini('audio',sound?'sound':'off',sound?'關閉聲音':'開啟聲音');}
function frame(name,contents,back='home'){
  stopPage();bookPlaying=false;screen=name;document.body.dataset.page=name;
  const atHome=name==='home';
  const left=atHome?btn('map',meter(),'cream metric','已收集'+stars.size+'顆星星，查看關卡'):mini(back,back==='home'?'house':'close',back==='home'?'回首頁':'回選關卡');
  const right=(atHome?mini('share','share','分享遊戲連結'):'')+audioButton();
  app.innerHTML='<header><div>'+left+'</div><div>'+right+'</div></header>'+contents;
}
function home(){
  const finished=stars.size===81;
  const label=finished?'複習挑戰':stars.size?'繼續玩':'開始玩';
  frame('home','<section class="welcome"><h1><img src="./brand.webp" alt="九九乘法森林" draggable="false"></h1>'+
    btn('start',icon('play')+label,'mainPlay orange')+
    '<div class="homeOptions">'+btn('map',icon('map')+'選關卡','cream homeBtn')+btn('book',icon('book')+'口訣本','cream homeBtn')+'</div></section>');
}
function showMap(){
  const next=route[nextStage(stars)]?.a;
  const levels=nine.map(a=>btn('stage','<b>'+a+'</b><span>'+icon('star')+total(a)+' / 9</span>','level'+(next===a?' next':'')+(total(a)===9?' complete':''),a+'的乘法，已收集'+total(a)+'顆星星',a)).join('');
  frame('map','<section class="panel mapPanel"><h2>'+icon('map')+'選關卡</h2><div class="levelGrid">'+levels+'</div>'+
    (stars.size||tricky.size?btn('review',icon('replay')+(tricky.size?'再練易錯題':'星星複習'),'green med'):'<p class="hint">先從 <b>2</b> 開始吧！</p>')+'</section>');
  say('想玩哪一個數字？'+(!stars.size?'先從二開始吧！':''));
}
function showStage(a){
  selected=a;
  const branches=[0,1,2].map(n=>{
    const i=stageNum(a)+n;const set=facts(route[i]);
    return btn('go','<span>'+a+' × '+(n*3+1)+' ～ '+a+' × '+(n*3+3)+'</span><span class="marks">'+
      set.map(f=>icon('star',stars.has(key(f))?'':'blank')).join('')+'</span>','branch cream',a+'乘以'+(n*3+1)+'到'+a+'乘以'+(n*3+3),i);
  }).join('');
  frame('stage','<section class="panel stagePanel"><h2>'+a+'的乘法</h2><div class="branches">'+branches+'</div>'+btn('thisBook',icon('book')+'聽口訣','med green')+'</section>','map');
  say(zh(a)+'的乘法，選一組來玩吧！');
}
function showBook(a,playIntro=true){
  bookA=a;
  const tabs=nine.map(n=>btn('tab',n,'tab'+(a===n?' chosen':''),n+'的乘法',n)).join('');
  const items=nine.map(b=>btn('read','<strong>'+a+' × '+b+' = <em>'+a*b+'</em></strong><span>'+chant({a,b})+'</span>','fact','聽'+eq({a,b}),b)).join('');
  frame('book','<section class="panel book"><h2>'+icon('book')+'口訣本</h2><div class="tabs">'+tabs+'</div><div class="bookGrid">'+items+'</div><div class="controls">'+btn('auto',icon('play')+'全部聽','green med')+btn('playA',icon('map')+'練習'+a+'的乘法','orange med')+'</div></section>');
  if(playIntro)say(zh(a)+'的乘法。點一下，就能聽口訣。');
}
function endBook(){
  clearTimeout(bookTimer);bookPlaying=false;hush();
  const control=app.querySelector('[data-action=auto]');
  if(control)control.innerHTML=icon('play')+'全部聽';
  app.querySelectorAll('.reading').forEach(e=>e.classList.remove('reading'));
}
function readBook(b,auto=false){
  endBook();
  if(b>9||screen!=='book')return;
  if(!sound)toggleAudio(false);
  const f={a:bookA,b};bookPlaying=auto;
  if(auto)app.querySelector('[data-action=auto]').innerHTML=icon('stop')+'先停一下';
  app.querySelectorAll('.fact')[b-1].classList.add('reading');
  say(phrase(f),()=>{
    bookTimer=later(()=>{if(auto)readBook(b+1,true);else endBook();},auto?850:400);
  },1700,.8);
}
function newRound(stage,practice=null){
  const set=practice||facts(route[stage]);
  if(!set.length){newRound(0);return;}
  let q=shuffle(set);
  if(q.length>1&&q[0]===set[set.length-1])q.push(q.shift());
  round={stage,set,q,learn:!practice,k:0,answered:0,hadHelp:false,misses:new Set(),practice:!!practice};
  if(!practice)selected=set[0].a;
  present();
}
function current(){return round.learn?round.set[round.k]:round.q[round.k];}
function visual({a,b}){
  const perRow=b<=3?b:b===4?2:b<=6?3:3;
  const rows=Math.ceil(b/perRow);
  const inner=a<=2?a:a===4?2:3;
  const lines=Math.ceil(a/inner);
  const fruit='<i></i>'.repeat(a);
  let baskets='';
  for(let i=1;i<=b;++i){
    baskets+='<span class="basket"><span class="fruit">'+fruit+'</span><span class="wicker"></span><b class="subtotal">'+i*a+'</b></span>';
  }
  return '<div class="pile size'+rows+'" style="--cols:'+perRow+';--rows:'+rows+';--inner:'+inner+';--lines:'+lines+'" aria-hidden="true">'+baskets+'</div>';
}
function stageTitle(){
  const {learn,k,set,answered,practice,q}=round;
  const dots=set.map((_,i)=>icon('star',i<(learn?k+1:answered)?'':'blank')).join('');
  const repeated=!learn&&k>=set.length;
  const heading=learn?'跟著念':repeated?'再試一次':practice?'星星複習':'換你玩';
  return '<div class="steps"><strong>'+heading+'</strong><span class="marks">'+(repeated?icon('replay'):dots)+'</span></div>';
}
function prompt(){
  const f=current(),{a,b}=f;
  if(round.learn){
    const head=round.k===0?'跟我念。':'';
    say(head+'每籃'+number(a)+'顆，有'+number(b)+'籃。'+full(f)+'。'+phrase(f));
  }else say(zh(a)+'乘以'+zh(b)+'，是多少？'+(round.k===0?'點一下答案。':''));
}
function present(){
  const r=round,f=current(),{a,b}=f;
  const learn=r.learn;
  r.hadHelp=false;r.lock=false;r.counting=false;
  const amount=(!r.practice&&b<=3&&[1,2,5].includes(a))?2:3;
  const options=learn?'':choices(f,amount).map(n=>btn('answer',n,'answer cream','答案 '+n,n)).join('');
  const expression='<div class="equation"><b>'+a+'</b><span>×</span><b>'+b+'</b><span>=</span><b id="result" class="'+(learn?'':'mystery')+'">'+(learn?a*b:'?')+'</b></div>';
  const desc='每籃 '+a+' 顆，共 '+b+' 籃';
  const promptText=learn?chant(f):'一共有幾顆？';
  const label=r.k<r.set.length-1?'下一個':'換我玩';
  const help=btn('count',icon('bulb')+(learn?'數一數':'看提示'),'cream med');
  const buttons=learn?'<div class="controls">'+help+btn('next',icon('play')+label,'orange med')+'</div>':
    '<div class="answers">'+options+'</div><div class="controls helpers">'+help+'</div>';
  const hide=r.practice&&!learn;
  frame('play','<section class="panel playPanel '+(learn?'learn':'quiz')+'">'+stageTitle()+
    '<div class="question">'+expression+btn('listen',icon('sound'),'speak',learn?'再聽口訣':'再聽題目')+'</div>'+
    '<div class="display'+(hide?' covered':'')+'"><div class="desc">'+desc+'</div>'+visual(f)+(hide?'<div class="think">想一想</div>':'')+'</div>'+
    '<div id="guide" role="status">'+promptText+'</div><div class="choices">'+buttons+'</div></section>');
  prompt();
}
function advance(){
  const r=round;
  if(!r.learn&&!r.lock)return;
  r.k++;
  if(r.learn&&r.k>=r.set.length){r.learn=false;r.k=0;}
  if(!r.learn&&r.k>=r.q.length)finish();
  else present();
}
function unmask(){app.querySelector('.display')?.classList.remove('covered');}
function count(withMistake=false){
  const r=round;if(r.lock)return;
  const f=current(),{a,b}=f;
  if(!r.learn){r.hadHelp=true;tricky.add(key(f));save();}
  unmask();
  stopPage();r.counting=true;
  const items=[...app.querySelectorAll('.basket')],out=app.querySelector('#guide');
  items.forEach(el=>el.classList.remove('lit','showTotal'));
  out.textContent=withMistake?'再數一次！':'一起數！';
  const step=i=>{
    if(!r.counting||r.lock)return;
    const n=(i+1)*a;
    items.forEach((el,j)=>{el.classList.toggle('lit',i===j);if(j<=i)el.classList.add('showTotal');});
    out.textContent=n+' 顆';
    say(zh(n),()=>{
      if(i<b-1)later(()=>step(i+1),175);
      else later(()=>{
        if(!r.counting)return;
        r.counting=false;
        items.forEach(el=>el.classList.remove('lit'));out.textContent=chant(f);
        say(phrase(f));
        app.querySelector('[data-action="answer"][data-value="'+a*b+'"]')?.classList.add('nudged');
      },300);
    },550);
  };
  if(withMistake)say('再數一次。',()=>step(0),650);
  else step(0);
}
function celebrate(big=false){
  const wrap=document.querySelector('#sparkles');
  for(let i=0;i<(big?34:15);i++){
    const flake=document.createElement('i'),angle=Math.random()*Math.PI*2,range=14+Math.random()*40;
    flake.style.cssText='--x:'+Math.sin(angle)*range+'vmin;--y:'+Math.cos(angle)*range+'vmin;--r:'+Math.random()*390+'deg;--d:'+Math.random()*.25+'s;--c:'+['#ffa728','#ff7464','#ffcf27','#57c6a6','#48a6e8'][i%5];
    wrap.append(flake);
    later(()=>flake.remove(),1500);
  }
}
function answer(n,el){
  const r=round;if(r.learn||r.lock||el.disabled)return;
  const f=current(),k=key(f);
  if(n!==f.a*f.b){
    el.disabled=true;el.classList.add('shake');
    count(true);return;
  }
  r.counting=false;r.lock=true;stopPage();
  const retry=r.k>=r.set.length;
  if(r.hadHelp){
    tricky.add(k);
    if(!retry&&!r.misses.has(k)){
      r.misses.add(k);
      if(r.k===r.q.length-1&&r.set.length>1)r.q.push(r.set.find(other=>key(other)!==k));
      r.q.push(f);
    }
  }else if(!r.misses.has(k))tricky.delete(k);
  stars.add(k);history[k]=Date.now();save();
  if(!retry)r.answered++;
  const word=retry&&!r.hadHelp?'記起來了！':'答對了！';
  unmask();
  const val=app.querySelector('#result');val.textContent=n;val.className='got';
  app.querySelector('.steps').outerHTML=stageTitle();
  app.querySelector('#guide').innerHTML=icon('check')+word+' '+chant(f);
  app.querySelector('.choices').innerHTML=btn('next',icon('play')+(r.k+1<r.q.length?'下一題':'看星星'),'green med');
  app.querySelector('.speak').disabled=true;
  celebrate();
  const auto=()=>later(()=>{if(screen==='play'&&r===round&&r.lock)advance();},570);
  say(word+phrase(f),auto,1400);
}
function finish(){
  const r=round;const next=nextStage(stars,r.stage);
  const repeat=next<0;
  const marks=r.set.map(()=>icon('star')).join('');
  const sums=r.set.map((f,i)=>btn('againFact','<strong>'+eq(f)+'</strong><span>'+chant(f)+'</span>'+icon('sound'),'summary','聽'+eq(f),i)).join('');
  const headline=stars.size===81?'收齊81顆星星！':'過關了！';
  const mainLabel=repeat?'再挑戰':!r.practice&&r.misses.size?'複習一下':'下一關';
  frame('finish','<section class="panel victory"><div class="won">'+marks+'</div><h2>'+headline+'</h2><div class="sums">'+sums+'</div>'+
    '<div class="controls">'+btn('again',icon('replay')+'再玩一次','cream med')+btn('continue',icon('play')+mainLabel,'orange med')+'</div></section>');
  celebrate(true);say('過關了！'+r.set.map(f=>phrase(f)).join(''));
}
function toggleAudio(repeat=true){
  if(screen==='book')endBook();
  const resume=screen==='play'&&round.lock;
  const counting=screen==='play'&&round.counting;
  hush();sound=!sound;save();
  app.querySelector('[data-action=audio]').outerHTML=audioButton();
  if(resume){stopPage();later(advance,1200);return;}
  if(counting){count();return;}
  if(sound&&repeat){if(screen==='play')prompt();else say('聲音開啟了。');}
}
async function share(){
  const url=location.origin+location.pathname;
  if(navigator.share){
    try{await navigator.share({title:'九九乘法森林',url});return;}
    catch(err){if(err.name==='AbortError')return;}
  }
  try{await navigator.clipboard.writeText(url);notice('已複製遊戲連結');}
  catch{window.prompt('複製遊戲連結',url);}
}
let lastTap=-Infinity;
app.addEventListener('click',e=>{
  const el=e.target.closest('button');if(!el||el.disabled||!app.contains(el))return;
  const t=performance.now();if(t-lastTap<220)return;lastTap=t;
  const action=el.dataset.action,n=Number(el.dataset.value);
  switch(action){
    case 'home':home();break;
    case 'audio':toggleAudio();break;
    case 'share':share();break;
    case 'start':{
      const stage=nextStage(stars);
      if(tricky.size||stage<0)newRound(-1,review(stars,tricky,history));else newRound(stage);
      break;
    }
    case 'map':showMap();break;
    case 'stage':showStage(n);break;
    case 'go':newRound(n);break;
    case 'review':newRound(-1,review(stars,tricky,history));break;
    case 'book':case 'thisBook':showBook(selected);break;
    case 'tab':showBook(n,false);say(zh(n)+'的乘法。');break;
    case 'read':readBook(n);break;
    case 'auto':if(bookPlaying)endBook();else readBook(1,true);break;
    case 'playA':{
      let k=stageNum(bookA);
      newRound([k,k+1,k+2].find(i=>facts(route[i]).some(f=>!stars.has(key(f))))??k);
      break;
    }
    case 'listen':{
      round.counting=false;
      if(!sound)toggleAudio(false);
      stopPage();app.querySelectorAll('.lit').forEach(b=>b.classList.remove('lit'));
      app.querySelector('#guide').textContent=round.learn?chant(current()):'一共有幾顆？';
      prompt();break;
    }
    case 'count':count();break;
    case 'next':advance();break;
    case 'answer':answer(n,el);break;
    case 'againFact':if(!sound)toggleAudio(false);say(full(round.set[n])+'。'+phrase(round.set[n]));break;
    case 'again':newRound(round.stage,round.practice?round.set:null);break;
    case 'continue':{
      const next=nextStage(stars,round.stage);
      if(next<0||(!round.practice&&round.misses.size))newRound(round.stage,review(stars,tricky,history));
      else newRound(next);break;
    }
  }
});
document.addEventListener('visibilitychange',()=>{
  if(document.hidden){
    if(screen==='book')endBook();
    if(screen==='play')round.counting=false;
    stopPage();
  }else if(screen==='play'&&round.lock)advance();
});
home();
