(() => {
  'use strict';

  const byId = (id) => document.getElementById(id);
  const node = (tag, className, content) => {
    const el = document.createElement(tag);
    if (className) el.className = className;
    if (content !== undefined && content !== null) el.textContent = String(content);
    return el;
  };

  // 地支固定在方盤的座標，宮名和星曜隨出生資料改變。
  const coordinates = {
    巳: [1, 1], 午: [1, 2], 未: [1, 3], 申: [1, 4],
    辰: [2, 1], 酉: [2, 4], 卯: [3, 1], 戌: [3, 4],
    寅: [4, 1], 丑: [4, 2], 子: [4, 3], 亥: [4, 4],
  };
  const exampleDate = '1990-06-15';
  let chart;
  let activePalace;
  let generation = 0;
  let conversation = [];
  let waitingForReply = false;
  let lastInputs = '';
  let calendarMode = 'solar';

  function palaceButton(palace) {
    const button = node('button', 'palace');
    const [row, column] = coordinates[palace.branch];
    button.type = 'button';
    button.style.gridRow = row;
    button.style.gridColumn = column;
    button.dataset.palace = palace.name;
    button.setAttribute('aria-pressed', String(activePalace === palace.name));
    button.setAttribute('aria-label', `${palace.name}，${palace.stem}${palace.branch}，${palace.major.map(s => s.name).join('、') || '空宮'}。點選查看解讀`);
    const top = node('span', 'p-top');
    top.append(node('span', 'p-name', palace.name), node('span', 'p-branch', `${palace.stem}${palace.branch}`));
    const major = node('span', 'p-stars');
    if (!palace.major.length) major.append(node('span', 'empty-stars', '空宮'));
    for (const star of palace.major) {
      const item = node('span', 'p-star', star.name);
      if (star.brightness) item.title = `${star.name}（${star.brightness}）`;
      if (star.mutagen) item.append(node('small', 'mutagen', star.mutagen));
      major.append(item);
    }
    const extra = node('span', 'p-extra', palace.minor.map(s => s.name + (s.mutagen ? `化${s.mutagen}` : '')).join('、'));
    button.append(top, major, extra);
    if (palace.isBody) button.append(node('span', 'body-mark', '身宮'));
    button.addEventListener('click', () => {
      selectPalace(palace.name);
      const heading = byId('selectedTitle');
      heading.tabIndex = -1;
      heading.focus({preventScroll: true});
      heading.scrollIntoView({behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth', block: 'center'});
    });
    return button;
  }

  function centerCard() {
    const center = node('div', 'chart-center');
    center.style.gridArea = '2 / 2 / 4 / 4';
    const emblem = node('span', 'center-emblem');
    emblem.setAttribute('aria-hidden', 'true');
    if (window.icon) emblem.innerHTML = window.icon('compass', 28);
    else emblem.textContent = '✧';
    center.append(emblem, node('strong', 'center-title', '紫微斗數'),
      node('span', 'center-sub', `${chart.polarity || chart.gender} · ${chart.element}`),
      node('span', 'center-date', `農曆${chart.lunar} ${chart.hourBranch}時`),
      node('span', 'center-meta', `命主 ${chart.soul}　身主 ${chart.body}`));
    return center;
  }

  function describeStars(stars) {
    return stars.map(star => {
      const properties = [star.brightness, star.mutagen ? `化${star.mutagen}` : ''].filter(Boolean);
      return properties.length ? `${star.name}（${properties.join('、')}）` : star.name;
    }).join('、');
  }

  function selectPalace(name) {
    const palace = chart.palaces.find(p => p.name === name);
    if (!palace) return;
    activePalace = palace.name;
    for (const button of byId('chartGrid').querySelectorAll('button[data-palace]')) {
      button.setAttribute('aria-pressed', String(button.dataset.palace === name));
    }
    const reading = window.ZiweiReading.palace(chart, name);
    byId('selectedTitle').textContent = reading.title;
    byId('selectedText').textContent = reading.text;
    const kicker = byId('palaceKicker');
    if (kicker) kicker.textContent = `${palace.name} · ${palace.stem}${palace.branch}${palace.isBody ? ' · 身宮' : ''}`;
    const facts = byId('selectedFacts');
    if (facts) {
      const starLines = [
        `主星　${describeStars(palace.major) || '空宮'}`,
        `輔星　${describeStars(palace.minor) || '無'}`,
      ];
      if (palace.ageRange?.length === 2) starLines.push(`大限　虛歲 ${palace.ageRange.join('–')}`);
      facts.textContent = starLines.join('\n');
    }
    if (byId('selectionHint')) byId('selectionHint').textContent = `已選${palace.name}`;
  }

  function newMessage(role, content) {
    const entry = node('div', `message ${role}`);
    const label = node('span', 'msg-label', role === 'assistant' ? '星闕' : '你');
    const body = node('div', 'msg-text', content);
    entry.append(label, body);
    byId('chatLog').append(entry);
    return body;
  }

  function scrollChat() {
    const log = byId('chatLog');
    if (log.scrollHeight > log.clientHeight) log.scrollTop = log.scrollHeight;
  }

  function showFormStatus(message, error = false) {
    const el = byId('formStatus');
    el.textContent = message;
    el.classList.toggle('is-error', error);
  }

  function showChart(nextChart, isExample) {
    if (!nextChart.palaces || nextChart.palaces.length !== 12 || nextChart.palaces.some(p => !coordinates[p.branch])) {
      throw new Error('十二宮資料不完整，請確認輸入後再試。');
    }
    const summary = window.ZiweiReading.overview(nextChart);
    generation++;
    if (waitingForReply && window.ZiweiAI?.ready()) {
      window.ZiweiAI.stop();
      useModel = false;
      updateMode();
      byId('aiStatus').textContent = '已停止上一張命盤的本機 AI 問答。';
    }
    chart = nextChart;
    activePalace = '命宮';
    byId('chartGrid').replaceChildren(...chart.palaces.map(palaceButton), centerCard());
    byId('chartBadge').textContent = isExample ? '示例命盤' : '本命命盤';
    byId('chartBadge').classList.toggle('sample', isExample);
    if (byId('chartMeta')) byId('chartMeta').textContent = `${chart.date.replaceAll('-', ' / ')} · ${chart.hourBranch}時`;
    byId('readingTitle').textContent = summary.title;
    byId('readingText').textContent = summary.text;
    selectPalace(activePalace);
    conversation = [];
    waitingForReply = false;
    byId('question').value = '';
    byId('askSubmit').disabled = false;
    byId('chatLog').removeAttribute('aria-busy');
    byId('chatLog').replaceChildren();
    const principal = chart.palaces.find(p => p.name === '命宮');
    const stars = principal.major.map(star => star.name).join('、');
    const body = chart.bodyBranch === chart.lifeBranch ? '身宮同坐此宮' : `身宮在${chart.bodyBranch}`;
    newMessage('assistant', `這張${isExample ? '示例' : ''}命盤的命宮在${chart.lifeBranch}，${stars ? stars + '坐命' : '為空宮，解讀時須參照對宮'}，${body}。`);
    byId('manualSummary')?.remove();
    byId('copyStatus')?.remove();
  }

  function readForm() {
    let date = byId('birthDate').value;
    const lunar = byId('calendarType').value === 'lunar';
    if (lunar) {
      const lunarDate = [byId('lunarYear').value, byId('lunarMonth').value.padStart(2, '0'), byId('lunarDay').value.padStart(2, '0')].join('-');
      date = window.ZiweiChart.lunarToSolar(lunarDate, byId('leapMonth').checked);
    }
    const gender = byId('chartForm').querySelector('[name="gender"]:checked')?.value;
    if (!gender || !date || !byId('hour').value) throw new Error('請填寫出生日期、時辰和排盤性別。');
    return { date, hour: Number(byId('hour').value), gender };
  }

  function inputFingerprint() {
    return JSON.stringify(Array.from(byId('chartForm').elements)
      .filter(el => !el.disabled && ['INPUT', 'SELECT'].includes(el.tagName))
      .map(el => [el.id || el.name, el.type === 'checkbox' || el.type === 'radio' ? el.checked : el.value]));
  }

  function setCalendar() {
    const mode = byId('calendarType').value;
    const lunar = mode === 'lunar';
    if (mode !== calendarMode) {
      try {
        if (lunar) {
          // 用白天時辰轉換出生當天的民曆日期，避免晚子時被重複推進一天。
          const converted = window.ZiweiChart.calculate({date: byId('birthDate').value, hour: 12, gender: '女'});
          byId('lunarYear').value = String(converted.lunarYear);
          byId('lunarMonth').value = String(converted.lunarMonth);
          byId('lunarDay').value = String(converted.lunarDay);
          byId('leapMonth').checked = converted.isLeap;
        } else {
          const lunarDate = ['lunarYear', 'lunarMonth', 'lunarDay'].map(id => byId(id).value.padStart(2, '0')).join('-');
          byId('birthDate').value = window.ZiweiChart.lunarToSolar(lunarDate, byId('leapMonth').checked);
        }
      } catch { /* 保留另一種曆法最近可用的輸入。 */ }
      calendarMode = mode;
    }
    byId('solarFields').hidden = lunar;
    byId('lunarFields').hidden = !lunar;
    byId('birthDate').disabled = lunar;
    for (const id of ['lunarYear', 'lunarMonth', 'lunarDay', 'leapMonth']) byId(id).disabled = !lunar;
  }

  function startForm() {
    for (const [id, max, suffix] of [['lunarMonth', 12, '月'], ['lunarDay', 30, '日']]) {
      const select = byId(id);
      select.replaceChildren();
      for (let i = 1; i <= max; i++) select.add(new Option(`${i} ${suffix}`, String(i)));
    }
    byId('lunarYear').value = '1990';
    byId('lunarMonth').value = '5';
    byId('lunarDay').value = '1';
    byId('birthDate').value = exampleDate;
    byId('hour').value = '11';
    byId('calendarType').value = 'solar';
    byId('chartForm').querySelector('[name="gender"][value="女"]').checked = true;
    setCalendar();
    const form = byId('chartForm');
    function edited() {
      setCalendar();
      const dirty = inputFingerprint() !== lastInputs;
      showFormStatus(dirty ? '出生資料已變更，按下排盤後套用。' : '');
    }
    form.addEventListener('input', edited);
    form.addEventListener('change', edited);
    form.addEventListener('submit', event => {
      event.preventDefault();
      try {
        const input = readForm();
        showChart(window.ZiweiChart.calculate(input), false);
        lastInputs = inputFingerprint();
        showFormStatus('已依出生資料排盤。');
      } catch (error) {
        showFormStatus(error.message || '請檢查日期與時辰後再試。', true);
      }
    });
    lastInputs = inputFingerprint();
    try {
      showChart(window.ZiweiChart.calculate(readForm()), true);
    } catch (error) {
      showFormStatus(error.message || '示例命盤尚未載入，請重新排盤。', true);
    }
  }

  let useModel = false;
  let loadingModel = false;

  function updateMode() {
    const enabled = useModel && window.ZiweiAI?.ready();
    byId('chatMode').textContent = enabled ? '本機 AI' : '依盤解讀';
    const toggle = byId('aiToggle');
    toggle.textContent = loadingModel ? '取消載入' : enabled ? '切換為依盤解讀' : '啟用本機 AI';
    toggle.setAttribute('aria-pressed', String(Boolean(enabled)));
  }

  async function changeMode() {
    const ai = window.ZiweiAI;
    const status = byId('aiStatus');
    if (loadingModel) {
      ai?.stop('已取消載入本機 AI，可繼續依盤解讀。');
      return;
    }
    if (useModel && ai?.ready()) {
      useModel = false;
      if (waitingForReply) ai.stop('已切換為依盤解讀。');
      status.textContent = '已使用命盤規則解讀。';
      updateMode();
      return;
    }
    if (!ai?.supported()) {
      status.textContent = '此瀏覽器尚未提供 WebGPU。你可以在這裡繼續問盤，也可以複製摘要到 ChatGPT。';
      return;
    }
    loadingModel = true;
    updateMode();
    try {
      await ai.enable(message => { status.textContent = message; });
      useModel = true;
      status.textContent = '本機 AI 已就緒。';
    } catch (error) {
      useModel = false;
      status.textContent = error.message || '這台裝置目前無法載入本機 AI。';
    } finally {
      loadingModel = false;
      updateMode();
    }
  }

  function contextualize(question) {
    return /這[個一]?宮|該宮|所選宮位|目前的宮位/.test(question) ? `我正在看${activePalace}。${question}` : question;
  }

  async function ask(question) {
    if (!chart || waitingForReply) return;
    const field = byId('question');
    const text = question.trim();
    if (!text) {
      field.setCustomValidity('請先輸入想問的事。');
      field.reportValidity();
      field.focus();
      return;
    }
    field.setCustomValidity('');
    const id = generation;
    const previous = conversation.slice();
    const groundedQuestion = contextualize(text);
    const model = Boolean(useModel && window.ZiweiAI?.ready());
    newMessage('user', text);
    const output = newMessage('assistant', '正在讀取這張命盤…');
    const label = output.parentElement.querySelector('.msg-label');
    label.textContent = model ? '星闕 · 本機 AI' : '星闕 · 依盤解讀';
    field.value = '';
    waitingForReply = true;
    byId('askSubmit').disabled = true;
    byId('chatLog').setAttribute('aria-busy', 'true');
    scrollChat();
    let answer;
    try {
      if (model) {
        try {
          answer = await window.ZiweiAI.answer(chart, groundedQuestion, previous, partial => {
            if (generation === id) {
              output.textContent = partial;
              scrollChat();
            }
          });
        } catch (error) {
          if (generation !== id) return;
          useModel = false;
          updateMode();
          byId('aiStatus').textContent = error.message || '本機 AI 暫時無法回應。';
          label.textContent = '星闕 · 已改用依盤解讀';
        }
      }
      if (generation !== id) return;
      if (!answer) answer = window.ZiweiReading.answer(chart, groundedQuestion, previous);
      output.textContent = answer;
      conversation.push({role: 'user', content: groundedQuestion}, {role: 'assistant', content: answer});
    } catch {
      output.textContent = '這一題暫時無法產生解讀。可以補上想看的宮位或換個問法，再送出一次。';
      if (!field.value) field.value = text;
    } finally {
      if (generation === id) {
        waitingForReply = false;
        byId('chatLog').removeAttribute('aria-busy');
        byId('askSubmit').disabled = false;
        scrollChat();
      }
    }
  }

  async function copySummary() {
    if (!chart) return;
    const button = byId('copyChat');
    const draft = byId('question').value.trim();
    const question = draft ? contextualize(draft) : conversation.findLast(turn => turn.role === 'user')?.content || '';
    const prompt = window.ZiweiAI.prompt(chart, question, conversation);
    let copied = false;
    try {
      if (navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(prompt);
        copied = true;
      }
    } catch { /* In restricted webviews, allow a manual copy. */ }
    const old = byId('manualSummary');
    if (old) old.remove();
    const info = byId('copyStatus') || node('span', 'copy-status');
    info.id = 'copyStatus';
    info.setAttribute('role', 'status');
    button.parentElement.after(info);
    if (copied) {
      info.textContent = '已複製，可貼到 ChatGPT 接續問盤。';
      return;
    }
    const manual = node('textarea', 'manual-summary');
    manual.id = 'manualSummary';
    manual.setAttribute('aria-label', '可手動複製的問盤摘要');
    manual.readOnly = true;
    manual.rows = 5;
    manual.style.width = '100%';
    manual.value = prompt;
    info.after(manual);
    manual.focus();
    manual.select();
    try { copied = document.execCommand('copy'); } catch { /* Keep selected text. */ }
    if (copied) {
      manual.remove();
      button.focus();
    }
    info.textContent = copied ? '已複製，可貼到 ChatGPT 接續問盤。' : '瀏覽器限制自動複製，請複製下方已選取的文字。';
  }

  function startChat() {
    const form = byId('askForm');
    const field = byId('question');
    form.addEventListener('submit', event => {
      event.preventDefault();
      ask(field.value);
    });
    field.addEventListener('input', () => field.setCustomValidity(''));
    field.addEventListener('keydown', event => {
      if (event.key === 'Enter' && !event.shiftKey && !event.isComposing && event.keyCode !== 229) {
        event.preventDefault();
        if (field.value.trim()) form.requestSubmit();
      }
    });
    for (const button of document.querySelectorAll('.suggest[data-question]')) {
      button.addEventListener('click', () => ask(button.dataset.question));
    }
    byId('aiToggle').addEventListener('click', changeMode);
    byId('copyChat').addEventListener('click', copySummary);
    updateMode();
  }

  function startNavigation() {
    const links = [...document.querySelectorAll('.nav-link')];
    let frame = 0;
    function update() {
      frame = 0;
      let current = links[0];
      for (const link of links) {
        if (document.querySelector(link.hash)?.getBoundingClientRect().top <= 140) current = link;
      }
      if (window.scrollY + window.innerHeight >= document.documentElement.scrollHeight - 3 && window.scrollY > 0) current = links.at(-1);
      for (const link of links) {
        const active = link === current;
        link.classList.toggle('active', active);
        if (active) link.setAttribute('aria-current', 'location');
        else link.removeAttribute('aria-current');
      }
    }
    const sync = () => { if (!frame) frame = requestAnimationFrame(update); };
    update();
    window.addEventListener('scroll', sync, {passive: true});
    window.addEventListener('resize', sync);
    const dialog = byId('guide');
    const close = () => {
      dialog.close();
      byId('guideOpen').focus();
    };
    byId('guideOpen').addEventListener('click', () => dialog.showModal());
    byId('guideClose').addEventListener('click', close);
    dialog.addEventListener('click', event => {
      if (event.target !== dialog) return;
      const rect = dialog.getBoundingClientRect();
      if (event.clientX < rect.left || event.clientX > rect.right || event.clientY < rect.top || event.clientY > rect.bottom) close();
    });
  }

  function start() {
    startForm();
    startChat();
    startNavigation();
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start, {once: true});
  else start();
})();
