'use strict';
// The classifier runs entirely on device. Character n-grams fit names and short Mandarin questions
// without requiring a tokenizer. Corpus and IDF are rebuilt from the eight local entries on first use.
const matchGuide=(()=>{
 const nick=['武廟 武廟關公 關聖帝君 斬爛桃花 斬斷爛桃花 正緣 枴杖 拐杖 紅牆 斷捨離','大天后宮 大媽 媽祖 金面 緣粉 感情升溫 增進感情 加溫 龍目井','觀音亭 興濟宮 成功路 大嘴巴 闊嘴 說媒 交朋友 脫單 觀音菩薩','重慶寺 醋罈 打翻醋罈子 攪醋 醋矸 吵架 化解心結 和好 相處','土城 月老姻緣殿 聖母廟 新式 粉紅色 粉色 愛心 燈牆 粉紅月老 亮燈','媽祖宮 鹿耳門天后宮 媽祖宮一街 文昌殿 月老拐 掛許願牌 媽祖船','北門 南鯤身 南鯤鯓 南鯤鯓代天府 五府千歲 王爺廟 金玉良緣 玉佩 玉珮 海鹽 家庭圓滿','安平 靈濟殿 港仔尾 人緣 財緣 伍圓 五元 硬幣 愛心箱 王船 有緣'];
 const examples={
 where:'怎麼去 哪裡 地址 在哪裡 位置 地點 交通 怎麼搭車 想去 導航 地圖 要開車嗎',
 match:'哪一間月老廟適合我 推薦求姻緣 找對象 單身 想認識新朋友 拜哪一位 推薦去哪',
 walk:'怎麼走進去 找月老 月老在廟裡哪個位置 帶我走 到神龕 帶路 哪一殿 參觀順序 哪裡找月老 逛哪裡 廟裡動線',
 lore:'這間有什麼特色 典故 什麼故事 怎麼來的 介紹這間廟 月老由來 為什麼叫 傳說 拜什麼',
 how:'怎麼玩 如何移動 如何操作 角色怎麼走 視角切換 第三人稱 第一人稱 搖桿 近看 自由漫遊 看照片 實景對照',
 stamps:'如何集章 怎麼蓋章 幾間廟 護照 集滿 解鎖證書 進度 紀念卡',
 wish:'如何許願 如何求紅線 線上祈願 怎麼抽籤 解籤 祈求姻緣 擲筊 參拜方式 許願牆',
 trips:'行程規劃 路線推薦 順序串聯 散步步行 一天走完 安排半日遊 一日遊',
 pair:'兩間鹿耳門差在哪 鹿耳門有幾間 鹿耳門一樣嗎 鹿耳門有什麼不同',
 time:'開門時間 幾點 關門 休息 公休 營業時間 開放時間 門票 費用 入場票價'
 };
 const norm=t=>t.toLowerCase().replace(/[臺]/g,'台').replace(/[^a-z0-9\u3400-\u9fff]/g,'');
 function features(raw){
   const v=new Map();
   for(const w of raw.split(/\s+/)){
    const z=norm(w);for(let n=1;n<=3;n++)for(let k=0;k<=z.length-n;k++){
     const key=z.slice(k,k+n);v.set(key,(v.get(key)||0)+1)
    }
   }return v
 }
 function learn(samples){
   const docs=samples.map(features),idf=new Map();
   for(const v of docs)for(const k of v.keys())idf.set(k,(idf.get(k)||0)+1);
   function vec(v){let len=0;for(let [k,f] of v){const weight=(1+Math.log(f))*(1+Math.log((1+docs.length)/(1+(idf.get(k)||0))))*[0,.22,1,1.38][k.length];v.set(k,weight);len+=weight*weight}
    for(const [k,f] of v)v.set(k,f/Math.sqrt(len||1));return v}
   docs.forEach(vec);
   return q=>{const v=vec(features(q));return docs.map((d,i)=>{let val=0;for(const [k,w] of v)val+=w*(d.get(k)||0);return {i,val}}).sort((a,b)=>b.val-a.val)}
 }
 const places=learn(temples.map((t,i)=>[t.name,t.full||'',t.nickname,t.addr,t.wish,nick[i],nick[i],t.story,t.visit].join(' '))),model=learn(Object.values(examples));
 return (raw,current)=>{
  const q=norm(raw),n=places(q),k=model(q.replace(/正統鹿耳門聖母廟|鹿耳門天后宮|南鯤鯓代天府|安平靈濟殿|祀典大天后宮|祀典武廟|重慶寺|大觀音亭/g,'')),keys=Object.keys(examples);
  const clue=nick.map((s,i)=>[i,Math.max(0,...s.split(' ').map(w=>q.includes(w)?w.length:0))]).sort((a,b)=>b[1]-a[1])[0];
  const named=temples.find(t=>q.includes(t.name)||(t.nickname!=='月老公'&&t.nickname!=='月老星君'&&q.includes(t.nickname))||t.short&&q.includes(t.short));
  const m=named||(clue[1]>=2&&temples[clue[0]])||(n[0].val>.053&&n[0].val>n[1].val*1.14?temples[n[0].i]:null);
  const t=m||current,has=re=>re.test(q);
  if(has(/千[裡里]眼|順風耳|兩尊神將|神將廣場/)&&!has(/幾點|開放時間|地址|導航|交通/))return {t:temples[4],kind:'guardians',answer:'在土城正統鹿耳門聖母廟，從牌樓面向前殿，左邊紅面、右手貼近耳朵的是順風耳，右邊青面、舉起左手遮眉的是千里眼。兩尊銅像各高約十九公尺。從祂們中間走過橋，就能到前殿。'};
  let kind=k[0].val>.063?keys[k[0].i]:'';
  if(has(/鹿耳門/)&&(!has(/天后宮|聖母廟|土城|媽祖宮/)||has(/差在哪|有什麼不同|差別|一樣嗎/)))kind='pair';
  else if(has(/幾點|時間|開門|休息|公休|門票|關門/))kind='time';
  else if(has(/怎麼去|前往|如何到|地址|地圖|交通|搭車|導航/))kind='where';
  else if(has(/集章|蓋章|護照|紀念|證書|印章|集滿/))kind='stamps';
  else if(has(/視角|怎麼玩|怎麼操作|搖桿|人稱|如何玩|漫遊|近看|對照/))kind='how';
  else if(has(/行程|路線|走多久|半日遊|開車|一日遊|步行/))kind='trips';
  else if(has(/擲筊|解籤|抽籤|紅線|許願牆/))kind='wish';
  else if(has(/帶路|月老在哪|怎麼走|帶我|哪一殿/))kind='walk';
  else if(has(/哪裡|在哪/)&&m)kind='where';
  else if(m&&(kind==='pair'||!kind||has(/粉紅|五元|王船|典故|特色|故事|介紹|為什麼/)))kind='lore';
  if(kind==='match'&&!m)return {kind:'match',t:temples[2],answer:'想結識新朋友，可以從大觀音亭開始。相傳闊嘴月老善於說媒。若想讓感情升溫，也可以看看大天后宮的緣粉故事。'};
  if(kind==='pair'&&!has(/鹿耳門/))kind=m?'lore':'';
  const extra=t.id==='lingji'&&has(/王船|船帆|舟棚/)?'安平靈濟殿的側殿有兩艘王船。薛金海號的茅草舟棚和通恩號的船帆，是分辨它們的線索。打開導覽可以分別帶路到兩艘船。':t.id==='luermen'&&has(/媽祖船/)?'鹿耳門天后宮的媽祖船位於廟門外側。打開導覽選「媽祖船」，能看到船身彩繪和甲板人物。':t.id==='nankun'&&has(/海鹽/)?'北門南鯤鯓代天府用日曬海鹽為「好緣分」添一點鹽與緣的諧音趣味。':null;
  if(!kind&&has(/石獅|龍柱|石雕/))return {t:temples[1],kind:'lore',answer:'可以從祀典大天后宮的三川門看起。石獅後面就是龍柱，再到拜殿前看石雕。安平靈濟殿的正殿也有繫上紅綵的龍柱。'};
  const info={
   pair:'兩座廟在安南區的不同地方。城安路的正統鹿耳門聖母廟有粉紅色姻緣殿，媽祖宮一街的鹿耳門天后宮則在後殿的文昌殿奉祀月老公。',
   stamps:'走到月老前，點下方的月老故事或集章按鈕，再按「直接蓋章」。目前已收集 '+countStamps()+' 枚，八站集滿可領取署名證書。進度存在這個瀏覽器。',
   how:'手機用左下搖桿行走，拖曳畫面轉身。電腦用 W、A、S、D 移動。右上角能切換視角，按「近看」能放大兩倍或四倍。導覽選單可以看現場照片。',
   trips:'府城步行可依序走大觀音亭、祀典武廟、大天后宮與重慶寺。另一天可開車從安平靈濟殿出發，走訪鹿耳門天后宮、正統鹿耳門聖母廟，最後到北門南鯤鯓代天府。',
   where:(t.full||t.name)+'位於'+t.addr+'。附近可順遊'+t.near+'。',
   walk:t.name+'的參觀路線。'+t.visit,
   lore:extra||t.name+'。'+t.story,
   match:'推薦'+t.name+'。'+t.story,
   wish:'走到月老前，打開月老故事，可收下紅線、寫祈願牌或抽本站創作的姻緣籤。想體驗擲筊，先按「第一人稱參拜・點香與擲筊」。',
   time:'開放時間、費用與臨時活動可能調整，可查看'+t.name+'的地點資訊與廟方最新公告。'
  };
  return {kind,t,answer:info[kind]||'我還找不到相符的導覽資料。可以問我廟宇特色、如何找月老、參訪路線或集章方式。'}
 }
})();
const verseDeck=[
 ['初遇','一枝新綠出牆頭','巷口茶香引客留','留一點時間給新的相遇。從一個共同興趣開始，聊聊彼此最近喜歡的事。'],
 ['聽潮','海水來時滿渡頭','風平才見小舟浮','急著得到回覆時，先照顧自己的心情。給彼此一點說話與思考的空間。'],
 ['同行','一傘輕遮兩袖雨','並肩慢過石階長','兩個人各有步調。一起安排一次散步，問問對方想在哪裡停下來。'],
 ['回音','暮鼓聲穿紅瓦巷','有人回首有人聽','想要被理解，也可以先試著聽懂對方的話。今天練習把一句話完整聽完。'],
 ['解結','春風不扯千絲結','細看紅繩自有頭','選一件小事談起，說清楚自己的感受。談不下去時可以先暫停。'],
 ['守心','燈前自有安身處','一盞清茶也暖春','獨處也能過得踏實。今天留一段完整的時間，做一件單純喜歡的事。'],
 ['花信','簷前未見雙飛燕','已報庭中第一花','一句真誠的問候，就是開口的機會。對方若沒有意願，也請尊重他的選擇。'],
 ['相知','風帶潮聲入小窗','茶添半盞話家常','讓小事也能被看見。跟重要的人分享今天最讓你開心的一刻。'],
 ['歸帆','一灣漁火照歸帆','幾句平安勝萬言','惦念家人時，打通電話或傳聲問候，讓關心有個落腳處。'],
 ['留白','半輪月照安平水','未滿也能明一城','關係裡可以有尚未確定的事。先想清楚自己的期待，再做下一個選擇。'],
 ['惜緣','榕下相逢閒話短','回家仍記那人情','想起曾經幫忙的朋友，找機會道一聲謝。好人緣也從平日累積。'],
 ['新路','紅牆轉角開新巷','步過長街又見天','不舒服的關係可以停下。想想你的界線，選擇一條讓自己安心的路。']
];
function encounter(t,show,walk,context,after){
 const $=byId,go=(a,title)=>'<a class="action" href="./tour.html?site='+a.id+'">'+title+' →</a>';
 const key=(a,k)=>k+'.'+a.id;
 const wishOf=a=>readLocal(key(a,'wish')).slice(0,96);
 const heart='<svg class="knot" viewBox="0 0 300 112" aria-hidden="true"><path d="M2 78C35 41 82 102 121 69S197 1 208 38Q214 61 150 99Q80 62 92 34C104 4 145 45 180 70S257 40 298 78"/><path d="M143 62Q150 45 157 62L150 77Z"/></svg>';
 const start=()=>showGames();
 function ask(prev='',reply=null){
  const c=reply?.t||t,kind=reply?.kind;
  const action=kind==='guardians'?go(c,'到神將廣場'):kind==='pair'?go(temples[4],'看土城姻緣殿')+go(temples[5],'走訪鹿耳門天后宮'):kind==='trips'?'<a class="action" href="./?site='+c.id+'#routes">查看兩條路線 →</a>':kind==='stamps'?'<a class="action" href="./?site='+c.id+'#passport">打開姻緣護照 →</a>':kind==='where'||kind==='time'?'<p>'+outside(mapURL(address(c)),'Google 地圖')+'　'+outside(sight(c),'地點資料')+'</p>':kind?(walk&&c===t?'<button id="walkAsk" class="action">'+(reply.localSpot?'帶我到'+reply.localSpot.name:'帶我找月老')+' →</button>':go(c,'進入'+c.name)):'';
  show('AI 導覽員・小緣','<div class="host"><span aria-hidden="true">緣</span><div>'+(reply?'<small id="userAsk"></small>':'<small>目前選擇 '+c.name+'</small>')+'<div id="answer" aria-live="polite"></div></div></div>'+(reply?'<button id="sayAnswer" class="next">朗讀回答</button>'+action:'')+'<form id="askForm" class="askForm"><input maxlength="80" aria-label="導覽問題" id="question" required placeholder="問問小緣，例如哪間有王船？"><button class="action">送出</button></form><div class="chips">'+['這間有什麼特色？',...(c.id==='tucheng'?['千里眼和順風耳怎麼分？']:[]),'兩間鹿耳門差在哪？','哪間有粉紅色姻緣殿？','怎麼集章？','月老在哪裡？'].map(q=>'<button type="button" data-say="'+q+'">'+q+'</button>').join('')+'</div><p class="note">用裝置內的文字分類與檢索模型，從八廟資料找答案。問題不會上傳或儲存。'+(reply?' '+outside(sight(c),'查閱地點資料'):'')+'</p>');
  $('answer').textContent=reply?.answer||'想去看什麼？我可以帶你認識八座廟的月老、參訪路線和民俗故事。';
  if(reply){
   $('userAsk').textContent='你問「'+prev+'」';
   $('sayAnswer').onclick=()=>{const old=language;language=0;voice(c,reply.answer,$('sayAnswer'),$('answer'));language=old}
  }
  if(walk&&c===t&&kind&&!['pair','where','time','trips','stamps','guardians'].includes(kind))$('walkAsk').onclick=()=>walk(reply.localSpot);
  const send=q=>{if(q.trim())ask(q.trim(),context?.(q.trim(),c)||matchGuide(q.trim(),c))};
  $('askForm').onsubmit=e=>{e.preventDefault();send($('question').value)};
  $('article').querySelectorAll('[data-say]').forEach(b=>b.onclick=()=>send(b.dataset.say))
 }
 function showGames(){
  const got=!!readLocal(key(t,'thread')),last=readLocal(key(t,'lot'));
  show(t.nickname+'・結緣','<div class="threadArt">'+heart+'<b>'+t.name+'</b></div><p>'+t.bless+'</p><div class="stoplist"><button id="getLine">'+(got?'已收藏・看看紅線':'向月老求紅線')+'<span>紅線 →</span></button><button id="newLot">抽一支姻緣籤<span>抽籤 →</span></button><button id="newWish">寫一張祈願牌<span>掛牌 →</span></button><button id="lookWall">我的許願牆<span>查看 →</span></button></div>'+(last?'<button id="oldLot" class="next">再看上次的籤詩</button>':'')+'<p class="note">本站設計的民俗體驗，籤詩為原創，供自我思考。紅線、祈願和籤詩只存在這個瀏覽器。</p>');
  $('getLine').onclick=()=>thread(t);$('newLot').onclick=()=>lot();$('newWish').onclick=()=>write(t);$('lookWall').onclick=wall;
  if(last)$('oldLot').onclick=()=>lot(+last-1);after?.('games')
 }
 function thread(a){
  const saved=!!readLocal(key(a,'thread'))||setLocal(key(a,'thread'),new Date().toISOString());
  show(saved?'收下這一縷紅線':'紅線預覽','<div class="threadArt woven">'+heart+'<b>'+a.name+' ・ '+a.nickname+'</b></div><p>'+a.bless+'</p><p class="note">'+(saved?'已在「我的許願牆」收藏這條數位紅線。':'瀏覽器未開放儲存，無法保留紅線。')+'</p><button id="hang" class="action">寫張祈願牌</button><button id="seeLine" class="next">查看我的許願牆</button>');
  $('hang').onclick=()=>write(a);$('seeLine').onclick=wall;after?.('thread')
 }
 function lot(i){
  const fresh=!Number.isInteger(i)||!verseDeck[i];if(fresh)i=Math.floor(Math.random()*verseDeck.length);
  const l=verseDeck[i];const saved=!fresh||setLocal(key(t,'lot'),String(i+1));
  show('月下籤・'+l[0],'<div class="slip"><small>'+t.name+'　・　第 '+roman(i)+' 籤</small><b>'+l[1]+'<br>'+l[2]+'</b>'+divider+'</div><h3>解籤</h3><p>'+l[3]+'</p><div class="row"><button id="oneMore">再抽一次</button><button id="wishLot" class="action">寫下心願</button></div><button id="more" class="next">回到結緣</button><p class="note">本站原創籤詩，僅供文化體驗與反思。'+(saved?'這一站只保留最近一支籤。':'本次結果無法儲存。')+'</p>');
  $('oneMore').onclick=()=>lot();$('wishLot').onclick=()=>write(t);$('more').onclick=start;after?.('lot')
 }
 function write(a){
  const old=wishOf(a);
  show('掛一張祈願牌','<p>'+a.name+'・'+a.nickname+'</p><label for="prayer">願望（最多 48 字）</label><textarea id="prayer" rows="4" maxlength="48" placeholder="願我們……"></textarea><p class="note" id="saveHint" aria-live="polite">每站留一張。只保存在這台裝置的瀏覽器，共用裝置也能看見，請避免填寫個人資料。</p><button id="hangNow" class="action">'+(old?'更新這張祈願牌':'掛上許願牆')+'</button><div class="row"><button id="wBack">回許願牆</button>'+(old?'<button id="wDelete">取下這張牌</button>':'')+'</div>');
  const input=$('prayer'),notice=$('saveHint');input.value=old;
  const save=v=>{if(setLocal(key(a,'wish'),v))wall();else notice.textContent='瀏覽器未開放儲存，這張祈願牌還沒存下。'};
  $('hangNow').onclick=()=>{const v=input.value.trim();if(!v){notice.textContent='請先寫下心願。';input.focus();return}save(v)};
  $('wBack').onclick=wall;if(old)$('wDelete').onclick=()=>{const b=$('wDelete');b.textContent='確認取下';b.onclick=()=>save('')}
 }
 function wall(){
  const seen=temples.filter(a=>wishOf(a)||readLocal(key(a,'thread'))),num=temples.filter(a=>readLocal(key(a,'thread'))).length;
  show('我的許願牆','<p>已收下 '+num+' 條紅線，掛上 '+seen.filter(a=>wishOf(a)).length+' 張祈願牌。</p><div class="votive">'+seen.map(a=>'<button data-wish="'+temples.indexOf(a)+'"><small>'+(readLocal(key(a,'thread'))?'● 紅線　':'')+a.name+'</small><strong></strong></button>').join('')+'</div>'+(seen.length?'':'<div class="threadArt">'+heart+'<b>願你與美好相遇</b></div>')+'<p class="note">點選祈願牌可以修改或取下。資料只存於此瀏覽器。</p><button id="addWish" class="action">在'+t.name+'寫下心願</button><button id="ceremony" class="next">求紅線與抽姻緣籤</button>');
  $('article').querySelectorAll('[data-wish]').forEach(b=>{const a=temples[+b.dataset.wish];b.querySelector('strong').textContent=wishOf(a)||'寫下心願 ＋';b.onclick=()=>write(a)});
  $('addWish').onclick=()=>write(t);$('ceremony').onclick=start;after?.('wall')
 }
 return {ask,wall,start,lot,write,thread}
}
