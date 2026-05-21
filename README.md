# Googleカレンダーリンク作成

Googleカレンダーへの予定追加URLをブラウザ上で生成するペライチWebアプリです。

## 使い方

1. フォームにタイトル・日時・場所・参加者などを入力
2. 画面下部に生成されたURLがリアルタイムで表示される
3. 「URLをコピー」で発行されたURLをコピーして相手に共有
4. 受け取った相手は「カレンダーで開く」（またはURLをクリック）するだけでGoogleカレンダーの予定追加画面が開く

## GitHub Pages での公開手順

1. このリポジトリをGitHubにpushする
2. リポジトリの **Settings > Pages** を開く
3. **Source** を `Deploy from a branch` に設定
4. **Branch** を `main`（または `master`）、フォルダを `/ (root)` に設定して **Save**
5. 数分後に `https://<ユーザー名>.github.io/<リポジトリ名>/` で公開される

## ローカルでの確認方法

### ブラウザで直接開く（最速）

```
open index.html
```

### 簡易HTTPサーバ経由（コピー機能が確実に動く）

Python 3 が入っている場合:

```bash
python3 -m http.server 8080
# → http://localhost:8080 をブラウザで開く
```

Node.js が入っている場合:

```bash
npx serve .
# → 表示されたURLをブラウザで開く
```

> `navigator.clipboard.writeText()` はHTTPSまたは localhost でのみ動作します。  
> `open index.html` で直接開いた場合はフォールバック（`document.execCommand('copy')`）が使われます。

## 技術仕様

- 静的ファイル1枚（`index.html`）、外部ライブラリ依存なし
- Google Fonts（Cormorant Garamond / Outfit）のみCDN使用
- Google Calendar Template URL 形式：`ctz` パラメータを使ったローカル時刻方式
- スマホ・PC両対応レスポンシブデザイン
