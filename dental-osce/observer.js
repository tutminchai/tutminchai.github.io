/** A companion window owned by the local simulation. No remote messaging. */
export function openObserver(type, initial, onResponse) {
  if (!['patient', 'examiner'].includes(type)) return null;
  const patientMode = type === 'patient';
  const roleTitle = patientMode ? '標準病人' : '考官評分';
  const names = ['初次會面', '詢問病史', '判讀檢查', '討論治療', '抽吸操作', '回家照護'];
  const lines = [
    ['醫師您好，我的牙齒好痛，臉也腫起來了。', '診所說我的骨頭裡有一塊黑影，叫我來醫院看看。'],
    ['我的牙齒痛了三天，臉也腫了，痛得睡不著。', '平常很少看牙，五年前曾經到診所抽神經。這次診所說骨頭有病變，才轉來醫院。', '五年前出過車禍，那時候有撞到臉。', '沒有其他疾病，也沒有藥物過敏。不過我懷孕三週了。', '我今年四十歲，這是第一次懷孕。'],
    ['我的骨頭裡長了什麼？是腫瘤嗎？', '可以指給我看，哪裡是您說的黑影嗎？', '光看這張片子就能確定嗎？'],
    ['一定要開刀嗎？有沒有別的辦法？我怕傷到寶寶。', '治療要多久？哪一種比較好？', '我才剛懷孕，吃藥會不會影響寶寶？'],
    ['醫師，您現在要做什麼？', '我有點害怕，可以先跟我說明一下嗎？'],
    ['剛才抽出來的是什麼？', '抽完膿水後要注意什麼？', '回家後有什麼情況要馬上回來看診？', '懷孕期間，我該怎麼照顧牙齒？']
  ];
  let win, doc;
  try {
    const key = 'dental_' + type + '_' + Math.random().toString(36).slice(2);
    win = window.open('', key, 'popup=yes,width=1110,height=840,resizable=yes,scrollbars=yes');
    if (!win || win.closed || win.location.href !== 'about:blank') return null;
    doc = win.document;
    doc.documentElement.lang = 'zh-Hant-TW';
    doc.title = roleTitle + '｜牙科互動診間';
  } catch { return null; }
  const isOpen = () => {
    try { return !!win && !win.closed && win.document === doc; }
    catch { return false; }
  };
  const close = () => { if (isOpen()) win.close(); };
  const $ = id => doc.getElementById(id);
  const make = (tag, className = '', text = '') => {
    const n = doc.createElement(tag);
    if (className) n.className = className;
    n.textContent = text;
    return n;
  };
  const meta = make('meta');
  meta.name = 'viewport';
  meta.content = 'width=device-width, initial-scale=1';
  doc.head.append(meta, make('style', '', `
    :root{--teal:#087f76;--deep:#105f59;--ink:#172f3b;--sub:#546b76;--line:#dce7e9;--mint:#e5f6f2;--paper:#f1f6f8}
    *{box-sizing:border-box}
    body{margin:0;background:var(--paper);color:var(--ink);font:16px/1.55 -apple-system,BlinkMacSystemFont,"PingFang TC","Microsoft JhengHei",sans-serif}
    [hidden]{display:none!important}
    button,select,textarea{font:inherit;color:inherit;cursor:pointer;border:1px solid #cbdcdf;background:#fff;border-radius:10px;padding:8px 12px}
    button,select{font-weight:600;min-height:40px}
    :focus-visible{outline:3px solid #32b3a9;outline-offset:2px}
    button:not(:disabled):hover{border-color:var(--teal);color:var(--deep);background:#f0faf8}
    button:disabled,textarea:disabled{opacity:.55;cursor:default}
    .primary,button[aria-pressed=true],button[aria-pressed=true]:hover,.primary:not(:disabled):hover{background:var(--teal);border-color:var(--teal);color:white}
    .primary:not(:disabled):hover{background:var(--deep)}
    .link{color:var(--teal);font-size:.9rem;padding:3px 7px;border-color:transparent;min-height:32px;flex-shrink:0}
    .row,header,section>h2,.heading,.controls,.bar{display:flex;align-items:center;gap:10px}
    header,.heading,.controls,.bar,section>h2{justify-content:space-between}
    header{background:#fff;border-bottom:1px solid var(--line);padding:13px 3vw;gap:12px}
    .symbol{width:42px;height:42px;display:grid;place-items:center;border-radius:13px;background:var(--teal);color:white;flex-shrink:0}
    .symbol svg{width:25px;height:25px}
    h1,h2,h3,p{margin:0}
    h1{font-size:1.2rem;letter-spacing:.02em}
    h2{font-size:1.12rem}
    h3{font-size:1rem}
    small,.note,#state,#total,.count{color:var(--sub);font-size:.9rem}
    #timer{font-variant-numeric:tabular-nums;background:var(--mint);color:var(--deep);border-radius:10px;padding:6px 13px;font-weight:700;white-space:nowrap}
    #timer.urgent{color:#984421;background:#ffefe6}
    #caseName{font-size:.95rem;max-width:40vw;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
    .heading,main{max-width:1390px;width:94%;margin:0 auto}
    .heading{padding:16px 0;gap:12px}
    .sceneNo,.badge{background:var(--mint);color:var(--deep);padding:4px 10px;border-radius:8px;flex-shrink:0;font-size:.9rem;font-weight:700}
    #scene{font-size:1.05rem;font-weight:700;overflow-wrap:anywhere}
    main{display:grid;grid-template-columns:minmax(0,.95fr) minmax(0,1.2fr);gap:18px;padding-bottom:22px}
    section{background:white;border-radius:18px;border:1px solid var(--line);min-width:0;box-shadow:0 4px 14px #23475605}
    section>h2,.bar{padding:16px 20px}
    section>h2{border-bottom:1px solid var(--line)}
    .timeline{align-self:start;position:sticky;top:14px;display:flex;flex-direction:column;max-height:calc(100vh - 160px)}
    #log{overflow:auto;overscroll-behavior:contain;min-height:175px;padding:0 20px 8px;scrollbar-gutter:stable}
    .entry{display:grid;gap:5px;margin:17px 0;overflow-wrap:anywhere;min-width:0}
    .entry>div{display:flex;align-items:center;gap:12px;font-size:.9rem;color:var(--sub)}
    time{font-variant-numeric:tabular-nums;color:var(--sub);font-size:.83rem}
    .entry p{font-size:1.01rem;white-space:pre-wrap;padding:11px 14px;background:#f0f5f7;border-radius:4px 14px 14px;justify-self:start}
    .entry.pat>div{justify-content:flex-end;color:var(--deep)}
    .entry.pat p{background:var(--mint);color:#134c47;justify-self:end;border-radius:14px 4px 14px 14px}
    .empty{padding:40px 12px;color:var(--sub);text-align:center}
    #follow{align-self:center;background:#fff;margin:8px auto 14px;color:var(--teal)}
    .board{padding:18px 20px}
    .bar{padding:0;margin-bottom:12px;flex-wrap:wrap}
    .count{font-variant-numeric:tabular-nums}
    #presets{display:grid;gap:9px}
    .line{font-size:1.01rem;line-height:1.55;padding:12px 14px;text-align:left;font-weight:500;overflow-wrap:anywhere}
    .suggested{background:#f0faf8;border-color:#9ad4cb}
    .line small{display:block;margin-bottom:3px;font-weight:700;color:var(--teal)}
    .line.sent{border-color:var(--teal);background:var(--mint)}
    #custom{border-top:1px solid var(--line);margin-top:20px;padding-top:16px}
    textarea{display:block;resize:vertical;cursor:text;width:100%;margin:10px 0;min-height:85px}
    .note{margin:10px 0;overflow-wrap:anywhere}
    #status{min-height:1.5em;color:var(--deep);font-weight:600;font-size:.94rem}
    .track{height:6px;background:#e7eff0;border-radius:6px;overflow:hidden}
    #fill{height:100%;background:var(--teal)}
    .grade{display:grid;grid-template-columns:minmax(0,1fr) auto;align-items:center;gap:14px;border-top:1px solid #e7edef;padding:13px 0;overflow-wrap:anywhere}
    .grade>span{font-size:1rem}
    .grade i{font-style:normal;display:inline-block;font-weight:700;font-size:.88rem;color:var(--teal);padding-right:8px}
    .grade .row,#overall{gap:6px}
    .grade button,#overall button{width:42px;min-height:42px;padding:6px 0;font-size:1.05rem;font-variant-numeric:tabular-nums}
    .summary{padding:14px 0;border-top:1px solid var(--line);display:flex;align-items:center;gap:12px;justify-content:space-between;flex-wrap:wrap}
    #total{color:var(--deep);font-weight:700}
    .small{font-size:.88rem}
    @media(max-width:900px){main{gap:12px;grid-template-columns:minmax(0, .8fr) minmax(0,1fr)}.board{padding:14px}.grade{gap:8px}.grade button{width:36px}.row{gap:7px}}
    @media(max-width:725px){main{grid-template-columns:1fr}#caseName{display:none}.timeline{position:static;max-height:35vh;min-height:155px}#log{min-height:70px}section>h2{padding:11px 14px}.heading{flex-wrap:wrap;gap:5px;padding:12px 0}.heading .row{min-width:0}.grade button{width:40px}}
    @media(max-width:415px){.grade{grid-template-columns:1fr}.controls{flex-wrap:wrap}.symbol{display:none}#state{font-size:.8rem}h1{font-size:1.06rem}}
  `));
  doc.body.innerHTML = `
    <header>
      <div class="row">
        <span class="symbol" aria-hidden="true"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">
          <path d="${patientMode ? 'M16 8a4 4 0 1 1-8 0 4 4 0 0 1 8 0ZM5 21v-2q0-5 7-5t7 5v2' : 'M9 5H5v16h14V5h-4M9 3h6v4H9ZM8 13l3 3 5-5'}"/>
        </svg></span>
        <div><small>牙科互動診間</small><h1>${roleTitle}</h1></div>
      </div>
      <strong id="caseName"></strong>
      <div id="timer" role="timer"></div>
    </header>
    <div class="heading"><div class="row"><span class="sceneNo" id="sceneNo"></span><span id="scene"></span></div><span id="state">與本機診間同步</span></div>
    <main>
      <section class="timeline">
        <h2>診間紀錄 <span class="count" id="count"></span></h2>
        <div id="log" role="log" aria-label="考生操作與對話" tabindex="0"></div>
        <button id="follow" hidden>查看最新紀錄</button>
      </section>
      <section>
        <h2>${patientMode ? '病人回覆' : '臨床表現評量'} <span id="status" role="status"></span></h2>
        <div class="board">${patientMode ? `
          <div class="bar"><label for="scenePick"><b>快速台詞</b></label><select id="scenePick" aria-label="選擇台詞場次"></select></div>
          <p class="note">點選台詞就會送到診間。請依考生問到的內容回答，保留還沒問到的線索。</p>
          <div id="presets"></div>
          <form id="custom">
            <label for="reply"><b>自行回覆</b></label>
            <textarea id="reply" rows="3" maxlength="300" placeholder="輸入病人想說的話，請勿填寫真實病人資料。"></textarea>
            <div class="controls"><span class="count" id="chars"></span><button class="primary" type="submit" id="send" disabled>送出回覆</button></div>
          </form>` : `
          <div class="bar"><strong id="progress"></strong><button class="link" id="next">找未評項目</button></div>
          <div class="track"><div id="fill"></div></div>
          <p class="note">0 未做到　1 部分做到　2 完全做到<br>點選即同步，再點同一分數可取消。</p>
          <div id="ratings"></div>
          <div class="summary"><h3>整體表現 <small>另計</small></h3><div class="row" id="overall" role="group" aria-label="整體表現，1 至 5 分"></div></div>
          <div class="bar"><strong id="total"></strong><span class="count" id="overallText"></span></div>`}
        </div>
      </section>
    </main>`;
  let snap, lastLog = [], lastCase = null, lastStage = null, lastLine = null;
  let manual = [], overall = 0, rubric = [], viewedStage = 0;
  const log = $('log');
  const follow = () => { log.scrollTop = log.scrollHeight; $('follow').hidden = true; };
  $('follow').onclick = follow;
  const nearEnd = () => log.scrollHeight - log.scrollTop - log.clientHeight < 48;
  log.onscroll = () => { if (nearEnd()) $('follow').hidden = true; };
  function renderLog(rows, reset) {
    const append = !reset && rows.length >= lastLog.length && lastLog.every((r,i) =>
      r.who === rows[i].who && r.text === rows[i].text && r.time === rows[i].time);
    if (append && rows.length === lastLog.length) return;
    const auto = !append || !lastLog.length || nearEnd();
    if (!append || !lastLog.length) log.replaceChildren();
    if (!rows.length) log.append(make('p','empty','等待考生開始看診'));
    rows.slice(append ? lastLog.length : 0).forEach(r => {
      const n = make('article', /病人|病患|患者/.test(r.who) ? 'entry pat' : 'entry');
      const top = make('div');
      top.append(make('b','',r.who), make('time','',r.time || ''));
      n.append(top, make('p','',r.text));
      log.append(n);
    });
    $('count').textContent = rows.length + ' 筆';
    lastLog = rows.map(r => ({who:r.who, text:r.text, time:r.time}));
    if (auto) follow();
    else $('follow').hidden = false;
  }
  function send(text) {
    text = text.trim();
    if (!text || snap.done) return false;
    try { onResponse({type:'say', text}); }
    catch { $('status').textContent = '未送出，請檢查診間'; return false; }
    $('status').textContent = '回覆已送出';
    return true;
  }
  function renderLines() {
    const p = $('presets');
    p.replaceChildren();
    const suggestion = viewedStage === snap.stage ? String(snap.patient || '').trim() : '';
    const choices = [...new Set([suggestion, snap?.caseLines?.[viewedStage], ...(viewedStage===1 && snap?.caseHistory ? snap.caseHistory : lines[viewedStage])].filter(Boolean))];
    choices.forEach(text => {
      const b = make('button','line');
      if (text === suggestion) {
        b.classList.add('suggested');
        b.append(make('small','','本場提示'));
      }
      b.append(doc.createTextNode(text));
      b.disabled = !!snap.done;
      b.onclick = () => {
        if (!send(text)) return;
        p.querySelectorAll('.sent').forEach(n => n.classList.remove('sent'));
        b.classList.add('sent');
      };
      p.append(b);
    });
  }
  if (patientMode) {
    names.forEach((name,i) => {
      const o = make('option','', '第 ' + (i+1) + ' 場 · ' + name);
      o.value = i;
      $('scenePick').append(o);
    });
    $('scenePick').onchange = e => { viewedStage = Number(e.target.value); renderLines(); };
    const reply = $('reply');
    reply.oninput = () => {
      $('chars').textContent = reply.value.length + ' / 300';
      $('send').disabled = !reply.value.trim() || !!snap.done;
    };
    $('custom').onsubmit = e => {
      e.preventDefault();
      if (send(reply.value)) { reply.value = ''; reply.oninput(); reply.focus(); }
    };
    reply.onkeydown = e => {
      if (e.key === 'Enter' && (e.metaKey || e.ctrlKey) && !e.isComposing) {
        e.preventDefault(); $('custom').requestSubmit();
      }
    };
  }
  function grade(i, value) {
    const previous = [...manual], old = overall;
    if (i === -1) overall = overall === value ? 0 : value;
    else manual[i] = manual[i] === value ? null : value;
    paintScores();
    try {
      onResponse({type:'score', manual:[...manual], overall});
      $('status').textContent = '已同步至診間';
    } catch {
      manual = previous; overall = old;
      paintScores(); $('status').textContent = '同步失敗，請重試';
    }
  }
  function setButtons(parent, index, choices) {
    parent.replaceChildren();
    choices.forEach(v => {
      const b = make('button','',String(v));
      b.setAttribute('aria-label', v + ' 分');
      b.dataset.val = v;
      b.onclick = () => grade(index, v);
      parent.append(b);
    });
  }
  function buildScores(labels) {
    rubric = [...labels];
    $('ratings').replaceChildren();
    rubric.forEach((label,i) => {
      const r = make('div','grade'), t = make('span'), g = make('div','row');
      t.append(make('i','',String(i+1).padStart(2,'0')), doc.createTextNode(label));
      g.setAttribute('role','group'); g.setAttribute('aria-label',label);
      setButtons(g, i, [0,1,2]); r.append(t,g); $('ratings').append(r);
    });
    setButtons($('overall'), -1, [1,2,3,4,5]);
    $('next').onclick = () => {
      const i = manual.indexOf(null);
      const r = i < 0 ? $('overall') : $('ratings').children[i];
      r.scrollIntoView({block:'center'});
      r.querySelector('button').focus({preventScroll:true});
    };
  }
  function paintScores() {
    if (patientMode) return;
    const graded = manual.filter(n => n !== null);
    const sum = graded.reduce((a,b) => a + b,0);
    const all = graded.length === rubric.length;
    $('progress').textContent = '已評 ' + graded.length + ' / ' + rubric.length + ' 項';
    $('fill').style.width = (100 * graded.length / (rubric.length || 1)) + '%';
    $('total').textContent = (all ? '項目總分 ' : '已評項目小計 ') + sum + ' / ' + graded.length * 2;
    $('overallText').textContent = overall ? '整體 ' + overall + ' / 5' : '整體尚未評分';
    $('next').textContent = all && !overall ? '評整體表現' : '找未評項目';
    $('next').hidden = all && !!overall;
    const show = (n,v) => n.querySelectorAll('button').forEach(b => b.setAttribute('aria-pressed', String(Number(b.dataset.val) === v)));
    [...$('ratings').children].forEach((r,i) => show(r,manual[i]));
    show($('overall'),overall);
  }
  function update(s) {
    if (!isOpen()) return;
    const fresh = s.id !== lastCase || !snap;
    const stageChanged = s.stage !== lastStage || fresh;
    const endChanged = snap?.done !== s.done;
    snap = {...s};
    $('caseName').textContent = s.title;
    $('timer').textContent = s.done ? '本場已結束' : (s.remaining || '不計時');
    $('timer').classList.toggle('urgent', !s.done && /^00:[0-5]\d$/.test(s.remaining));
    $('scene').textContent = s.scene || names[s.stage];
    $('sceneNo').textContent = '第 ' + (s.stage + 1) + ' / 6 場';
    $('state').textContent = s.done ? (patientMode ? '回覆已停止' : '可檢視評分') : '與本機診間同步';
    if (stageChanged || endChanged) $('status').textContent = '';
    renderLog(s.log || [],fresh);
    if (patientMode) {
      if (fresh) $('reply').value = '';
      if (stageChanged) { viewedStage = s.stage; $('scenePick').value = viewedStage; }
      if (stageChanged || endChanged || lastLine !== s.patient) renderLines();
      $('reply').disabled = !!s.done;
      $('reply').oninput();
    } else {
      const labels = s.rubric || [];
      const changed = fresh || rubric.length !== labels.length || labels.some((t,i) => rubric[i] !== t);
      if (changed) buildScores(labels);
      const next = labels.map((_,i) => [0,1,2].includes(s.manual?.[i]) ? s.manual[i] : null);
      const nextOverall = [1,2,3,4,5].includes(s.overall) ? s.overall : 0;
      if (changed || nextOverall !== overall || next.some((v,i) => v !== manual[i])) {
        manual = next; overall = nextOverall; paintScores();
      }
    }
    lastCase = s.id; lastStage = s.stage; lastLine = s.patient;
  }
  try { update(initial); } catch { close(); return null; }
  return {update, close, isOpen};
}
