# language: zh-TW
# 網站的內容來自原作者的 readme.md。這份規格說明「怎麼從 readme.md 讀出分類和資源」。

功能: 從資源清單讀出分類和資源
  - readme.md 裡每個「## 標題」是一個分類，標題下面「>」開頭的那一行是分類介紹
  - 分類底下表格的每一列是一個資源：第一格是「[名稱](網址)」，第二格是英文說明
  - 目錄（Table of Contents）和沒有任何資源的標題不算分類

  場景: 一個分類的資源依序讀出來
    假設 資源清單是
      """
      ## Fonts

      >Websites that offer free fonts

      | Website | Description |
      | --- | --- |
      | [Google Fonts](https://fonts.google.com/)| Library of free fonts |
      | [DaFont](https://www.dafont.com/)| Archive of fonts |
      """
    當 整理資源清單
    那麼 分類依序是
      | 分類  | 網址代號 | 介紹                           | 資源數 |
      | Fonts | fonts    | Websites that offer free fonts | 2      |
    而且 分類「Fonts」的資源依序是
      | 名稱         | 網址                      | 說明                  |
      | Google Fonts | https://fonts.google.com/ | Library of free fonts |
      | DaFont       | https://www.dafont.com/   | Archive of fonts      |

  場景: 不是資源的列都略過
    假設 資源清單是
      """
      ## Table of Contents

      - [Icons](#icons)

      ## Icons

      | Website | Description |
      | ----------------------- | ------------------ |
      | 只是文字，沒有連結 | 不算 |
      | [貢獻說明](./contributing.md) | 不是網址，不算 |
      | [Lucide](https://lucide.dev/) | Beautiful icons |
      | [Lucide 鏡像](https://lucide.dev/) | 同一個網址只算一次 |
      | [Heroicons](https://heroicons.com/) | Hand-crafted SVG icons
      <div align="right"><a href="#table-of-contents">↥ Back To Top</a></div>

      ## Empty

      >這個分類沒有表格
      """
    當 整理資源清單
    那麼 分類依序是
      | 分類  | 網址代號 | 介紹 | 資源數 |
      | Icons | icons    |      | 2      |
    而且 分類「Icons」的資源依序是
      | 名稱      | 網址                       | 說明                   |
      | Lucide    | https://lucide.dev/        | Beautiful icons        |
      | Heroicons | https://heroicons.com/     | Hand-crafted SVG icons |

  場景大綱: 分類的網址代號和 GitHub 的標題錨點一樣
    假設 資源清單是只有一個資源的分類「<分類>」
    當 整理資源清單
    那麼 分類「<分類>」的網址代號是「<網址代號>」

    例子:
      | 分類                        | 網址代號                   |
      | Stock Music & Sound Effects | stock-music--sound-effects |
      | Javascript Chart Libraries  | javascript-chart-libraries |
      | UI Components & Kits        | ui-components--kits        |

  場景大綱: 名稱和說明裡多餘的符號會清掉
    假設 資源清單是只有一個資源「<名稱>」，說明是「<說明>」
    當 整理資源清單
    那麼 那個資源的名稱是「<整理後名稱>」，說明是「<整理後說明>」

    例子:
      | 名稱             | 說明                           | 整理後名稱  | 整理後說明              |
      | Use&nbsp;Modify  | Classy typefaces :smirk:       | Use Modify  | Classy typefaces        |
      | Tiff             | A type   diff tool             | Tiff        | A type diff tool        |
      | Fontjoy          | Font pairing :+1: in one click | Fontjoy     | Font pairing in one click |

  場景: 專案裡真正的資源清單
    當 整理專案的 readme.md
    那麼 一共讀到「33」個分類、「1249」個資源
    而且 第一個分類是「UI Graphics」，最後一個分類是「Others」
