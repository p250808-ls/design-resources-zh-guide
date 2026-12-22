# language: zh-TW
# 教學網站的資料 = 原作者的資源清單 + 我們寫的中文教學（content/guides.json）。
# 兩邊對不起來的時候要建置失敗，才不會上線一個「有分類沒教學」或「推薦了不存在的資源」的網站。

功能: 把資源清單和中文教學合成網站資料
  背景:
    假設 資源清單是
      """
      ## Fonts

      >Free fonts

      | Website | Description |
      | --- | --- |
      | [Google Fonts](https://fonts.google.com/)| Library of free fonts |
      | [DaFont](https://www.dafont.com/)| Archive of fonts |

      ## Colors

      | Website | Description |
      | --- | --- |
      | [Coolors](https://coolors.co/)| Color palette generator |
      """
    而且 主題有「basics」
    而且 中文教學是
      | 分類   | 中文名稱 | 主題   | 推薦         | 推薦理由       |
      | fonts  | 字型     | basics | Google Fonts | 最常用的字型庫 |
      | colors | 色彩     | basics | Coolors      | 按空白鍵換配色 |

  場景: 每個分類配上中文名稱和主題
    當 建置網站資料
    那麼 網站分類依序是
      | 網址代號 | 英文名稱 | 中文名稱 | 主題   | 介紹       | 資源數 |
      | fonts    | Fonts    | 字型     | basics | Free fonts | 2      |
      | colors   | Colors   | 色彩     | basics |            | 1      |
    而且 資源總數是「3」

  場景: 推薦的資源附上網址、網站名稱和推薦理由
    當 建置網站資料
    那麼 分類「fonts」的推薦是
      | 名稱         | 網址                      | 網站             | 說明                  | 推薦理由       |
      | Google Fonts | https://fonts.google.com/ | fonts.google.com | Library of free fonts | 最常用的字型庫 |

  場景: 資源的網站名稱拿掉 www
    當 建置網站資料
    那麼 分類「fonts」的資源網站依序是「fonts.google.com、dafont.com」

  場景: 資源帶著從說明判斷的標籤
    當 建置網站資料
    那麼 分類「colors」的資源標籤依序是「產生器」

  場景: 分類沒有中文教學就不能建置
    假設 中文教學拿掉「colors」
    當 建置網站資料
    那麼 建置失敗，原因是「Colors 這個分類還沒有中文教學」

  場景: 推薦了清單裡沒有的資源就不能建置
    假設 「fonts」的推薦改成「Comic Sans」
    當 建置網站資料
    那麼 建置失敗，原因是「Fonts 的推薦 Comic Sans 不在資源清單裡」

  場景: 中文教學多了清單裡沒有的分類就不能建置
    假設 中文教學多了「logos」
    當 建置網站資料
    那麼 建置失敗，原因是「中文教學裡的 logos 在資源清單裡找不到」

  場景: 分類用了不存在的主題就不能建置
    假設 「fonts」的主題改成「music」
    當 建置網站資料
    那麼 建置失敗，原因是「Fonts 的主題 music 不存在」

  場景: 學習路線用了清單裡沒有的分類就不能建置
    假設 學習路線「做第一個網站」依序是「fonts、icons」
    當 建置網站資料
    那麼 建置失敗，原因是「學習路線「做第一個網站」裡的 icons 在資源清單裡找不到」

  場景: 學習路線的分類都存在就照原樣保留
    假設 學習路線「做第一個網站」依序是「colors、fonts」
    當 建置網站資料
    那麼 學習路線「做第一個網站」依序是「colors、fonts」

  場景: 專案真正的資料可以建置成網站
    當 用專案的 readme.md 和 content/guides.json 建置網站
    那麼 產生的檔案是「data.js」，開頭是「window.SITE_DATA = 」
    而且 網站有「33」個分類、「6」個主題、「4」條學習路線、「1249」個資源
    而且 每個分類都有中文名稱、使用步驟和至少「3」個推薦
