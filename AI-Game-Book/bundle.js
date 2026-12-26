// Build a ZIP32 file entirely in the browser, using UTF-8 paths.
async function makeBundle() {
  const encoder = new TextEncoder();
  const chunks = [], directory = [];
  const date = new Date();
  const dosDate = ((date.getFullYear()-1980)<<9) | ((date.getMonth()+1)<<5) | date.getDate();
  const dosTime = (date.getHours()<<11) | (date.getMinutes()<<5) | (date.getSeconds()>>1);
  let offset = 0, count = 0, compress = typeof CompressionStream === 'function';
  const table = new Uint32Array(256);
  for (let i=0; i<256; i++) {
    let c = i;
    for (let j=0; j<8; j++) c = (c>>>1) ^ ((c&1) ? 0xedb88320 : 0);
    table[i] = c;
  }
  async function encode(source) {
    const raw = source instanceof Blob
      ? new Uint8Array(await source.arrayBuffer()) : encoder.encode(source);
    let crc = 0xffffffff;
    for (let i=0; i<raw.length; i++) crc = table[(crc^raw[i])&255] ^ (crc>>>8);
    let data = raw;
    if (compress) {
      try {
        const stream = new Blob([raw]).stream().pipeThrough(new CompressionStream('deflate-raw'));
        const packed = new Uint8Array(await new Response(stream).arrayBuffer());
        if (packed.length < raw.length) data = packed;
      } catch {
        // Older browsers may have CompressionStream but no raw DEFLATE.
        compress = false;
      }
    }
    return {data, crc:(crc^0xffffffff)>>>0, size:raw.length, method:data===raw ? 0 : 8};
  }
  function add(path, entry) {
    const name = encoder.encode(path);
    const {data, crc, size, method} = entry;
    const local = new DataView(new ArrayBuffer(30));
    local.setUint32(0,0x04034b50,true);
    local.setUint16(4,20,true);
    local.setUint16(6,0x0800,true); // Filename uses UTF-8.
    local.setUint16(8,method,true);
    local.setUint16(10,dosTime,true);
    local.setUint16(12,dosDate,true);
    local.setUint32(14,crc,true);
    local.setUint32(18,data.length,true);
    local.setUint32(22,size,true);
    local.setUint16(26,name.length,true);
    const central = new DataView(new ArrayBuffer(46));
    central.setUint32(0,0x02014b50,true);
    central.setUint16(4,20,true);
    new Uint8Array(central.buffer).set(new Uint8Array(local.buffer,4),6);
    central.setUint32(42,offset,true);
    chunks.push(local.buffer,name,data);
    directory.push(central.buffer,name);
    offset += 30 + name.length + data.length;
    count++;
  }
  const code = engine.match(/<script>([\s\S]*?)<\/script>/);
  const license = engine.match(/<script[^>]*\bid="license"[^>]*>([\s\S]*?)<\/script>/);
  if (!code || !license) throw new Error('找不到 p5.js 或授權說明，請重新載入頁面。');
  const library = await encode(code[1]);
  const notice = await encode(license[1]);
  const textFile = value => encode('\ufeff'+value.trim().replace(/\r?\n/g,'\r\n')+'\r\n');
  add('先讀我.txt',await textFile(`AI 遊戲教室｜隨書公開範例

請先完整解壓縮，再依章號開啟資料夾。用瀏覽器開啟 Play.html 即可離線試玩。
想改程式，請開啟 Lab.html。要保留修改，請在練習室按「下載遊戲」。
若使用文字編輯器修改 index.html，請讓 p5.min.js 和它留在同一層。程式庫授權請見 p5授權.txt。

開啟「學習單.html」可列印活動單。「提示詞.txt」的內容可貼入 AI 對話，請先自行核對題目。
第 12 章請從 Play.html 開啟「備課區」，換入五題後選擇家庭版或班級版，按「匯出學生版」。
學生版含作答比對用的字詞，適合練習。請勿在題庫或提示詞中填入姓名、學號、成績等個人資料。`));
  for (const lesson of lessons) {
    const dir = String(lesson.n).padStart(2,'0')+'_'+lesson.title.replace(/[\\/:*?"<>|]/g,'_')+'/';
    add(dir+'Play.html',await encode(await gameFile(lesson)));
    add(dir+'Lab.html',await encode(await labFile(lesson)));
    add(dir+'index.html',await encode(lesson.raw));
    add(dir+'p5.min.js',library);
    add(dir+'p5授權.txt',notice);
    add(dir+'學習單.html',await encode(await worksheet(lesson)));
    add(dir+'提示詞.txt',await textFile(lesson.prompt));
    // Allow the progress message to paint even in uncompressed mode.
    await new Promise(resolve=>setTimeout(resolve,0));
  }
  const end = new DataView(new ArrayBuffer(22));
  end.setUint32(0,0x06054b50,true);
  end.setUint16(8,count,true);
  end.setUint16(10,count,true);
  end.setUint32(12,directory.reduce((total,part)=>total+part.byteLength,0),true);
  end.setUint32(16,offset,true);
  return new Blob([...chunks,...directory,end.buffer],{type:'application/zip'});
}
