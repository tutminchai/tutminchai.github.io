'use strict';
const temples=[
 {id:'wu',name:'祀典武廟',nickname:'拐杖月老',word:'引',ink:'#a53727',wish:'尋覓正緣',addr:'台南市中西區永福路二段229號',page:678,near:'赤崁樓',visit:'沿著紅牆走進三川門，欣賞武廟的燕尾屋脊和雙拜殿。',story:'沿紅牆走進三川門，在觀音廳旁的月老祠找一根拐杖。相傳它能為求緣人引路，也提醒人放下不適合的感情。',rite:'月老手上的拐杖，讓你想到人生裡的哪個岔路？想一想，什麼樣的陪伴讓你感到自在。',bless:'願你走得從容，遇見彼此珍惜的人。',en:'State Temple of the Martial God. Walk past the two worship halls to the small shrine of the Old Man under the Moon. His walking stick is a symbol of guidance in matters of the heart.',ja:'祀典武廟です。二つの拝殿を通り、観音堂のそばの月老祠へ向かいましょう。月下老人の杖は、良いご縁へと導く道しるべだと伝えられています。'},
 {id:'mazu',name:'祀典大天后宮',nickname:'緣粉月老',word:'暖',ink:'#a35825',wish:'感情升溫',addr:'台南市中西區永福路二段227巷18號',page:675,near:'永樂市場',visit:'由三川門走進拜殿，上七級台階看金面媽祖，再到後殿尋月老。',story:'走過金面媽祖坐鎮的正殿，往後殿尋找月老。台語的「緣粉」與「緣分」諧音，寄託著讓兩顆心更靠近的心願。',rite:'「緣粉」帶著珍惜緣分的祝福。在心裡想一句，你願意對身邊的人說的感謝。',bless:'願平凡日子裡的心意，都能被好好接住。',en:'Grand Mazu Temple. Behind the main hall of the golden-faced sea goddess, look for the matchmaking deity. In Taiwanese, the name of his powder sounds like the word for a destined connection.',ja:'大天后宮です。金色の顔をした媽祖の正殿を抜けて、後殿へ。台湾語で「緣粉」は「縁」を意味する言葉と響きが似ています。二人の絆を深めたい人が訪れます。'},
 {id:'guanyin',name:'大觀音亭',full:'大觀音亭祀典興濟宮',mapName:'臺疆祖廟大觀音亭',nickname:'闊嘴月老',word:'牽',ink:'#247264',wish:'牽線說媒',addr:'台南市北區成功路86號',page:854,near:'台南公園',visit:'走過並列的佛寺、官廳與道廟，留意相鄰兩座廟的屋脊。',story:'一邊供奉觀音，一邊供奉保生大帝，兩廟之間還有官廳。大觀音亭的月老嘴形寬闊，民間說祂口才好、善說媒。',rite:'傳說闊嘴月老善於說媒。若有機會與想認識的人說第一句話，你會如何開口？',bless:'願你有勇氣開口，也有耐心傾聽。',en:'Grand Guanyin Pavilion. A Buddhist temple and a Taoist temple stand side by side, with a reception hall in between. The matchmaker here is known for his broad mouth, a folk symbol of eloquence.',ja:'大観音亭です。官庁の建物をはさんで、お寺と道教の廟が並びます。ここに祀られている月下老人は口が大きく、縁談をまとめるのが上手だと親しまれています。'},
 {id:'chongqing',name:'重慶寺',nickname:'醋矸月老',word:'和',ink:'#883d50',wish:'相處和合',addr:'台南市中西區中正路5巷2號',page:790,near:'國立臺灣文學館',visit:'穿過巷內的磨石子山門，走進相連的拜亭和正殿，在頂桌找月老。',story:'巷子裡的觀音古剎，藏著一段關於醋矸的故事。民間把攪醋的習俗和化解心結連在一起，盼望彼此重拾和氣。',rite:'傳說「攪醋矸」寄託著化解心結的願望。靜下心，想想彼此可以尊重的界線。現場請先依寺方指引。',bless:'願心中的結慢慢鬆開，給自己一點溫柔。',en:'Chongqing Temple. Look for the vinegar jar inside this quiet Buddhist temple. In local tradition, stirring the vinegar represents a wish to ease misunderstandings and restore harmony.',ja:'重慶寺です。路地裏の観音さまのお寺には、お酢の壺があります。壺をかき混ぜる習わしには、すれ違いを解き、仲直りしたいという願いが込められています。'}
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
const sight=t=>'https://www.twtainan.net/zh-tw/attractions/detail/'+t.page+'/';
const outside=(url,txt)=>'<a rel="noopener noreferrer" target="_blank" href="'+url+'">'+txt+' ↗</a>';
const roman=n=>(n+1).toString().padStart(2,'0');
const divider='<svg width="54" height="10" viewBox="0 0 54 10" aria-hidden="true"><path d="M0 5H20L27 1 34 5 27 9 20 5M34 5H54" stroke="currentColor" fill="none"/></svg>';
