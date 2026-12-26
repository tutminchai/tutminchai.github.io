// 站內影音預覽使用 previewVideo，YouTube 放映版本使用 embedId。
const films = [
  {
    hasFloor: true,
    id: 'tidewing', title: '潮光之翼', english: 'Tidewing', category: '水域', duration: '01:00', format: '三面牆有聲投影版・5760 × 1080',
    cover: 'assets/tidewing-screen.webp', embedId: 'cqhTLpXOMp4', youtube: 'https://youtu.be/cqhTLpXOMp4',
    short: '玫瑰色的魟魚潛入腳邊的水光，藍色的魟魚從海床緩緩升起。',
    concept: '當魟魚游到牆腳，牠的去向要低頭才看得見。胸鰭和長尾接連越過轉角，觀眾跟著轉身、俯視，再抬頭。這一趟短短的下潛，讓牆面與地板連成一片海。',
    description: '細小的魚群游過兩側珊瑚。第 22 秒，琴音逐級落下，玫瑰色魟魚從正面牆滑進地板。水光轉為靛紫，第 49 秒，弦樂隨著藍色魟魚回到牆上。原創配樂〈水下微光〉以琴音、弦樂和氣泡聲交織而成。',
    screeningNotes: [
      { title: '線上觀看', detail: '封面是牆面與地板的空間模擬。影片依序並排呈現左牆、正面牆及右牆，魟魚游入地板時會離開畫面。建議橫向全螢幕觀看。' },
      { title: 'D105 放映', detail: '每面牆 1920 × 1080，地板 1920 × 1920。兩路以每秒 30 格同步循環，立體聲由牆面端播放。' }
    ]
  },
  {
    hasFloor: true,
    id: 'bluegrove', title: '藍森蝶夢', english: 'Butterfly Dreams in the Blue Grove', category: '山林', duration: '01:00', format: '三面牆有聲投影版・5760 × 1080',
    cover: 'assets/bluegrove-screen.webp', embedId: 'SMjuk0P_5Oo', youtube: 'https://youtu.be/SMjuk0P_5Oo',
    short: '一顆氣泡從睡蓮間升起。泡影散開，藍閃蝶穿過林間的光束，飛向兩側。',
    concept: '在林間遇見蝴蝶，腳步會停下來，目光卻跟著牠走。站在展間中央，先低頭看腳邊的池水，再隨著蝶群抬起頭，轉身望向樹林深處。',
    description: '鳥鳴伴著流水聲，青色的光斜照進鈷藍色的樹林。睡蓮在水面上綻放，第一隻藍閃蝶從正面飛向右牆。牠繞回池畔，翅尖掠過水面，最後又飛到眼前。',
    screeningNotes: [
      { title: '線上觀看', detail: '封面取自正面牆。影片由左至右並排呈現左牆、正面牆與右牆，建議橫向全螢幕觀看。' },
      { title: 'D105 放映', detail: '左右牆與正面牆垂直，每面 1920 × 1080，地板為 1920 × 1920。牆面與地板以每秒 30 格從 00:00 同步循環，聲音由牆面端播放。' }
    ]
  },
  {
    hasFloor: true,
    id: 'helios', title: '日輪之海・流光穿行', english: 'Sea of the Sun · Passage of Light', category: '水域', duration: '01:00', format: '三面牆有聲投影版・5760 × 1080',
    cover: 'assets/helios-screen.webp', embedId: 'hKV8YVDExmA', youtube: 'https://youtu.be/hKV8YVDExmA',
    short: '金橙色的魚游過日輪，一道道光環從海面升起，沿著兩側牆面掠過。',
    concept: '先追著魚的身影，從左向右望過整片海。等目光停在遠方的日輪上，一圈圈光環迎面而來。站在原地的人，也像在朝著夕陽前進。',
    description: '金橙色與銀藍色的魚先後游過日輪，聲音跟著牠們從左牆移向右牆。八道光環依序展開，每當光柱越過牆角，地面的光帶便從正面牆下緣滑向腳邊。',
    screeningNotes: [
      { title: '線上觀看', detail: '封面呈現 D105 的牆面與地板。影片將左牆、正面牆和右牆由左至右並排，建議橫向全螢幕觀看。' },
      { title: 'D105 放映', detail: '三面牆各為 1920 × 1080，地板為 1920 × 1920。兩路影片以每秒 30 格從 00:00 同步循環，立體聲由三面牆端播放。' }
    ]
  },
  {
    hasFloor: true,
    id: 'atlas', soundOrder: 6, title: '星圖修復室', english: 'The Star Atlas Workshop', category: '天空與宇宙', duration: '01:00', format: '三面牆與地板・有聲展間預覽',
    roomCover: true, cover: 'assets/atlas-screen.webp', embedId: '1Y0Juytot-o', youtube: 'https://youtu.be/1Y0Juytot-o',
    short: '三片星圖從兩側和腳前升起，接成一頭越過牆角的星鯨。',
    concept: '把星圖想成一件可以動手修復的器物。觀眾的視線追著碎片移動，直到刻在平面上的鯨魚游出圖框。',
    description: '三片碎片在第 18、30、43 秒附近陸續歸位，伴隨短促的碰合聲。第 46 秒後，星鯨穿出正面星圖並游向右牆。配樂由 Suno《星渡風之庭》重新編排。'
  },
  {
    hasFloor: true,
    id: 'dive', soundOrder: 5, title: '勵進號：跟著探測器下潛', english: 'A Dive from the Legend', category: '水域', duration: '01:00', format: '三面牆與地板・有聲展間預覽',
    roomCover: true, cover: 'assets/dive-screen.webp', embedId: 'hMg_fFWrE2E', youtube: 'https://youtu.be/hMg_fFWrE2E',
    short: '跟著黃色探測器離開研究船，一路由水面下降到海床。',
    concept: '用海面的光和探照燈交代深度。當船身逐漸遠去，觀眾改從魚群、懸浮微粒與海床的距離讀出下潛的尺度。',
    description: '紀錄片版從甲板上的機械聲開始，越過水面後才慢慢帶入音樂。探測器往前照亮海床時，地板投影接續探照燈照到的範圍。'
  },
  {
    hasFloor: true,
    id: 'paper', soundOrder: 4, title: '一張紙長出府城', english: 'A Paper City Unfolds', category: '城市', duration: '01:00', format: 'D105 牆地同步模擬・有聲',
    roomCover: true, cover: 'assets/paper-screen.webp', previousScreening: 'https://suno.com/visual/ast_01a231cb-50b5-70b9-b35d-6fbd7b00fe5a',
    short: '腳下的平面地圖沿摺線立起，橋、街屋與城門展開成一座紙城。',
    concept: '一張城市地圖可以攤平閱讀，也可以像立體書一樣打開。地板留住紙面的路線，三面牆接住向上立起的街景。',
    description: '紙張沿著摺痕翻起，兩側的建築立面和前方的城門逐步成形。另收錄配上 Suno《紙城機關》的版本。站內影片同步呈現 D105 的三面牆與地面，聲音取自三面牆放映檔。'
  },
  {
    hasFloor: true,
    id: 'market', soundOrder: 3, title: '台南夜市開攤了', english: 'The Night Market Opens', category: '城市', duration: '01:00', format: 'D105 牆地同步模擬・有聲',
    roomCover: true, cover: 'assets/market-screen.webp', previousScreening: 'https://suno.com/visual/ast_01a231b6-b953-7772-a75a-c79a414faec1',
    short: '從走道中央看著兩排攤位亮起燈，夜市開始迎客。',
    concept: '把夜市開攤的節奏放進一條可以環視的走道。正面保留遠處的攤位，左右牆讓觀眾看見近處的燈、招牌和人影。',
    description: '從展間後方看整條夜市走道亮起來。兩側攤位和正前方的燈串接成同一條街。另一個有聲版本搭配 Suno《開攤鈴》。站內影片同步呈現 D105 的三面牆與地面，聲音取自三面牆放映檔。'
  },
  {
    hasFloor: true,
    id: 'tide', soundOrder: 2, title: '潮水來了', english: 'The Tide Comes In', category: '水域', duration: '01:00', format: 'D105 牆地同步模擬・有聲',
    roomCover: true, cover: 'assets/tide-screen.webp', previousScreening: 'https://suno.com/visual/ast_01a231a7-6279-709f-9782-2779dd65c456',
    short: '四草濕地的水位漸高，林木的倒影延伸到腳邊，白鷺鷥飛過水道。',
    concept: '讓觀眾站在水道中央，從泥地、倒影和鳥的移動感受潮水進來的速度。',
    description: '水面從正面牆延伸到地板，兩側留給紅樹林和岸邊的生物。白鷺鷥最後越過牆角。另一個有聲版本搭配 Suno《四草潮線》。站內影片同步呈現 D105 的三面牆與地面，聲音取自三面牆放映檔。'
  },
  {
    hasFloor: true,
    id: 'sidewalk', soundOrder: 1, embedId: 'cr0dyxeUfeg', fallbackVideo: 'assets/sidewalk.mp4', youtube: 'https://youtu.be/cr0dyxeUfeg', title: '樹蔭下的早安', english: 'Good Morning in the Shade', category: '城市', duration: '00:36', format: '三面牆與地板空間模擬',
    roomCover: true, cover: 'assets/sidewalk-screen.webp',
    short: '沿著台南立人國小旁的人行道散步，兩位學童和三位居民迎面走來，揮手或點頭後從身旁經過。',
    concept: '在人行道上遇見熟人，一個揮手往往只有幾秒。作品把這段短暫的相遇放進三面牆：人先出現在前方，靠近時看向觀者，最後從眼角走過。腳下移動的磚紋、樹影和腳步聲，讓問候落在一段持續前進的路上。',
    description: '有聲版配上步伐與晨間散步的配樂。從展間後方觀看三面牆與地板同步投影。約第 6 秒和第 8～9 秒，兩位學童先後經過左、右牆角。現場放映請將三面牆版和地板版從 00:00 同步啟動，地板畫面上緣朝向正面牆，腳步、鳥鳴與街道聲由三面牆版輸出。',
    projectionLinks: [
      { label: '原版展間模擬（YouTube）', url: 'https://youtu.be/Im3BSNKud2E' },
      { label: '三面牆投影版（5760 × 1080，含聲音）', url: 'https://youtu.be/ztnEYY0_dWc' },
      { label: '同步地板版（1080 × 1080，無聲）', url: 'https://youtube.com/shorts/YIu5rMAISmg' }
    ],
    screeningNotes: [
      { title: 'D105 校園放映', detail: '放映包使用 720 × 720、每秒 24 格的地面檔，長 36 秒。請將地面播放器靜音，再與三面牆同步播放。' }
    ]
  },
  {
    hasFloor: true,
    id: 'carriage', title: '高鐵車廂穿梭', english: 'Through the Train Carriages', category: '城市', duration: '01:04', format: '三面牆空間模擬・另有同步地面',
    cover: 'assets/carriage-screen.webp',
    short: '沿著高鐵走道穿過一道道車門，途中遇見揮手的乘客與推車經過的服務人員。',
    concept: '搭高鐵時，風景往往在窗外。這次把目光留在車內，讓座椅從身旁退去。遠處有人起身招手，前方的車門逐漸靠近、打開，帶著觀眾走進下一節車廂。',
    description: '站內可預覽三面牆的展間視角。現場放映時，三面牆版與地板版從 00:00 同步播放，地板畫面上緣朝向正面牆，聲音由三面牆版播放。',
    projectionLinks: [
      { label: '三面牆投影版（5760 × 1080，含聲音）', url: 'https://youtu.be/yb37FyB6H8c' },
      { label: '同步地板版（1080 × 1080，無聲）', url: 'https://youtube.com/shorts/dOFRXBym-TE' }
    ]
  },
  {
    hasFloor: true,
    id: 'platform', title: '越過月臺', english: 'Beyond the Platform', category: '城市', duration: '01:08', format: '三面牆與地板空間模擬',
    cover: 'assets/platform-cover.jpg?v=covers1',
    short: '從高鐵月臺起飛，越過欄杆，沿林蔭大道向遠方飛行。',
    concept: '候車時，欄杆把腳下的月臺和遠方的城市分開。作品讓視線跨過這道邊界。近處的樹冠和屋頂迅速移向腳邊，遠處的天際線幾乎留在原地，飛行的高度從這個落差中顯現。',
    description: '鏡頭從月臺平視起飛，沿街廓上升，最後八秒逐漸減速。站內影片以展間中央的視點呈現三面牆與地板。現場放映時，兩支投影版從 00:00 同步啟動，Suno 配樂由三面牆版播放。',
    youtube: 'https://youtu.be/vOduOw-6l0I',
    projectionLinks: [
      { label: '三面牆投影版（5760 × 1080）', url: 'https://youtu.be/1ZvA17d3A80' },
      { label: '地板投影版（1080 × 1080，無聲）', url: 'https://youtube.com/shorts/0ivTQCWw_GY' }
    ]
  },
  {
    hasFloor: true,
    id: 'torii', title: '星渡風之庭・穿越鳥居', english: 'Beyond the Torii', category: '山林', duration: '01:05', format: '三面牆與地板空間模擬',
    short: '在銀河與雲海交會的山巔，穿過一座鳥居。',
    concept: '鳥居標記了山徑上的一道門檻。把它放在雲海與星空之間，觀者先從遠處辨認它的輪廓，再循著石徑靠近，經過同一片風景的遠景與近景。',
    description: '鏡頭自後方展開，逐步帶出山脊、燈籠與鳥居。銀河橫過上方，腳下的石紋則隨行進方向移動。這個版本保留展場視角，可以看見牆面與地板如何接續。',
    screeningNotes: [
      { title: 'D105 校園試播', detail: '三面牆合為 5760 × 1080 的橫幅，地面另用 1080 × 1080 的方形影片。兩檔從 00:00 同步播放。' },
      { title: '嘉義四路試播', detail: '左、中、右牆各用一支 1920 × 1080 影片，聲音由中牆輸出。1920 × 1920 地面與三面牆從 00:00 同步播放。' },
      { title: '嘉義地面雙投影', detail: '地面也可用上下兩支 1920 × 1080 影片播放，兩幅垂直重疊 240 像素，合成 1920 × 1920 的畫面。' }
    ],
    projectionLinks: [
      { label: '三面牆投影版', url: 'https://www.youtube.com/watch?v=3-SZZm5iEGA' }
    ]
  },
  {
    hasFloor: true,
    id: 'cedar', title: '杉影拾階', english: 'Steps Through the Cedars', category: '山林', duration: '00:24', format: '三面牆與地板空間模擬',
    cover: 'assets/cedar-cover.jpg?v=covers1',
    short: '順著石階向上，從一重鳥居走向下一重。',
    concept: '登階時，目光會在腳下的石紋和前方的路之間來回。作品以一段看得見盡頭、卻還要再走幾步的階梯，呈現山林步道特有的節奏。',
    description: '杉木夾著一列朱紅鳥居，石燈沿階梯排列。正面保留石階的消失點，兩側讓林木從身旁移過，地面投影則接起最近的一級石階。',
    projectionLinks: [
      { label: '三面牆與地面預覽', url: 'https://www.youtube.com/watch?v=yl9YaF4omo4' },
      { label: '三面牆投影版', url: 'https://www.youtube.com/watch?v=TzyIGcy1YGM' },
      { label: '同步地面版', url: 'https://www.youtube.com/watch?v=7j-vXFAgRCk' }
    ]
  },
  {
    hasFloor: true,
    id: 'flight', title: '雲上飛行', english: 'Above the Clouds', category: '天空與宇宙', duration: '00:24', format: '三面牆與地板空間模擬',
    short: '從山稜上方掠過，望向金色的天際線。',
    concept: '飛行的高度需要地景襯托。畫面刻意留出雲層的空隙，讓觀者既看得見遠方的光，也能從掠過腳下的山稜感覺自己正在前進。',
    description: '本頁播放少雲版。暖色天空沿三面牆展開，稜線、谷地與零星雲團延伸到地板；近處山勢的位移和遠方平緩的天際線共同交代飛行方向。',
    projectionLinks: [
      { label: '少雲版三面牆投影', url: 'https://www.youtube.com/watch?v=zBIh7Mse1qg' }
    ]
  },
  {
    id: 'cosmos', title: '宇宙穿越', english: 'Cosmic Flythrough', category: '天空與宇宙', duration: '00:10', format: '三面牆全景影像',
    short: '星點與懸浮畫框從眼前掠過，向星海深處推進。',
    concept: '以星空中的漂浮畫框作為展覽入口。觀者沿著畫框之間的空隙前進，從大小與遠近的變化感受縱深，也把觀看影像變成穿行展廊的過程。',
    description: '十秒的推進鏡頭搭配電子氛圍配樂。畫面為三面各 1920 × 1080 的牆重新安排構圖；網頁播放保留全寬比例的橫幅版本，可同時看見左、中、右三個方向。'
  },
  {
    hasFloor: true,
    id: 'sunset', title: '追著夕陽的路', english: 'Chasing the Sunset', category: '公路', duration: '00:24', format: '展間內平視・三面牆與地板',
    cover: 'assets/sunset-cover.jpg?v=covers1',
    short: '迎著低垂的夕陽，看路旁樹影向兩側退去。',
    concept: '夕陽像一個一直留在遠方的目的地。讓道路朝著它延伸，再以行道樹、路燈和地面標線的位移，寫出黃昏路上持續前行的感覺。',
    description: '站在展間內平視前方，夕陽落在道路盡頭。行道樹從左右兩面牆掠過，雙黃線從正面牆接到腳前的地板。影片以固定視點模擬三面牆與地板同步投影的效果，配樂以 Suno 製作。',
    assetVersion: 'interior1', youtube: 'https://www.youtube.com/watch?v=XEMVze7gQVs',
    projectionLinks: [
      { label: '三面牆與地面預覽', url: 'https://www.youtube.com/watch?v=kfZG0gY_pNI' },
      { label: '三面牆投影版', url: 'https://www.youtube.com/watch?v=eUTOTEuNFik' },
      { label: '同步地面版', url: 'https://www.youtube.com/watch?v=ysKLBE9lGGc' },
      { label: '前視版展間預覽', url: 'https://www.youtube.com/watch?v=Rf7HjhK_4Xw' },
      { label: '展間入口全景', url: 'https://www.youtube.com/watch?v=7XzFa6WhoGI' }
    ]
  },
  {
    id: 'highway', title: '晴日國道', english: 'Highway in Daylight', category: '公路', duration: '00:24', format: '三面牆空間模擬',
    short: '沿著白色車道線，在晴空下保持前行的視線。',
    concept: '熟悉的國道也有觀看的節奏。以車道線和前車作為穩定的參照，再讓路旁的樹木與護欄掠過，顯出直線行進時視野中央與兩側的差別。',
    description: '藍天下的多車道路向地平線收束，前方車輛維持行車視角。影片從作品的設計觀看點模擬三面牆投影，可沿著護欄觀察正面與側牆的轉折。',
    youtube: 'https://www.youtube.com/watch?v=hSdu_WfU5rA'
  },
  {
    id: 'moon', title: '月映山寺', english: 'Moon Over the Temple', category: '靜觀', duration: '02:30', format: '三面牆全景影像',
    cover: 'assets/moon-cover.jpg?v=covers1',
    short: '山寺一盞暖燈，陪伴月色中的《心經》經文。',
    concept: '以夜色為閱讀留下安靜的背景。山寺的燈火和遠處的月亮分居畫面兩側，視線可停在中央的經文，也可在字句之間移向山水。',
    description: '青藍山色沿著橫幅鋪開，寺院、月輪與觀音意象分布在兩翼。《般若波羅蜜多心經》的文字依序顯現，透過寬幅構圖安排文字與景物的位置。',
    projectionLinks: [
      { label: '三面牆水墨版', url: 'https://www.youtube.com/watch?v=Bd0JtDTSIEg' }
    ]
  },
  {
    id: 'lotus', title: '雲起蓮開', english: 'Clouds Rise, Lotus Blooms', category: '靜觀', duration: '02:29', format: '三面牆全景影像',
    cover: 'assets/lotus-cover.jpg?v=covers1',
    short: '在金綠色的山水長卷裡，逐句閱讀《心經》。',
    concept: '將讀經的時間留給每一句文字。以橫向展開的山水和蓮座構成觀看空間，讓經文在中央浮現，讀者可隨字句停留，也可轉向兩側觀看細節。',
    description: '金綠色山水環繞中央的經文，兩側安置菩薩、蓮座與流雲。文字與背景動態分層呈現，在三面牆的尺度上形成一幅隨時間展開的長卷。',
    projectionLinks: [
      { label: '三面牆動畫版', url: 'https://www.youtube.com/watch?v=RUMwk6V_oqk' },
      { label: '佛樂版', url: 'https://www.youtube.com/watch?v=iBD068twQRc' },
      { label: '梵鐘版', url: 'https://www.youtube.com/watch?v=2LE1anKY0tg' },
      { label: '梵鐘、木魚節奏與頌缽版', url: 'https://www.youtube.com/watch?v=nfgbNCUpuyg' }
    ]
  }
];
