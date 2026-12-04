# Git 操作・コミットメッセージ早見表

## 1. 基本操作

プロジェクトのルートディレクトリで実行する。

```bash
git status
git add .
git commit -m "chore: set up project foundation"
git push
```

| コマンド | 役割 |
| --- | --- |
| `git status` | 変更・追加・削除されたファイルを確認する |
| `git add .` | 現在のディレクトリ以下の変更をステージングする |
| `git commit -m "メッセージ"` | 変更内容をメッセージ付きでローカルに記録する |
| `git push` | コミットをリモートリポジトリに送信する |

初めてプッシュするブランチの場合：

```bash
git push -u origin HEAD
```

## 2. コミットメッセージの書き方

```text
<type>: <変更内容>
```

例：

```bash
git commit -m "chore: set up project foundation"
```

日本語でも問題ない。進行中であることを明示するなら `chore: 基礎整備中` や `chore: continue setting up project foundation`。

## 3. プレフィックス一覧

| Prefix | 用途 | Web制作・Next.jsでの例 |
| --- | --- | --- |
| `feat:` | 新機能・新規コンテンツの追加 | ページ、フォーム、ナビゲーションの追加 |
| `fix:` | 不具合修正 | レイアウト崩れ、リンク切れ、動作不良の修正 |
| `refactor:` | 動作を変えずに構造を改善 | コンポーネント分割、重複コードの整理 |
| `style:` | 動作に影響しないコードの書式変更 | インデント、空白、セミコロンの整理 |
| `chore:` | 開発環境・基盤整備・保守 | 初期設定、ディレクトリ整理、共通CSSの基盤整備 |
| `docs:` | ドキュメントの変更 | README、開発ルールの更新 |
| `perf:` | パフォーマンス改善 | 画像最適化、不要な再レンダリングの削減 |
| `test:` | テストの追加・修正 | コンポーネントテストの追加 |
| `build:` | ビルドシステム・外部依存関係の変更 | パッケージ更新、ビルド設定の変更 |
| `ci:` | CI/CD設定の変更 | GitHub Actionsの設定 |
| `revert:` | 以前のコミットを取り消す | 変更の取り消し |

※ `style:` は一般的なConventional Commits系の運用ではコードの書式を指し、CSSによる見た目の変更とは異なる。見た目の追加・改善なら `feat:`、不具合修正なら `fix:` など、変更の目的で判断する。`feat` と `fix` 以外の分類はプロジェクトの規約に合わせる。

## 4. よく使うコミットメッセージ

| 作業内容 | コミットメッセージ |
| --- | --- |
| 基礎整備中 | `chore: continue setting up project foundation` |
| プロジェクトの初期設定 | `chore: initialize project` |
| 共通CSSの整備 | `chore: set up global styles` |
| フォント設定 | `chore: configure fonts` |
| デザイントークンの整備 | `chore: define design tokens` |
| ヘッダーの実装 | `feat: implement site header` |
| トップページの実装 | `feat: implement home page` |
| レスポンシブ対応の追加 | `feat: add responsive layout` |
| レイアウト崩れの修正 | `fix: resolve layout issues` |
| モバイル表示の修正 | `fix: correct mobile layout` |
| CSSの構造整理 | `refactor: reorganize CSS structure` |
| コンポーネントの分割 | `refactor: split components` |
| 不要なコードの整理 | `refactor: remove unused code` |
| 画像読み込みの高速化 | `perf: optimize image loading` |
| READMEの更新 | `docs: update README` |
| パッケージの更新 | `build: update dependencies` |

## 5. 迷ったときの判断基準

- 新しく何かを追加した → `feat:`
- 間違っているものを直した → `fix:`
- 動作を変えずに内部構造を整理した → `refactor:`
- コードの書式だけを整えた → `style:`
- 開発の土台や環境を整えた → `chore:`
- 処理を速くした → `perf:`

## 6. 補助コマンド

| コマンド | 役割 |
| --- | --- |
| `git diff` | ステージング前の追跡済みファイルの差分を確認 |
| `git diff --staged` | コミット予定の差分を確認 |
| `git add ファイル名` | 指定ファイルだけをステージング |
| `git branch --show-current` | 現在のブランチを確認 |
| `git log --oneline -10` | 直近10件のコミット履歴を確認 |
| `git pull` | リモートの変更を取得して現在のブランチに統合 |

コミット前には `git status` や `git diff --staged` で、意図しないファイルや秘密情報（.envなど）が含まれていないか確認する。

## 参考

- [Git公式ドキュメント](https://git-scm.com/docs)
- [Conventional Commits](https://www.conventionalcommits.org/ja/v1.0.0/)
