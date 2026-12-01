(() => {
  "use strict";

  // The engine and model are fetched only after the visitor enables local AI.
  const engineUrl = "https://esm.run/@mlc-ai/web-llm@0.2.80";
  const model = "Qwen2.5-1.5B-Instruct-q4f32_1-MLC";
  let worker = null;
  let initialized = false;
  let pending = null;
  let sequence = 0;
  let loading = null;

  const instructions = [
    "你是一位熟悉三合派紫微斗數的解盤老師，用臺灣繁體中文回答。語氣沉穩、直接、親切，稱對方「您」。",
    "先答使用者的實際問題，再用盤內一至兩個宮位和星曜說明理由，最後給一項具體做法；可以自然分段，約一百五十至二百五十字。",
    "下面的十二宮和星曜是唯一盤面依據。只說盤上有的星曜、四化與宮位；空宮可參考對宮，但說清楚是借星。只有本命盤，不推算未提供的流年、流月、確切年月或事件。",
    "用傳統象徵提出觀察，不斷言健康、生死、收益、婚育或他人的想法。不以命理代替醫療、投資或法律意見。資料不足就直說，追問時接續使用者原來的情境。"
  ].join("\n");

  function supported() {
    return Boolean(globalThis.isSecureContext && globalThis.navigator?.gpu &&
      typeof Worker === "function" && typeof Blob === "function");
  }

  function formatStar(star) {
    if (typeof star === "string") return star;
    const details = [star.brightness, star.mutagen].filter(Boolean).join("、");
    return details ? star.name + "（" + details + "）" : star.name;
  }

  function chartSummary(chart) {
    const fields = [
      chart.element,
      chart.lifeBranch && "命宮在" + chart.lifeBranch,
      chart.bodyBranch && "身宮在" + chart.bodyBranch
    ].filter(Boolean);
    const lines = (chart.palaces || []).map(p => {
      const major = (p.major || []).map(formatStar).join("、") || "無主星";
      const minor = (p.minor || []).map(formatStar).join("、");
      const ages = Array.isArray(p.ageRange) && p.ageRange.length === 2
        ? "；大限虛歲" + p.ageRange.join("至") : "";
      return p.name + "（" + (p.stem || "") + p.branch + (p.isBody ? "，身宮" : "") +
        "）主星：" + major + (minor ? "；輔星：" + minor : "") + ages;
    });
    return ["本命盤", fields.join("，"), ...lines].filter(Boolean).join("\n");
  }

  function recentHistory(history, question, limit) {
    const turns = (Array.isArray(history) ? history : []).filter(
      line => (line.role === "user" || line.role === "assistant") && typeof line.content === "string"
    );
    if (turns.at(-1)?.role === "user" && turns.at(-1).content.trim() === question.trim()) turns.pop();
    return turns.slice(-limit).map(line =>
      (line.role === "user" ? "問：" : "答：") + line.content.slice(0, 240)
    ).join("\n");
  }

  function prompt(chart, question = "", history = []) {
    const previous = recentHistory(history, question, 6);
    return [instructions, chartSummary(chart), previous && "先前對話\n" + previous,
      "這次的問題\n" + (question.trim() || "請解讀我的本命盤，從哪個宮位看起較合適？")].filter(Boolean).join("\n\n");
  }

  // Keeping inference in a dedicated worker also lets a stalled model download be cancelled.
  function workerMain() {
    let engine;
    self.onmessage = async event => {
      const {id, operation, url, name, messages} = event.data;
      const send = (type, value) => self.postMessage({id, type, value});
      try {
        if (operation === "load") {
          const lib = await import(url);
          engine = await lib.CreateMLCEngine(name, {
            initProgressCallback(info) {
              send("progress", {fraction: info.progress, description: info.text});
            }
          });
          send("complete", true);
        } else if (operation === "answer") {
          const stream = await engine.chat.completions.create({
            messages, stream: true, temperature: 0.35, max_tokens: 480
          });
          let answer = "";
          for await (const item of stream) {
            const chunk = item.choices?.[0]?.delta?.content;
            if (!chunk) continue;
            answer += chunk;
            send("partial", answer);
          }
          if (!answer.trim()) throw new Error("Empty model response");
          send("complete", answer.trim());
        }
      } catch (error) {
        send("failure", String(error?.message || error));
      }
    };
  }

  function finish(error, value) {
    if (!pending) return;
    const active = pending;
    pending = null;
    clearTimeout(active.timer);
    if (error) active.reject(error);
    else active.resolve(value);
  }

  function stop(message = "已停止本機 AI。") {
    initialized = false;
    if (worker) worker.terminate();
    worker = null;
    finish(new Error(message));
  }

  function activity() {
    if (!pending) return;
    clearTimeout(pending.timer);
    pending.timer = setTimeout(() => stop(pending?.timeoutMessage), pending.timeout);
  }

  function start(command, onUpdate) {
    if (pending) return Promise.reject(new Error("上一個問題仍在處理，請稍候。"));
    const id = ++sequence;
    return new Promise((resolve, reject) => {
      const isLoad = command.operation === "load";
      pending = {
        id, resolve, reject, onUpdate,
        timeout: isLoad ? 180000 : 90000,
        timeoutMessage: isLoad ? "下載暫時沒有進度，請確認網路後重新啟用。" : "本機 AI 回應逾時，請重新啟用。"
      };
      activity();
      try { worker.postMessage({...command, id}); }
      catch { stop("瀏覽器無法啟動本機 AI。"); }
    });
  }

  function makeWorker() {
    const scriptURL = URL.createObjectURL(new Blob(["(", workerMain.toString(), ")()"], {type: "application/javascript"}));
    try {
      worker = new Worker(scriptURL, {type: "module", name: "ziwei-local-ai"});
    } finally {
      URL.revokeObjectURL(scriptURL);
    }
    worker.onerror = () => stop("無法載入本機模型，請檢查網路、瀏覽器及可用記憶體。");
    worker.onmessage = event => {
      const {id, type, value} = event.data;
      if (!pending || id !== pending.id) return;
      activity();
      if (type === "complete") finish(null, value);
      else if (type === "failure") {
        const hardware = /gpu|memory|buffer|adapter|storage|quota|limits|shader/i.test(value);
        stop(hardware ? "裝置的圖形運算或可用空間不足以執行模型。" : "本機模型無法完成載入或回應，請確認網路後重新啟用。");
      } else pending.onUpdate(type, value);
    };
  }

  async function loadModel(onStatus) {
    if (!supported()) throw new Error("此瀏覽器未提供 WebGPU；可直接使用命盤規則解讀。");
    onStatus("正在檢查圖形運算裝置…");
    let adapter;
    try { adapter = await navigator.gpu.requestAdapter(); } catch {}
    if (!adapter) throw new Error("找不到可執行 AI 的圖形運算裝置，可繼續使用命盤規則解讀。");
    try {
      makeWorker();
      onStatus("正在連線下載本機模型…");
      await start({operation: "load", url: engineUrl, name: model}, (kind, info) => {
        if (kind !== "progress") return;
        const percent = Math.max(0, Math.min(100, Math.round(100 * (Number(info.fraction) || 0))));
        let label = "正在載入本機模型";
        if (/fetch|download|cache/i.test(info.description || "")) label = "正在讀取模型檔案";
        if (/gpu|shader|pipeline/i.test(info.description || "")) label = "正在準備圖形運算";
        onStatus(label + (percent ? " " + percent + "%" : "…"));
      });
      initialized = true;
      onStatus("本機 AI 已就緒");
    } catch (error) {
      stop();
      throw error;
    }
  }

  function enable(onStatus = () => {}) {
    if (initialized) return Promise.resolve();
    if (!loading) loading = loadModel(onStatus).finally(() => { loading = null; });
    return loading;
  }

  async function answer(chart, question, history = [], onPartial = () => {}) {
    if (!initialized) throw new Error("請先啟用本機 AI。");
    const previous = recentHistory(history, question, 4);
    const grounding = globalThis.ZiweiReading?.answer(chart, question, history);
    const messages = [
      {role: "system", content: instructions},
      {role: "user", content: [
        chartSummary(chart),
        grounding && "規則解讀供核對，請依這次問題取捨：\n" + grounding.slice(0, 440),
        previous && "最近對話：\n" + previous,
        "這次的問題：\n" + question.trim().slice(0, 600)
      ].filter(Boolean).join("\n\n")}
    ];
    return start({operation: "answer", messages}, (kind, value) => {
      if (kind === "partial") onPartial(value);
    });
  }

  globalThis.ZiweiAI = Object.freeze({supported, enable, ready: () => initialized, answer, prompt, stop});
})();
