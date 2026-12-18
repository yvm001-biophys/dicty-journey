# ディクティの旅

細胞性粘菌の一生を、ひとつの細胞から胞子を飛ばすまで体験できる3Dブラウザゲームです。「旅を始める」で最初から、ステージ選択で好きな場面から遊べます。各ステージの「？」で操作を確認できます。

| ステージ | 挑戦すること |
| --- | --- |
| 1　森のごちそう | 短い時間と経路で細菌60個を食べ、16細胞まで増やす |
| 2　合図の波 | cAMPを5回発信し、できるだけ多くの細胞を1か所に集める |
| 3　光の道しるべ | 岩を避け、少ない光刺激で移動体を太陽へ導く |
| 4　ふたつの役割 | 縦横2マス、斜め1マスまでの交換で星8個を左2列に集める |
| 5　新しい大地へ | 柄に使う細胞の割合と風を考え、3回で胞子100個を島に届ける |

生物のふるまいを題材にしたゲームです。細胞数、距離、交換や散布のルールは遊びやすさに合わせて設定しています。

## GitHub Pages で公開する

1. [新しいリポジトリ](https://github.com/new)を作成します。名前の例は `dicty-journey` です。一般公開する場合は Public を選び、README の自動作成はオフにします。
2. ZIPを展開し、リポジトリの「uploading an existing file」または「Add file → Upload files」から中のファイルをすべてアップロードします。親フォルダは含めず、先頭の階層に `index.html` が見えるようにします。「Commit changes」で保存します。
3. 「Settings → Pages → Build and deployment」で Source を「Deploy from a branch」に設定します。Branch は `main`、フォルダは `/ (root)` を選び、Save を押します。
4. デプロイの完了後、Pages の「Visit site」から開きます。通常のプロジェクトサイトのURL例は `https://USERNAME.github.io/dicty-journey/` です。末尾に `#2` を付けると集合ステージから始められます。

[GitHub Pages の公式ガイド](https://docs.github.com/ja/pages/getting-started-with-github-pages/configuring-a-publishing-source-for-your-github-pages-site)

## 手元で動かす

WebGL 2 対応のブラウザを使ってください。JavaScript モジュールを読み込むため、HTMLを直接開くと起動できない場合があります。Python 3 があれば、展開先で次を実行し、ブラウザで http://localhost:8000/ を開きます。

```sh
python3 -m http.server 8000 --bind 127.0.0.1
```

ビルドや外部CDNは不要です。ゲームの自己記録はブラウザ内に保存され、別のドメインには引き継がれません。プレイヤーIDの入力やサーバーへの成績送信はありません。

## ファイル

- index.html、style.css は画面とレイアウト、game.js はゲームの進行、scene.js は3D描画を担当します。
- three.module.min.js と three.core.min.js は Three.js r180 です。付属の THREE-LICENSE.txt を一緒に配布してください。MITライセンスの記載は Three.js に対するものです。
- checks.mjs はゲームの判定を確認する開発用テストです。Node.js 20 以降で `node checks.mjs` を実行できます。プレイには Node.js は不要です。
