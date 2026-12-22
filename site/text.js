// 畫面上給使用者看的文字都集中在這個檔案（文案檔）。
window.TEXT = {
  siteName: "設計資源使用指南",
  siteTagline: "給開發者的 1,200+ 個免費設計資源，用中文教你挑、教你用。",
  skip: "跳到主要內容",
  nav: { home: "首頁", learn: "新手必讀", paths: "學習路線", saved: "我的收藏" },
  searchLabel: "搜尋全部資源",
  searchPlaceholder: "搜尋：例如 icon、字型、gradient、壓縮…",
  searchButton: "搜尋",
  howTitle: "怎麼用這個網站",
  how: [
    { title: "1. 先想你要做什麼", body: "例如「做一個作品集」，到下面的學習路線照順序逛，或直接挑主題。" },
    { title: "2. 先看精選推薦", body: "每個分類都有 3～4 個我們挑過的資源，附上中文說明和使用步驟，新手從這裡開始。" },
    { title: "3. 收藏、動手做", body: "按 ☆ 收藏喜歡的資源，到「我的收藏」隨時回來找；打開網站就照步驟試做一次。" }
  ],
  pathsTitle: "學習路線",
  pathsIntro: "不知道從哪開始？挑一個目標，照順序逛分類。",
  themesTitle: "依主題逛",
  categoryCount: (n) => `${n} 個資源`,
  stepsLabel: (n) => `${n} 個步驟`,
  totalLine: (c, r) => `共 ${c} 個分類、${r} 個資源`,
  what: "這是什麼",
  when: "什麼時候用",
  steps: "怎麼用（三步驟）",
  caution: "小提醒",
  picksTitle: "精選推薦：新手先看這幾個",
  whyLabel: "推薦理由",
  allTitle: "全部資源",
  allNote: "說明是原作者寫的英文；標籤是依說明自動判斷的，實際授權請以該網站為準。",
  filterLabel: "在這個分類裡篩選",
  filterPlaceholder: "輸入關鍵字（英文）",
  tagFilterLabel: "只看有這個標籤的",
  allTags: "全部",
  shownCount: (shown, total) => `顯示 ${shown} / ${total} 個`,
  emptyFilter: "找不到符合的資源。換個關鍵字，或按「全部」取消標籤篩選。",
  open: "開啟網站",
  openNewTab: "（開新分頁）",
  save: "收藏",
  unsave: "取消收藏",
  savedTitle: "我的收藏",
  savedIntro: "收藏只存在這台電腦的瀏覽器裡，不會上傳。",
  savedEmpty: "還沒有收藏。逛分類時按資源旁邊的 ☆ 就能收藏。",
  savedClear: "清除全部收藏",
  savedClearConfirm: "確定要清除全部收藏嗎？",
  savedCleared: "已清除全部收藏。",
  savedAdded: (n) => `已收藏「${n}」`,
  savedRemoved: (n) => `已取消收藏「${n}」`,
  searchTitle: (q) => `「${q}」的搜尋結果`,
  searchCount: (n) => `找到 ${n} 個資源`,
  searchEmpty: "沒有找到。試試英文關鍵字（例如 icon、font、color），或回首頁依主題逛。",
  searchHint: "請輸入關鍵字。",
  inCategory: "分類",
  pathStep: (i) => `第 ${i} 站`,
  pathStart: "從這個開始",
  goCategory: "看這個分類",
  backHome: "回首頁",
  notFound: "找不到這個頁面。",
  loadError: "資料載入失敗。請重新整理頁面；如果還是不行，代表網站資料沒有建置成功。",
  footer: "資料來源：bradtraversy/design-resources-for-developers（MIT 授權）。中文教學為個人學習整理。",
  learnTitle: "新手必讀：用資源之前先懂這些",
  lessons: [
    {
      title: "免費不等於隨便用：授權怎麼看",
      body: [
        "每個資源網站都有「授權（License）」頁面，下載前花 30 秒看一下。",
        "常見的幾種：",
      ],
      list: [
        "可商用（Commercial use）：可以用在賺錢的專案，例如接案、公司網站。",
        "免標註（No attribution）：不用寫出作者名字。反過來「需標註（Attribution required / CC BY）」就要在網站上寫出處。",
        "個人使用（Personal use only）：只能用在自己的練習或作品，不能商用。",
        "開源（Open source，例如 MIT）：程式碼可以自由使用，通常要保留授權聲明。"
      ],
      tip: "本網站的「免費」「可商用」標籤是依英文說明自動判斷的，只是參考，以原網站寫的為準。"
    },
    {
      title: "第一次在網頁用字型",
      body: ["以 Google Fonts 為例：選好字型後，網站會給你一段程式碼，照下面兩步貼上。"],
      code: "<!-- 1. 貼在 <head> 裡 -->\n<link rel=\"preconnect\" href=\"https://fonts.googleapis.com\">\n<link href=\"https://fonts.googleapis.com/css2?family=Noto+Sans+TC:wght@400;700&display=swap\" rel=\"stylesheet\">\n\n/* 2. 寫在 CSS 裡 */\nbody { font-family: 'Noto Sans TC', sans-serif; }",
      tip: "一個網站最多用兩套字型：一套標題、一套內文。"
    },
    {
      title: "用 CDN 加入 CSS 框架或圖示",
      body: ["CDN 就是「別人幫你放在網路上的檔案」。不用安裝，貼一行連結就能用。以 Bootstrap 為例："],
      code: "<link href=\"https://cdn.jsdelivr.net/npm/bootstrap@5.3.3/dist/css/bootstrap.min.css\" rel=\"stylesheet\">\n\n<button class=\"btn btn-primary\">我是 Bootstrap 按鈕</button>",
      tip: "版本號要寫清楚（例如 5.3.3），不要用 latest，免得哪天更新後畫面跑掉。"
    },
    {
      title: "SVG、PNG、JPG、WebP 差在哪",
      list: [
        "SVG：向量圖，放大不會糊、檔案小，適合圖示、Logo、插圖。",
        "PNG：可以透明背景，適合截圖、需要去背的圖。",
        "JPG：適合照片，檔案小但不能透明。",
        "WebP：新格式，比 JPG／PNG 更小，現在的瀏覽器都支援，網站照片優先用它。"
      ],
      tip: "照片放上網站前，先到「圖片壓縮」分類找工具壓縮，網頁會快很多。"
    },
    {
      title: "配色三原則",
      list: [
        "60-30-10：60% 背景色、30% 輔助色、10% 強調色（按鈕、連結）。",
        "顏色少一點：一個主色＋一個強調色＋灰階就夠了。",
        "一定檢查對比：文字和背景的對比至少 4.5:1，可以用「色彩與配色」分類裡的檢查工具。"
      ]
    },
    {
      title: "不會寫程式也能用的資源",
      body: ["以下這些都是「打開網頁就能用」，不用寫程式："],
      list: [
        "Canva、Figma：做海報、社群圖、網站草稿。",
        "Coolors：產生配色。",
        "RemoveBG：一鍵去背。",
        "TinyPNG、Squoosh：壓縮圖片。",
        "Excalidraw：畫流程圖。"
      ],
      tip: "在搜尋框輸入名稱就能找到它們。"
    }
  ]
};
