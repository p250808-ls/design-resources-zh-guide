# language: zh-TW
# 資源卡片上的小標籤，讓人一眼看出「免費嗎？可以商用嗎？」。標籤是從英文說明裡的關鍵字判斷的。

功能: 從英文說明替資源貼上中文標籤
  - 免費：說明提到 free、freebies、free-to-use
  - 開源：說明提到 open source、open-source
  - 可商用：說明提到 commercial，但寫「non-commercial」「not for commercial」「personal use only」的不算
  - 產生器：說明提到 generate、generator
  - AI：說明提到 AI 這個字
  - 標籤依上面的順序排列

  場景大綱: 依說明貼上標籤
    當 資源說明是「<說明>」
    那麼 標籤是「<標籤>」

    例子:
      | 說明                                                             | 標籤             |
      | Library of around 1000 free licensed font families              | 免費             |
      | Hand-picked freebies for designers                               | 免費             |
      | An open-source gradient illustrations collection                 | 開源             |
      | Free and open source icons                                       | 免費、開源       |
      | Commercial use with no attribution required                      | 可商用           |
      | Free fonts for personal use only, not for commercial projects    | 免費             |
      | Non-commercial license                                           | （沒有標籤）     |
      | Seamless Pattern Maker generator                                 | 產生器           |
      | Generate font pairing in one click                               | 產生器           |
      | AI-powered SVG generation                                        | AI               |
      | AI tools that offer free service to generate design              | 免費、產生器、AI |
      | Archive of freely downloadable fonts                             | （沒有標籤）     |
      | Maintain a well-generated design                                 | （沒有標籤）     |
      | Repaint your brain                                               | （沒有標籤）     |
