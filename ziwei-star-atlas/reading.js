/* Traditional Zi Wei Dou Shu interpretations. All cited placements come from the supplied natal chart. */
(function (global) {
  'use strict';

  const branches = [...'子丑寅卯辰巳午未申酉戌亥'];
  // Each star has a distinct reading for character, work, resources, relationships and rest.
  const stars = {
    紫微: ['統籌與主事', '習慣先看全局，再決定由誰負責', '重看整體方向，適合有權責也有回饋的角色', '在意手上的資源能否調度，較願意為長遠目標整合預算', '會把照應對方當作責任，宜先問對方需要幫忙還是需要傾聽', '即使放假也容易惦記全局，交代好事情才比較放得下'],
    天機: ['思考與調整', '常從不同角度推敲，邊做邊修方法', '擅長比較方案、拆解問題，遇到變動也能重新排出路線', '會反覆比較選項，替每個方案訂下決定期限尤其要緊', '習慣替對方想辦法，談話時可以先確認彼此對事情的理解', '腦中容易同時跑著幾個計畫，把待辦寫下來較能歇一口氣'],
    太陽: ['表達與承擔', '遇到大家都在觀望的事，傾向先出面說明', '適合需要公開說明、帶人或傳遞知識的任務，也要留意額外責任', '願意把資源用於共同目標，容易把別人的需要也算進自己的開支', '在意能不能坦白表達，常用實際付出讓對方安心', '與人分享經驗能得到滿足，一直擔任照顧者也會疲累'],
    武曲: ['執行與衡量', '偏好把事情落到可檢查的成果，對承諾尤其認真', '容易在目標清楚、成果可驗收的工作裡展現執行力', '對收支和成本敏感，先釐清數字再做安排較合拍', '習慣替對方把難題處理好，自己的感受則需要刻意說出口', '手邊任務告一段落才容易放鬆，可替「做完」定個範圍'],
    天同: ['親和與調和', '很快察覺氣氛是否融洽，重視事情能不能長久做下去', '較能在有合作空間、節奏可持續的環境裡發揮', '重視生活品質，舒適與人情往來的花費值得分開記', '看重相處時的自在感，為避免衝突而答應前可多留一點時間', '熟悉的日常、能安心說話的人，是重要的歇息方式'],
    廉貞: ['界線與取捨', '對規則和人情的分寸敏感，也很在意自己認不認同一件事', '容易察覺人際與制度的矛盾，權限、分工說清楚才好施展', '在人情與原則之間需要拿捏，合作前說明各自負擔尤其重要', '很看重關係中的忠誠與界線，模稜兩可的約定容易讓人掛心', '能將在意的事說清楚，往往比反覆猜測更能安定下來'],
    天府: ['守成與配置', '習慣盤點現有條件，留好餘裕再做決定', '擅長維持流程、分配資源，使一項計畫能穩定運作', '看重累積與備用空間，先確認手上可運用的資源才放心', '透過穩定安排與照料細節表達在乎，也需要知道對方的期待', '可預期的時間表和熟悉的空間，往往較能讓人自在'],
    太陰: ['觀察與積累', '會先聽、先觀察，常注意到別人忽略的小地方', '適合有準備時間、需要細察與整理的任務', '在意可長期維持的安排，日常累積與細微耗費都值得留心', '對語氣和細節敏感，心裡的猜測適合找機會溫和地確認', '獨處與安靜的空間，有助於沉澱尚未說出口的心事'],
    貪狼: ['探索與交際', '容易對陌生事物起興趣，也喜歡從人際往來發現新可能', '跨領域、人際開發與創意嘗試較能引起興趣，適合替嘗試訂下收尾時間', '較容易注意到新機會，興趣、人情和日常所需宜分別衡量', '重視互動的新鮮感與吸引力，也適合確認雙方願意怎樣經營日常', '從新鮮的興趣和人際活動得到刺激，也需要為自己留點空白'],
    巨門: ['辨析與說明', '遇到矛盾會想追問，喜歡把問題說清楚', '口頭說明、研究辨析或協商較能發揮，關鍵結論宜留下紀錄', '對條件的細節有疑問就會追查，合作時逐條確認約定較安心', '願意把爭點談明白，提問前說明自己的用意，對方更容易聽進去', '未說清楚的事容易在心裡反覆，寫下已知與未知有助整理'],
    天相: ['協調與公允', '做決定前會先看各方立場，重視做法合不合規矩', '適合協調、審核與跨部門聯繫，分清建議權與決定權會更順手', '在意分配是否公平，最好事先談妥誰負擔什麼', '願意顧全兩邊，但自己的條件也值得被放進討論', '事情有交代、關係中的責任對等時，心裡較為踏實'],
    天梁: ['照應與原則', '碰到棘手的事，傾向用經驗替人理出頭緒', '適合顧問、教學或品質把關一類的任務，宜避免事事接手', '傾向先顧長期責任，替人分擔前值得先看自己的餘裕', '容易站在照應者的位置，給意見之前先聽對方怎麼想', '幫人解決問題會有滿足感，也要替自己保留能求助的對象'],
    七殺: ['決斷與獨當一面', '碰到局勢不明時，願意自己選一條路並承擔後果', '對自主決策、限時解題的任務反應較快，需先確認可承擔的範圍', '安排資源時重決斷，給自己保留調整和回頭的空間很重要', '在感情裡看重行動與自主，較需要明講彼此期待的親密距離', '手上有可自主決定的時間，比一直配合別人的節奏來得自在'],
    破軍: ['拆解與重整', '看見舊方法卡住時，會想重新設計規則', '較能在重整流程、試行新方法的任務裡發揮，適合先小規模試作', '容易因轉換方向而重新安排資源，值得先估算轉換成本', '需要關係保有調整的餘地，想變更相處方式時宜先說明原因', '換一個空間或嘗試不同做法，常比原地苦思更能轉換心情']
  };
  const minor = {
    左輔:'可從同儕分工得到助力', 右弼:'適合善用協作與補位', 天魁:'可以留意師長提點與引介', 天鉞:'有經驗者的指引值得聽取',
    文昌:'重視條理、書寫與整理', 文曲:'看重表達的細膩度以及創作', 祿存:'講究累積與保留餘裕', 天馬:'常用移動、轉換環境來打開局面',
    擎羊:'有直面問題的力道，說話做事宜留轉圜', 陀羅:'提示反覆磨合，值得給事情多一點時間', 火星:'行動反應快，宜留一個停下確認的步驟',
    鈴星:'容易把壓力放在心裡，宜在困擾剛出現時說明', 地空:'適合分清設想與現有條件', 地劫:'提醒先盤點可能的耗損'
  };
  const transforms = {
    祿:'順手、願意投入，也較容易累積往來', 權:'主動承擔、爭取決定權，也要處理隨之而來的責任',
    科:'重視專業、說明與名聲，事情怎麼被理解尤其重要', 忌:'容易放不下，常需要反覆釐清或付出較多心力'
  };
  const palaces = {
    '命宮': {axis:0, subject:'處事方式', check:'面對一件沒有前例的事，您通常先做哪一步？那個習慣最能拿來與命宮對照。'},
    '兄弟宮': {axis:3, subject:'手足及相近輩分的相處', check:'若談到共同照顧家人，可把時間、金錢和聯絡責任分開商量。'},
    '夫妻宮': {axis:3, subject:'親密關係', check:'回想一次雙方都有善意卻沒談攏的情況，看看當時缺的是明確約定、陪伴，還是各自的空間。'},
    '子女宮': {axis:3, subject:'與子女或晚輩的互動', check:'觀察自己在指導晚輩時，什麼會親自示範、什麼願意交給對方嘗試。'},
    '財帛宮': {axis:2, subject:'取得與運用資源的習慣', check:'把最近一個月的收入來源與支出用途各列一欄，看看哪一項最需要自己持續投入。'},
    '疾厄宮': {axis:4, subject:'傳統命理中的耗力方式與生活節奏', check:'可回想哪類日程最容易讓自己累積疲勞。有具體不適，應按症狀向醫療人員求助。'},
    '遷移宮': {axis:1, subject:'離開熟悉環境後的應對', check:'可比較在原本的團隊與新環境裡，哪些能力較容易被人看見。'},
    '交友宮': {axis:3, subject:'朋友、合作對象與團隊互動', check:'若正考慮合作，先談好決策、分工和意見不合時的處理方式。'},
    '官祿宮': {axis:1, subject:'工作角色與做事方法', check:'想一想目前的職務，哪些工作您做得順手，又有哪些責任只有負擔、沒有決定空間？'},
    '田宅宮': {axis:2, subject:'居住安排與家庭資源', check:'可以把居住的秩序、空間使用和共同負擔逐項談清楚。'},
    '福德宮': {axis:4, subject:'內在滿足與休息方式', check:'可回想上一次真正休息過後，是哪個人、哪件事或怎樣的空間讓您恢復精神。'},
    '父母宮': {axis:3, subject:'與父母、長輩及師長的相處方式', check:'關於長輩的期待，可以分開談對方希望您做到什麼，以及您實際能負擔到哪裡。'}
  };
  const aliases = {'僕役宮':'交友宮','仆役宮':'交友宮','事業宮':'官祿宮','官禄宮':'官祿宮','命':'命宮'};
  const normalize = value => {
    const name = String(value || '').trim();
    return aliases[name] || (palaces[name + '宮'] ? name + '宮' : name);
  };
  const all = chart => Array.isArray(chart && chart.palaces) ? chart.palaces : [];
  const named = (chart,name) => all(chart).find(p => normalize(p.name) === normalize(name));
  const nameOf = p => normalize(p && p.name);
  const starName = s => typeof s === 'string' ? s : (s && s.name || '');
  const major = p => (p && p.major || []).map(starName).filter(Boolean);
  const allStars = p => [...(p && p.major || []), ...(p && p.minor || [])];
  const label = p => p ? nameOf(p) + (p.branch ? '在' + p.branch : '') : '';
  const join = arr => arr.filter(Boolean).join('、');
  const transOf = s => {
    const raw = s && (s.mutagen || '');
    return typeof raw === 'string' && raw.replace(/^化/,'') in transforms ? raw.replace(/^化/,'') : '';
  };
  function related(chart, p, offset) {
    if (!p) return undefined;
    const i = branches.indexOf(p.branch);
    if (i < 0) return undefined;
    return all(chart).find(o => o.branch === branches[(i+offset)%12]);
  }
  function placement(chart, p) {
    if (!p) return null;
    const home = major(p);
    const opposite = related(chart,p,6);
    const source = home.length ? p : opposite;
    const names = major(source);
    let line = label(p);
    if (home.length) line += '，' + join(home) + (home.length > 1 ? '同坐' : '坐守');
    else if (names.length) line += '，本宮無十四主星，借對宮' + nameOf(opposite) + '的' + join(names) + '來看';
    else line += '，本宮無十四主星';
    return {home,opposite,source,names,line:line+'。'};
  }
  function readingLine(chart,p) {
    const d = placement(chart,p);
    if (!d) return '';
    const info = palaces[nameOf(p)] || palaces.命宮;
    const axis = info.axis + 1;
    const traits = d.names.filter(n=>stars[n]).map(n => (d.names.length > 1 ? n + '主' + stars[n][0] + '，' : '') + stars[n][axis]);
    return d.line + (traits.length ? '以' + info.subject + '來看，' + traits.join('。') + '。' : '');
  }
  function extra(chart,p) {
    const t = allStars(p).filter(s => transOf(s));
    if (t.length) return t.map(s=>starName(s)+'化'+transOf(s)+'落在'+nameOf(p)+'，傳統上讀作「'+transforms[transOf(s)]+'」').join('。')+'。';
    const s = (p.minor||[]).map(starName).find(n=>minor[n]);
    if (s) return '同宮還有'+s+'，'+minor[s]+'。';
    const info = placement(chart,p);
    if (info && !info.home.length && info.opposite) {
      const borrowed = allStars(info.opposite).find(s=>transOf(s));
      if (borrowed) return '另見對宮'+starName(borrowed)+'化'+transOf(borrowed)+'，這項四化落在'+nameOf(info.opposite)+'，可一併參看。';
    }
    return '';
  }
  function shortPlace(p) {
    return p ? nameOf(p)+'（'+(major(p).length ? join(major(p)) : '無主星')+'）' : '';
  }
  function surrounding(chart,p) {
    const tri = [related(chart,p,4),related(chart,p,8)].filter(Boolean);
    const opp = related(chart,p,6);
    if (!tri.length || !opp) return '';
    return '三方四正上，'+nameOf(p)+'的兩個三合宮為'+tri.map(shortPlace).join('與')+'，對宮是'+shortPlace(opp)+'。';
  }
  function overview(chart) {
    const life = named(chart,'命宮');
    if (!life) return {title:'等待命盤',text:'請先輸入出生資料並排盤。'};
    const d = placement(chart,life);
    const body = all(chart).find(p=>p.isBody);
    const homeText = readingLine(chart,life);
    let bodyText = '';
    if (body) bodyText = body === life ? '身宮也在命宮，可把焦點放在自己想怎麼做，以及實際上如何行動，兩者是否一致。' : '身宮落在'+nameOf(body)+'，從「'+(palaces[nameOf(body)]||palaces.命宮).subject+'」可看您習慣把心力用在哪裡。';
    return {title:d.names.length ? (d.home.length ? join(d.names)+'坐命' : '命宮借'+join(d.names)) : '命宮與身宮', text:[homeText,bodyText||extra(chart,life)].filter(Boolean).join('\n\n')};
  }
  function palace(chart,name) {
    const p = typeof name === 'object' && name ? name : named(chart,name);
    if (!p) return {title:'請選擇宮位',text:'點選命盤上的任一宮即可解讀。'};
    const info = palaces[nameOf(p)] || palaces.命宮;
    return {title:nameOf(p)+' · '+info.subject, text:[readingLine(chart,p)+extra(chart,p),surrounding(chart,p),info.check].filter(Boolean).join('\n\n')};
  }
  const topics = [
    ['夫妻宮',/姻緣|姻缘|戀愛|恋爱|伴侶|對象|感情|婚|夫妻|交往|復合|脫單|單身|桃花|另一半|相親|親密|曖昧|約會|男友|女友|男朋友|女朋友|老公|老婆|先生|太太|冷戰|分手|愛情/],
    ['官祿宮',/事業|工作|官祿|職涯|轉職|職業|求職|創業|升遷|跳槽|退休|職場|主管|主責|教職|教學|當老師|專案|管理職|公職|上班|受僱|面試|產業|職位|適合.{0,4}行業|轉行|留任|接案|加薪|辭職|升職|上司|論文|研究|學業|考試|升學/],
    ['財帛宮',/財|賺錢|理財|金錢|存款|投資|基金|股票|買賣|收入|支出|開銷|負債|欠款|借貸|現金|儲蓄|存錢|偏財|薪水|薪資|酬勞|報酬/],
    ['遷移宮',/遷移|外地|搬遷|出國|移民|海外|海外發展|換環境|外派|外縣市|搬家|異地|離鄉|出差|出外|遠行/],
    ['交友宮',/交友|朋友|人際|人脈|團隊|貴人|合作|合夥|夥伴|同事|識人|社交|小人|部屬/],
    ['田宅宮',/田宅|房產|買房|購屋|房子|置產|買屋|租屋|房貸|住家|居住|裝修|住宅/],
    ['子女宮',/子女|孩子|小孩|晚輩|兒女|親子|兒子|女兒|育兒|生育|懷孕|有孕/],
    ['疾厄宮',/疾厄|健康|身體|生病|疾病|生死|癌|病痛|手術|診斷|治療|壽命|長壽/],
    ['福德宮',/福德|壓力|休息|內心|快樂|焦慮|放鬆|情緒|精神|心情|幸福感|滿足感|睡眠|倦怠|累了/],
    ['父母宮',/父母|父親|母親|爸媽|爸爸|媽媽|長輩|雙親|家長|師長/],
    ['兄弟宮',/手足|兄弟|姊妹|姐妹|哥哥|弟弟|妹妹|姐姐|姊姊/],
    ['命宮',/個性|性格|自己|優勢|人格|特質|性情|優點|缺點|天賦|強項|盲點|作風|全盤|整體|命格|命盤概覽|人生方向/]
  ];
  const within = q => topics.map(([name,re],order)=>({name,at:q.search(re),order})).filter(x=>x.at>=0).sort((a,b)=>a.at-b.at || a.order-b.order).map(x=>x.name);
  const directPalaces = q => [...new Set([...Object.keys(palaces),...Object.keys(aliases).filter(n=>n.endsWith('宮'))].filter(n=>q.includes(n)).sort((a,b)=>q.indexOf(a)-q.indexOf(b)).map(normalize))];
  const commonFollow = /^(那|所以|嗯|假如|如果|然後|舉例|例如|可以|好[的啊]?[$，,。！!？? ]|再|具體|為什麼|為何|怎麼|如何|這|兩[者個]|有什麼|下一步|接下來|需要|還有)|[細詳]說|多說|講白話|說明白|建議|注意什麼|說人話|白話|舉個例/;
  function focusInHistory(history) {
    const turns = [...(Array.isArray(history)?history:[])].reverse().slice(0,16);
    for (const turn of turns) {
      if (turn.role !== 'user') continue;
      const old = String(turn.content||'');
      const matches = [...new Set([...directPalaces(old), ...within(old)])];
      if (matches.length) return {topics:matches,query:old};
      if (Object.keys(stars).some(n=>old.includes(n)) || Object.keys(minor).some(n=>old.includes(n)) || /四化|化[忌祿權科]|身宮|大限/.test(old)) return {topics:[], query:old};
    }
    return {topics:[],query:''};
  }
  function skillFor(chart,p) {
    const d = placement(chart,p);
    const first = d && d.names.find(n=>stars[n]);
    return first ? stars[first][0] : '';
  }
  const actionByStar = {
    紫微:'挑一項需要統籌的工作，事前寫清自己的決定權，完成後再請合作的人回饋', 天機:'針對同一個問題擬兩種做法，各寫一個驗證條件，約定何時做決定',
    太陽:'主動做一次對外說明，先界定說明之後哪些工作仍由原負責人承接', 武曲:'把任務拆成能驗收的階段，實做一階段再看投入的時間是否合理',
    天同:'安排一次小型協作，留意哪種溝通和工作節奏是自己能長期維持的', 廉貞:'把一個模糊的要求改寫成具體分工，和對方確認各自有權決定哪些事',
    天府:'挑一項現有的流程，盤點人手與時程，再看看能否把同樣成果穩定做第二次', 太陰:'整理一份需要細看與歸納的資料，記下準備多久才有把握交付',
    貪狼:'先用一個短期合作嘗試新領域，預先約定交付內容與結束時間', 巨門:'把討論中最容易誤會的一件事寫成一頁說明，請對方用自己的話複述',
    天相:'主持一次小型協調，事前先區分誰能定案、誰能提出意見', 天梁:'安排一次經驗分享，先問對方希望自己示範、提問，還是替成果把關',
    七殺:'接一件能獨立決定、範圍又清楚的任務，事前約定遇到什麼情形要停下來重談', 破軍:'選一個最常卡住的步驟，保留原流程，先以一次小規模試行比較差異'
  };
  function workNext(chart,p,q) {
    const d = placement(chart,p);
    const star = d.names.find(n=>actionByStar[n]);
    const trial = star ? '依'+star+'的象意，您可以'+actionByStar[star]+'。' : palaces.官祿宮.check;
    if (/升遷|升職|加薪|主管|管理職|領導/.test(q)) return '若考慮承接更高職責，先問清楚能決定哪些事、誰提供人力，以及上任三個月後怎樣算做好。'+trial;
    if (/創業|接案|合夥|上班.{0,4}自己/.test(q)) return '若在受僱與自行接案之間選擇，可以先找一個規模小、交付清楚的案子，觀察自己對找客戶、議價與親自交付哪一部分最有把握。'+trial;
    if (/學業|考試|升學|論文|研究/.test(q)) return '談學習與研究，先把它當作做事方法來看。'+trial+'再用實際成績、作品與指導回饋檢驗是否合用。';
    if (/轉職|跳槽|留任|辭職|轉行|換工作|換跑道/.test(q)) return '拿現在的職務和一個具體新職缺比較，看看日常做什麼、有多少決定空間、哪些技能能沿用。'+trial;
    return trial;
  }
  function action(chart,p,q) {
    const name = nameOf(p);
    if (name === '官祿宮') return workNext(chart,p,q);
    if (name === '夫妻宮') {
      if (/復合|分手|冷戰|爭吵|吵架/.test(q)) return '若想重新談一次，先說一件您願意具體改變的事，再聽對方是否也有意願。要判斷關係能否繼續，還是得看雙方現在怎麼回應。';
      if (/脫單|單身|桃花|認識|對象|約會/.test(q)) return '若您正在認識新對象，前幾次相處可留意一件小事。約定臨時改變時，雙方是否願意說明，又是否能照顧彼此的步調。';
      if (/結婚|婚期/.test(q)) return '若考慮結婚，可以先把金錢安排、家務與雙方家庭的界線各談一次，這些互動比單看婚期更能看出準備到哪裡。';
    }
    if (name === '疾厄宮' && /壽命|長壽|病|手術|治療|癌|生死|多久/.test(q)) return '命盤不能判斷身體是否有病、治療方式或壽命。若已有症狀或檢查異常，請交由醫療專業人員評估。';
    if (name === '財帛宮' && /股票|基金|投資|明牌|買入|賣出|賺多少|報酬率/.test(q)) return '這裡可讀的是面對金錢時的習慣。個別標的的價格、買賣時點與報酬率，仍須另外查閱實際財務資料。';
    if (name === '子女宮' && /沒.{0,2}孩子|沒有子女|無子|幾個|幾胎|懷孕|生育|有孕|男孩|女孩|性別/.test(q)) return '此宮可談您如何照應晚輩，無法據此確認懷孕、生育能力、子女人數或性別。';
    if (name === '遷移宮' && /搬|外地|國外|出國|海外|移民|外派/.test(q)) return '若已有兩個地點可選，分別列出當地可用的人脈、日常開銷與回頭調整的空間，把它們放在同一張表裡比較。';
    return (palaces[name]||palaces.命宮).check;
  }
  function support(chart,p) {
    const tri = [related(chart,p,4),related(chart,p,8)];
    const preferred = {官祿宮:'命宮',財帛宮:'官祿宮',命宮:'官祿宮',夫妻宮:'福德宮',遷移宮:'夫妻宮'};
    const peer = tri.find(x=>x&&nameOf(x)===preferred[nameOf(p)]) || tri.find(x=>x&&major(x).length) || tri.find(Boolean);
    if (!peer) return '';
    const pair = placement(chart,peer);
    const theme = skillFor(chart,peer);
    const pos = pair.home.length ? shortPlace(peer) : (pair.names.length ? nameOf(peer)+'借對宮'+join(pair.names) : shortPlace(peer));
    const together = {
      官祿宮:'可把自己慣用的方法，與職位真正允許的做法放在一起比較', 財帛宮:'可以對照工作上擅長的事，是否也能成為穩定的收入來源',
      命宮:'可從實際承接的任務，反觀自己的做事習慣', 夫妻宮:'兩人相處除了看表面互動，也要看心裡在意什麼、怎樣才算自在',
      遷移宮:'換環境時，也值得考量重要關係將如何配合', 田宅宮:'生活空間與照顧家人的安排可以一併考慮'
    };
    return '三合會到'+pos+'。'+(theme ? '這一側重「'+theme+'」。' : '')+(together[nameOf(p)] || '可從「'+(palaces[nameOf(peer)]||palaces.命宮).subject+'」對照本宮所談的事')+'。';
  }
  function transformations(chart,q) {
    const wanted = [...new Set(Array.from(q.matchAll(/化([祿權科忌])/g),m=>m[1]))];
    const hits = [];
    for (const p of all(chart)) for (const s of allStars(p)) {
      const k = transOf(s);
      if (k && (!wanted.length || wanted.includes(k))) hits.push({p,s,k});
    }
    if (!hits.length) return '目前盤面沒有列出您指定的生年四化資料。可以點選宮位，先從該宮的主星與對宮讀起。';
    const relationshipConcern = /離婚|分手|婚姻|感情/.test(q) && wanted.includes('忌');
    const intro = relationshipConcern ? '單看化忌，不能斷定一段感情的結果。先看看這張盤的化忌實際落在哪一宮。' : '這張本命盤列出的生年四化如下。';
    const ending = relationshipConcern ? '若正為一段關係擔心，可以先談一件彼此反覆卡住的事，再看雙方是否願意協調。' : '這些位置描述出生盤的傾向。若要分辨哪一年特別明顯，還要另看該年的流年盤。';
    return intro+'\n\n'+hits.map(({p,s,k})=>'• '+starName(s)+'化'+k+'在'+label(p).replace('在','（')+(p.branch?'）':'')+'。就'+(palaces[nameOf(p)]||palaces.命宮).subject+'來說，可以留意「'+transforms[k]+'」。').join('\n\n')+'\n\n'+ending;
  }
  function starAnswer(chart,target,q) {
    const found = all(chart).find(p=>allStars(p).some(s=>starName(s)===target));
    if (!found) return '這張盤列出的星曜中沒有找到'+target+'。可先點選想看的宮位，確認星名。';
    const s = allStars(found).find(o=>starName(o)===target);
    const f = nameOf(found);
    const info = palaces[f]||palaces.命宮;
    const requested = directPalaces(q)[0];
    let opener = '盤上'+target+'落在'+nameOf(found)+'（'+found.branch+'）。';
    if (requested && requested!==f) {
      const requestedP=named(chart,requested);
      const distance=requestedP ? (branches.indexOf(found.branch)-branches.indexOf(requestedP.branch)+12)%12 : -1;
      const relation = distance===6 ? '它在'+requested+'的對宮' : distance===4||distance===8 ? '它與'+requested+'三合' : '若要讀'+requested+'，要從該宮實坐或對宮所借的主星看起';
      opener+='您提到'+requested+'，'+relation+'。';
    }
    const sign = stars[target] ? '「'+stars[target][0]+'」是它的主要象意。放在'+info.subject+'這個題目上，可讀作「'+stars[target][info.axis+1]+'」。' : '按輔曜的讀法，它提示「'+minor[target]+'」。';
    const degree = (s.brightness||'').trim();
    const asserted = q.match(/化([祿權科忌])/);
    let actualChange = '';
    if (asserted && asserted[1] !== transOf(s)) {
      const actual = all(chart).flatMap(p=>allStars(p).filter(a=>transOf(a)===asserted[1]).map(a=>({p,a})))[0];
      if (actual) actualChange = '您提的化'+asserted[1]+'，在這張生年盤落於'+nameOf(actual.p)+'的'+starName(actual.a)+'。';
    }
    const info2 = actualChange + (degree && /亮度|廟|旺|陷|得地|平|利/.test(q) ? '盤上標示的亮度為「'+degree+'」，是傳統對星曜在此地支發揮情形的描述。' : '') + (transOf(s) ? '此星帶生年化'+transOf(s)+'，也要留意「'+transforms[transOf(s)]+'」。' : '');
    return [opener+sign, info2, action(chart,found,q)].filter(Boolean).join('\n\n');
  }
  function ageRange(p) {
    const v = p.ageRange;
    if (Array.isArray(v) && v.length === 2) return v.map(Number);
    if (typeof v === 'string') {
      const m = v.match(/(\d+)\D+(\d+)/);
      if (m) return [Number(m[1]),Number(m[2])];
    }
    return null;
  }
  function period(chart,q) {
    const a = q.match(/(?:虛歲\s*)?(\d{1,3})\s*(?:歲|虚岁|虛歲)/);
    const requested = directPalaces(q);
    const p = a ? all(chart).find(p=>{
      const r=ageRange(p); return r && +a[1]>=r[0] && +a[1]<=r[1];
    }) : requested.length ? named(chart,requested[0]) : null;
    if (p && ageRange(p)) {
      const r=ageRange(p);
      return '這張盤的'+r[0]+'～'+r[1]+'虛歲大限走到本命'+nameOf(p)+'（'+p.branch+'）。讀這十年的主題，可以先從「'+(palaces[nameOf(p)]||palaces.命宮).subject+'」切入。\n\n'+readingLine(chart,p)+'\n\n這是大限落宮的初步讀法。十年內哪一年發生某件事，還需要當年的流年宮位與四化。';
    }
    const spans = all(chart).map(p=>({p,r:ageRange(p)})).filter(v=>v.r).sort((a,b)=>a.r[0]-b.r[0]);
    if (spans.length) return (a?'盤面列出的範圍沒有涵蓋這個虛歲。':'大限每十年換一宮，這張盤依虛歲標示。')+'例如'+spans.slice(0,2).map(({p,r})=>r[0]+'～'+r[1]+'虛歲走本命'+nameOf(p)).join('，')+'。您想看幾虛歲？';
    return '大限以十年為期。這次排出的資料沒有列出各宮的大限歲數，可先從本命十二宮看長期傾向。';
  }
  const unsupportedTime = /今年|明年|後年|去年|今年底|這個月|明天|下[個一]?月|下半年|上半年|流年|流月|何時|何年|哪年|哪一年|幾月|什麼時候|何時候|20\d{2}\s*年?/;
  const yearLine = '您問的是時間點，這張本命盤可以談長期傾向。要落到某一年或某一月，還需另排流年或流月。';
  function answer(chart,question,history) {
    const q = String(question||'').trim();
    if (!all(chart).length) return '請先輸入出生資料並完成排盤，我才能依盤上的宮位和星曜回答。';
    if (!q) return '您想先看哪件事？可以談工作、感情、財務，也可以直接問盤上的某顆星。';
    const turns = Array.isArray(history) ? history.slice() : [];
    if (turns.length && turns[turns.length-1].role==='user' && String(turns[turns.length-1].content||'').trim()===q) turns.pop();
    const last = focusInHistory(turns);
    const qStar = [...Object.keys(stars),...Object.keys(minor)].find(n=>q.replace(/紫微斗數/g,'').includes(n));
    const requested = [...new Set([...directPalaces(q),...within(q)])];
    const ordinal = q.match(/(?:剛才的?|前面提的?)?第?([一二12])個/);
    const follow = !requested.length && !qStar && (commonFollow.test(q) || ordinal) && Boolean(last.query);
    const priorQ = follow ? last.query : '';
    const combined = priorQ ? priorQ+' '+q : q;
    if (/大限|十年運/.test(q) || (/\d{1,3}\s*(?:歲|虛歲)/.test(q) && (!requested.length || /大限|十年|虛歲/.test(combined)))) return period(chart,combined);
    if (/命主|身主/.test(q) && !qStar) {
      const pieces = [];
      if (/命主/.test(q)) pieces.push('盤中命主為'+chart.soul+'，依命宮地支定出。');
      if (/身主/.test(q)) pieces.push('盤中身主為'+chart.body+'，依出生年地支定出。');
      const life = named(chart,'命宮');
      return pieces.join('')+'命主、身主是兩個另外推得的名稱。要知道命宮坐哪幾顆主星，仍須看十二宮中的實際星位。'+placement(chart,life).line;
    }
    if (/五行局|[水木金土火][二三四五六]局/.test(q)) return '此盤是'+chart.element+'。五行局用於安紫微星與定大限起歲，局名中的數字就是第一步大限開始的虛歲。'+(all(chart).some(p=>ageRange(p)) ? '盤上每宮另標十年大限，可以接著問某個虛歲走到哪一宮。' : '');
    if (qStar) return starAnswer(chart,qStar,q);
    if (/四化|化[祿權科忌]/.test(q)) return transformations(chart,q);
    if (/身宮/.test(q)) {
      const p = all(chart).find(x=>x.isBody);
      return p ? '您的身宮與'+nameOf(p)+'同宮。身宮用來參看慣常的行動與投入之處，落在這裡，焦點就在「'+(palaces[nameOf(p)]||palaces.命宮).subject+'」。\n\n'+readingLine(chart,p)+'\n\n'+action(chart,p,q) : '目前資料沒有列出身宮落點。';
    }
    if (/三方|四正|對宮|借星|空宮|三合/.test(q)) {
      const concept = /對宮是什麼|什麼是對宮|三方四正是什麼|什麼是三方四正|三合是什麼|什麼是三合|什麼是空宮|空宮是什麼/.test(q);
      const p = named(chart,requested[0]||last.topics[0]||'命宮');
      const definition = concept ? '本宮是當下要看的宮位，對宮是盤面正對面的宮，相隔四宮的兩處是三合宮。這四處合稱三方四正。若宮內沒有十四主星，就稱為空宮。' : '';
      const d = placement(chart,p);
      return [definition,d.line,surrounding(chart,p),d.home.length ? '本宮有主星，先讀本宮，再觀察對宮與兩個三合宮帶來的條件。' : '借對宮是用對面的主星參讀，本宮自己的輔星與生年四化仍要分開看。',extra(chart,p)].filter(Boolean).join('\n\n');
    }
    let topicsToRead = requested.length ? requested : follow ? last.topics : [];
    if (follow && ordinal && last.topics.length) {
      const i = /[二2]/.test(ordinal[1]) ? 1 : 0;
      if (!last.topics[i]) return '剛才主要談的是'+last.topics[0]+'。您指的另一項是宮位、星曜，還是前面提到的做法？';
      topicsToRead = [last.topics[i]];
    }
    if (!topicsToRead.length && follow && priorQ) {
      const oldStar = [...Object.keys(stars),...Object.keys(minor)].find(n=>priorQ.includes(n));
      if (oldStar) {
        const p = all(chart).find(p=>allStars(p).some(s=>starName(s)===oldStar));
        if (p) return '承接剛才的'+oldStar+'，可以把它放回'+nameOf(p)+'的日常情境來看。\n\n'+action(chart,p,q)+'\n\n'+support(chart,p);
      }
      if (/化[忌祿權科]|四化/.test(priorQ)) return transformations(chart,priorQ);
      if (/身宮/.test(priorQ)) topicsToRead = [nameOf(all(chart).find(p=>p.isBody))].filter(Boolean);
    }
    if (!topicsToRead.length && /整張|整體|總覽|解盤|怎麼看我的命盤|分析.{0,3}命盤|看看我的命盤/.test(q)) topicsToRead=['命宮'];
    if (!topicsToRead.length) {
      if (unsupportedTime.test(q)) return yearLine+'您是想問某段時間的工作、感情，還是其他面向？';
      if (/^(謝謝|感謝|多謝|收到|了解|明白)[您你了！!。\s]*$/.test(q)) return '不客氣。您也可以點選盤上另一個宮位，接著問裡面的星曜。';
      if (/^(你好|您好|嗨|哈囉|開始)[！!。\s]*$/.test(q)) return '您好。'+overview(chart).text+'\n\n您想先談工作、感情，還是哪個宮位？';
      return '想把這個問題對回您的命盤，我需要知道您關心的是哪件事。是工作上的選擇、與某個人的相處，還是您自己的做事方式？也可以直接指出想看的宮位或星曜。';
    }
    const ps=topicsToRead.map(n=>named(chart,n)).filter(Boolean).slice(0,2);
    if (!ps.length) return '沒有在這張盤找到對應的宮位。請選一個盤上列出的宮名。';
    const p=ps[0];
    if (ps.length>1 && nameOf(ps[1])==='命宮' && !directPalaces(q).includes('命宮')) ps.pop();
    const timed = unsupportedTime.test(q) ? yearLine : '';
    if (ps.length>1) {
      const peer=ps[1];
      const summary='把兩宮放在一起看，'+nameOf(p)+'談'+palaces[nameOf(p)].subject+'，'+nameOf(peer)+'則談'+palaces[nameOf(peer)].subject+'。';
      const takeaway = /差[別異]|不同|分別|哪個好|哪個比較/.test(q) ? summary : action(chart,p,combined);
      return [timed,readingLine(chart,p)+extra(chart,p),readingLine(chart,peer)+extra(chart,peer),takeaway].filter(Boolean).join('\n\n');
    }
    if (follow) {
      if (/為何|為什麼|怎麼看出|依據|根據/.test(q)) return ['判讀'+nameOf(p)+'，先看本宮有無主星，再對照三合與對宮。'+placement(chart,p).line,surrounding(chart,p),extra(chart,p)||support(chart,p)].filter(Boolean).join('\n\n');
      return [timed,'接著剛才的'+nameOf(p)+'來看。'+action(chart,p,combined),support(chart,p),extra(chart,p)].filter(Boolean).join('\n\n');
    }
    if (nameOf(p)==='命宮' && /整體|整張|概覽|總覽|全盤|命格/.test(q)) return [overview(chart).text,support(chart,p)].filter(Boolean).join('\n\n');
    return [timed,readingLine(chart,p)+extra(chart,p),support(chart,p),action(chart,p,combined)].filter(Boolean).join('\n\n');
  }
  global.ZiweiReading = Object.freeze({overview,palace,answer});
})(typeof window === 'object' ? window : globalThis);
