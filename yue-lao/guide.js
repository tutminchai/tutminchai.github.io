'use strict';
const temples=[
 {id:'wu',name:'祀典武廟',nickname:'拐杖月老',word:'引',ink:'#a53727',wish:'尋覓正緣',addr:'台南市中西區永福路二段229號',page:678,near:'赤崁樓',visit:'沿著紅牆走進三川門，欣賞武廟的燕尾屋脊和雙拜殿。',story:'沿紅牆走進三川門，在觀音廳旁的月老祠找一根拐杖。相傳它能為求緣人引路，也提醒人放下不適合的感情。',rite:'月老手上的拐杖，讓你想到人生裡的哪個岔路？想一想，什麼樣的陪伴讓你感到自在。',bless:'願你走得從容，遇見彼此珍惜的人。',en:'State Temple of the Martial God. Walk past the two worship halls to the small shrine of the Old Man under the Moon. His walking stick is a symbol of guidance in matters of the heart.',ja:'祀典武廟です。二つの拝殿を通り、観音堂のそばの月老祠へ向かいましょう。月下老人の杖は、良いご縁へと導く道しるべだと伝えられています。'},
 {id:'mazu',name:'祀典大天后宮',nickname:'緣粉月老',word:'暖',ink:'#a35825',wish:'感情升溫',addr:'台南市中西區永福路二段227巷18號',page:675,near:'永樂市場',visit:'由三川門走進拜殿，上七級台階看金面媽祖，再到後殿尋月老。',story:'走過金面媽祖坐鎮的正殿，往後殿尋找月老。台語的「緣粉」與「緣分」諧音，寄託著讓兩顆心更靠近的心願。',rite:'「緣粉」帶著珍惜緣分的祝福。在心裡想一句，你願意對身邊的人說的感謝。',bless:'願平凡日子裡的心意，都能被好好接住。',en:'Grand Mazu Temple. Behind the main hall of the golden-faced sea goddess, look for the matchmaking deity. In Taiwanese, the name of his powder sounds like the word for a destined connection.',ja:'大天后宮です。金色の顔をした媽祖の正殿を抜けて、後殿へ。台湾語で「緣粉」は「縁」を意味する言葉と響きが似ています。二人の絆を深めたい人が訪れます。'},
 {id:'guanyin',name:'大觀音亭',full:'大觀音亭祀典興濟宮',mapName:'臺疆祖廟大觀音亭',nickname:'闊嘴月老',word:'牽',ink:'#247264',wish:'牽線說媒',addr:'台南市北區成功路86號',page:854,near:'台南公園',visit:'走過並列的佛寺、官廳與道廟，留意相鄰兩座廟的屋脊。',story:'一邊供奉觀音，一邊供奉保生大帝，兩廟之間還有官廳。大觀音亭的月老嘴形寬闊，民間說祂口才好、善說媒。',rite:'傳說闊嘴月老善於說媒。若有機會與想認識的人說第一句話，你會如何開口？',bless:'願你有勇氣開口，也有耐心傾聽。',en:'Grand Guanyin Pavilion. A Buddhist temple and a Taoist temple stand side by side, with a reception hall in between. The matchmaker here is known for his broad mouth, a folk symbol of eloquence.',ja:'大観音亭です。官庁の建物をはさんで、お寺と道教の廟が並びます。ここに祀られている月下老人は口が大きく、縁談をまとめるのが上手だと親しまれています。'},
 {id:'chongqing',name:'重慶寺',nickname:'醋矸月老',word:'和',ink:'#883d50',wish:'相處和合',addr:'台南市中西區中正路5巷2號',page:790,near:'國立臺灣文學館',visit:'穿過巷內的磨石子山門，走進相連的拜亭和正殿，在頂桌找月老。',story:'巷子裡的觀音古剎，藏著一段關於醋矸的故事。民間把攪醋的習俗和化解心結連在一起，盼望彼此重拾和氣。',rite:'傳說「攪醋矸」寄託著化解心結的願望。靜下心，想想彼此可以尊重的界線。現場請先依寺方指引。',bless:'願心中的結慢慢鬆開，給自己一點溫柔。',en:'Chongqing Temple. Look for the vinegar jar inside this quiet Buddhist temple. In local tradition, stirring the vinegar represents a wish to ease misunderstandings and restore harmony.',ja:'重慶寺です。路地裏の観音さまのお寺には、お酢の壺があります。壺をかき混ぜる習わしには、すれ違いを解き、仲直りしたいという願いが込められています。'},
{"id": "tucheng", "name": "正統鹿耳門聖母廟", "short": "土城聖母廟", "mapName": "土城正統鹿耳門聖母廟", "nickname": "月老星君", "word": "遇", "ink": "#c23457", "wish": "邂逅良緣", "addr": "台南市安南區城安路160號", "page": 815, "near": "台江國家公園", "visit": "經五王殿、媽祖殿到後殿前庭，面向後殿往右，沿一樓粉色布條找姻緣殿。", "story": "從紅面順風耳和青面千里眼之間走過石橋，穿過五王殿、媽祖殿，再轉進粉紅色的月老星君姻緣殿。", "rite": "在心裡描繪一場期待的相遇。若是明天遇見對方，你最想分享哪一件小事？", "bless": "願每次相遇，你都能自在地做自己。", "en": "Facing the temple, the red guardian on your left listens with his hand by his ear. The green guardian on your right shades his eyes. Cross the bridge to reach the temple and follow the signs to the pink matchmaker shrine.", "ja": "正面に向かって左は耳に手を当てた赤い順風耳、右は遠くを見渡す緑の千里眼です。橋を渡り、境内の奥にあるピンク色の月老星君姻縁殿へ進みましょう。"},
{"id": "luermen", "name": "鹿耳門天后宮", "nickname": "月老公", "word": "繫", "ink": "#276678", "wish": "寫下心願", "addr": "台南市安南區媽祖宮一街136號", "page": 4281, "near": "鹿耳門溪出海口", "visit": "從三川殿沿迴廊而行，面向後殿觀音佛祖往左走，在文昌殿尋找月老公。", "story": "媽祖宮一街的鹿耳門天后宮採回字形格局。沿著兩旁的廊道走到文昌殿，找找月老拐，想像寫下心願、掛上許願牌的情景。", "rite": "若能在許願牌上寫一句話給未來的自己，你會想記得今天的哪個願望？", "bless": "願你掛念的人，也記得你的溫暖。", "en": "The galleries of Luermen Tianhou Temple surround a courtyard. Look for Yue Lao in the Wenchang Hall at the back.", "ja": "鹿耳門天后宮の回廊を進んで、奥の文昌殿にまつられた月下老人を探してみましょう。"},
{"id": "nankun", "name": "南鯤鯓代天府", "nickname": "玉珮月老", "word": "圓", "ink": "#347470", "wish": "家庭圓滿", "addr": "台南市北門區鯤江976號", "page": 466, "near": "北門遊客中心", "visit": "繞過五王殿，面向後殿青山寺時，左側娘媽殿裡就是玉珮月老。", "story": "北門的南鯤鯓代天府以王爺信仰聞名。仔細看月老的拐杖、婚姻簿與腰間的玉珮，民間以「金玉良緣」寄託對家庭圓滿的祝福。", "rite": "想一個可以一起完成的小約定，找個時間和家人或伴侶說說看。", "bless": "願每一次團聚，都有人等你回家。", "en": "At Nankunshen Daitian Temple, seek the matchmaker with his staff, marriage register and jade pendant, a symbol of a good match.", "ja": "南鯤鯓代天府で、杖と婚姻簿を持つ月下老人を探しましょう。腰の玉飾りは良縁の象徴です。"},
{"id": "lingji", "name": "安平靈濟殿", "full": "安平港仔尾社靈濟殿", "nickname": "有緣月老", "word": "緣", "ink": "#84443b", "wish": "廣結人緣", "addr": "台南市安平區安平路75巷18弄2號", "url": "https://anping-matsu.org.tw/t-lin/", "near": "安平運河", "visit": "從八角門旁進入正殿，到虎邊尋找月老與伍圓愛心箱，再到側殿看王船。", "story": "走進安平港仔尾社的巷弄，看看月老身旁的「伍圓愛心箱」。取「有緣」的諧音，寄託對姻緣、人緣和財緣的期盼。", "rite": "想想最近幫你一把的人，今天有機會向他道謝嗎？", "bless": "願你常遇見善意，也成為別人珍惜的緣分。", "en": "At Anping Lingji Temple, the five-dollar donation box beside Yue Lao plays on the idea of being destined to meet. Look for the two ritual boats in the side hall.", "ja": "安平の靈濟殿では、月下老人のそばに五元を入れる箱があります。ご縁を願う習慣です。脇殿の二艘の王船にもご注目ください。"}
];
const params=new URLSearchParams(location.search);
const site=temples.find(t=>t.id===params.get('site'))||temples[0];
const byId=id=>document.getElementById(id);
const storeKey='tainan.moon.v1.';
const readLocal=(k,d='')=>{try{return localStorage.getItem(storeKey+k)||d}catch{return d}};
const setLocal=(k,v)=>{try{localStorage.setItem(storeKey+k,v);return true}catch{return false}};
const stamped=t=>!!readLocal(t.id);
const countStamps=()=>temples.filter(stamped).length;
const mapURL=s=>'https://www.google.com/maps/search/?api=1&query='+encodeURIComponent(s);
const routeURL=(from,to,via=[])=>'https://www.google.com/maps/dir/?api=1&travelmode=walking&origin='+encodeURIComponent(from)+'&destination='+encodeURIComponent(to)+(via.length?'&waypoints='+encodeURIComponent(via.join('|')):'');
const address=t=>(t.mapName||t.full||t.name)+' '+t.addr;
const langs=[['zh-TW','國語'],['en-US','English'],['ja-JP','日本語']];
let language=+readLocal('lang','0')||0,spoken=null;
function hush(){if(window.speechSynthesis)window.speechSynthesis.cancel();spoken=null}
function voice(t,words,button,line){
 const text=[words,t.en,t.ja][language];
 if(spoken===button){hush();button.textContent='播放語音';return}
 if(spoken)spoken.textContent='播放語音';hush();line.textContent=text;
 if(!window.speechSynthesis||!window.SpeechSynthesisUtterance){line.textContent+='　裝置未提供語音，可閱讀上方文字。';return}
 const u=new SpeechSynthesisUtterance(text);u.lang=langs[language][0];u.rate=.93;
 const voices=speechSynthesis.getVoices(),v=voices.find(v=>v.lang===u.lang)||voices.find(v=>v.lang.startsWith(u.lang.slice(0,2)));
 if(v)u.voice=v;
 spoken=button;button.textContent='停止播放';
 u.onerror=u.onend=e=>{if(spoken===button){button.textContent='播放語音';spoken=null;if(e.error&&!['canceled','interrupted'].includes(e.error))line.textContent+='　目前沒有可用語音，請閱讀文字。'}};
 speechSynthesis.speak(u)
}
const audioUI=()=>'<div class="reader"><select id="lang" aria-label="導覽語言">'+langs.map((l,i)=>'<option value="'+i+'" '+(language===i?'selected':'')+'>'+l[1]+'</option>').join('')+'</select><button id="speak">播放語音</button></div><p id="transcript" aria-live="polite"></p>';
function connectAudio(t,words){
 const sel=byId('lang'),b=byId('speak'),p=byId('transcript');if(!sel)return;
 sel.onchange=()=>{hush();b.textContent='播放語音';language=+sel.value;setLocal('lang',language);p.textContent=[words,t.en,t.ja][language]};if(language)p.textContent=[words,t.en,t.ja][language];
 b.onclick=()=>voice(t,words,b,p)
}
window.addEventListener('pagehide',hush);
const stamp=(t,on=true)=>'<span class="seal '+(on?'inked':'')+'" style="--ink:'+t.ink+'"><b>'+t.word+'</b><small>'+t.nickname.slice(0,2)+'</small></span>';
const sight=t=>t.url||'https://www.twtainan.net/zh-tw/attractions/detail/'+t.page+'/';
const outside=(url,txt)=>'<a rel="noopener noreferrer" target="_blank" href="'+url+'">'+txt+' ↗</a>';
const roman=n=>(n+1).toString().padStart(2,'0');
const divider='<svg width="54" height="10" viewBox="0 0 54 10" aria-hidden="true"><path d="M0 5H20L27 1 34 5 27 9 20 5M34 5H54" stroke="currentColor" fill="none"/></svg>';
