# 命名ルールブック

## 目的

このドキュメントは、Repository 名だけでなく、GitHub / ローカル / Vercel / Figma / 納品ファイルまで含めた命名ルールを統一するためのルールブックです。

目的は以下の通りです。

- 一覧で見た時に迷わない
- 案件数が増えても破綻しない
- 検索しやすい
- 他人に引き継ぎやすい
- 公開物と内部管理物を切り分けやすい
- 自分用と案件用を同じ文法で管理できる

---

## 基本方針

命名は、短さよりも **構造の一貫性** を優先します。

優先順位は以下です。

1. 一覧で見て意味がわかる
2. 自分用と案件用でルールが統一されている
3. 将来分割・増加しても破綻しない
4. 年号や曖昧語に依存しない
5. 公開名と内部管理名を混同しない

---

## Repository 命名ルール

すべての Repository は、以下の形式を基本とします。

```txt
<kind>-<owner>-<project>-<role>
```

例:

```txt
own-chiaki-portfolio-web
client-vakel-corporate-web
lab-chiaki-motion-web
template-chiaki-nextjs-web
```

---

## 各要素の定義

### 1. kind

Repository の種別です。

使用する値は以下を基本とします。

- `own`  
  個人資産・長期的に自分で管理する制作物

- `client`  
  クライアント案件

- `lab`  
  実験・検証・playground・プロトタイプ

- `template`  
  再利用テンプレート・starter

- `archive`  
  アーカイブ済み・旧版・保守終了資産

例:

```txt
own-chiaki-portfolio-web
client-vakel-corporate-web
lab-chiaki-gsap-web
template-chiaki-nextjs-web
archive-chiaki-old-portfolio-web
```

---

### 2. owner

誰のものか、誰に紐づくものかを示します。

#### 個人資産
短く安定した personal slug を使います。

```txt
chiaki
```

#### クライアント案件
短い client slug を使います。

```txt
vakel
hayakawa
alfatecs
```

#### ルール
- lowercase ASCII のみ
- スペースは使わない
- 日本語は使わない
- 記号は使わない
- 不必要な略語は使わない

---

### 3. project

何のプロジェクトかを表します。

推奨値:

- `portfolio`
- `corporate`
- `recruit`
- `campaign`
- `landing`
- `media`
- `blog`
- `motion`
- `starter`
- `design-system`

例:

```txt
own-chiaki-portfolio-web
client-vakel-corporate-web
client-alfatecs-recruit-web
lab-chiaki-motion-web
template-chiaki-starter-web
```

---

### 4. role

Repository の責務を示します。

推奨値:

- `web`
- `cms`
- `admin`
- `api`
- `ui`
- `infra`
- `design`

例:

```txt
client-vakel-corporate-web
client-vakel-corporate-cms
client-vakel-corporate-admin
client-vakel-corporate-api
own-chiaki-design-system-ui
```

---

## 推奨標準

### 個人用 Repository

```txt
own-chiaki-portfolio-web
lab-chiaki-motion-web
template-chiaki-nextjs-web
template-chiaki-corporate-web
own-chiaki-design-system-ui
```

### クライアント案件 Repository

```txt
client-vakel-corporate-web
client-vakel-corporate-cms
client-alfatecs-recruit-web
client-hayakawa-office-web
client-brand-landing-web
```

---

## 命名原則

### 1. すべて同じ文法で統一する

個人用と案件用で別ルールにしないことが重要です。

良い例:

```txt
own-chiaki-portfolio-web
client-vakel-corporate-web
lab-chiaki-motion-web
```

悪い例:

```txt
portfolio-site
gsap-playground
vakel-new
client_hayakawa_site
```

---

### 2. lowercase kebab-case のみ使う

常に小文字 + ハイフンで統一します。

良い例:

```txt
client-vakel-corporate-web
```

悪い例:

```txt
Client-Vakel-Corporate-Web
client_vakel_corporate_web
clientVakelCorporateWeb
```

---

### 3. semantic に命名する

Repository 名だけ見て、何のためのものか分かる状態を目指します。

良い Repository 名は、最低限以下を伝えられる必要があります。

- どの種別の repo か
- 誰のものか
- 何のプロジェクトか
- どの責務か

---

### 4. 年号・日付は原則入れない

通常の Repository 名には、年号や日付を入れません。

避ける例:

```txt
client-vakel-corporate-web-2026
own-chiaki-portfolio-web-2025
```

理由:

- 名前が長くなる
- 継続保守で意味がズレる
- Git の履歴や GitHub metadata で日付管理は十分できる
- 年号に依存すると更新時に不自然になる

---

## 年号を入れてよいケース

年号を入れてよいのは、**年ごとに独立した別案件** として成立する場合だけです。

例:

- 毎年別物になるキャンペーンサイト
- 年次イベント特設
- 毎年独立した seasonal microsite

例:

```txt
client-brand-summer-campaign-2026
client-brand-summer-campaign-2027
```

通常の corporate / portfolio / recruit / landing には年号を入れません。

---

## legacy / rebuild ルール

リニューアルや作り直しで旧版を残す場合は、年号よりも `v2` や `legacy` を優先します。

```txt
client-vakel-corporate-web
client-vakel-corporate-web-v2
client-vakel-corporate-web-legacy
```

### 使い分け
- `v2`  
  新実装が明確に旧版を置き換える場合
- `legacy`  
  旧版を保守・参照用として残す場合

---

## 現在のポートフォリオに推奨する Repository 名

このポートフォリオには、以下を推奨します。

```txt
own-chiaki-portfolio-web
```

理由:

- 将来のルールと整合する
- 案件が増えても一覧で分かりやすい
- GitHub / ローカル / Vercel で統一しやすい
- client work と明確に切り分けられる

---

## ローカルフォルダ命名ルール

ローカル環境でも、Repository 名と同じ名前を使います。  
勝手に短縮しないことを基本にします。

推奨構成:

```txt
projects/
  own/
    own-chiaki-portfolio-web/
  lab/
    lab-chiaki-motion-web/
  template/
    template-chiaki-nextjs-web/
  client/
    client-vakel-corporate-web/
    client-hayakawa-office-web/
```

### ルール
- repo 名とローカルフォルダ名は一致させる
- ローカルだけ別名にしない
- `new`, `test`, `final`, `latest` など曖昧語は使わない

悪い例:

```txt
portfolio-new
vakel-final
test-site
```

良い例:

```txt
own-chiaki-portfolio-web
client-vakel-corporate-web
```

---

## GitHub Repository 命名ルール

GitHub 上でも同じルールを使います。

### ルール
- lowercase kebab-case only
- 年号は原則入れない
- `_` は使わない
- 説明は repo description に書く
- 名前は構造だけに徹する

### 推奨
- 短くしすぎない
- 一覧で何の repo か分かる粒度を保つ
- README 冒頭で用途を明示する

---

## Branch 命名ルール

Branch 名も役割でそろえます。

基本形式:

```txt
<type>/<short-description>
```

### type
- `feature`
- `fix`
- `refactor`
- `chore`
- `docs`
- `test`

例:

```txt
feature/home-hero-redesign
feature/add-contact-page
fix/header-layout
refactor/work-card-structure
chore/update-dependencies
docs/repository-rules
```

### ルール
- branch 名に担当者名は入れない
- issue 番号が必要なら先頭につける
- 長すぎる説明文は避ける

例:

```txt
feature/123-home-hero-redesign
```

---

## Pull Request 命名ルール

PR title は、一覧で見た時に内容が分かるように書きます。

推奨形式:

```txt
[type] short summary
```

例:

```txt
[feature] add works detail page
[fix] correct mobile header spacing
[refactor] simplify home page section layout
```

### ルール
- `update`, `fix`, `change` だけで終わらせない
- 何をどうしたかまで短く書く

悪い例:

```txt
update
fix
change layout
```

良い例:

```txt
[fix] correct footer spacing on mobile
[feature] add prices page skeleton
```

---

## Vercel Project 命名ルール

Vercel project 名も Repository 名に揃えます。

基本:

```txt
<repo-name>
```

例:

```txt
own-chiaki-portfolio-web
client-vakel-corporate-web
```

### Environment Alias
必要な場合のみ suffix を追加します。

- Production: project 本体
- Preview: 自動 preview を使用
- Staging を明示する場合のみ suffix を追加

例:

```txt
client-vakel-corporate-web
client-vakel-corporate-web-staging
```

### ルール
- Vercel だけ別ルールにしない
- repo 名と可能な限り一致させる
- 本番 URL は custom domain 側で整える

---

## Domain 命名ルール

Domain は Repository 名とは切り分けて考えます。  
完全一致させる必要はありません。

### ルール
- 公開ドメインは短く、覚えやすさを優先
- repo 名は内部管理のしやすさを優先
- domain と repo は別責務として扱う

例:

```txt
repo: own-chiaki-portfolio-web
domain: chiakimatsunaga.com
```

---

## Figma File 命名ルール

Figma は Repository よりも閲覧性が重要なので、少し別ルールで構いません。  
ただし案件管理上の整合は保ちます。

推奨形式:

```txt
<kind>_<owner>_<project>_<artifact>_v<version>
```

例:

```txt
OWN_Chiaki_Portfolio_Design_v1
CLIENT_Vakel_Corporate_Design_v1
CLIENT_Vakel_Corporate_Wire_v1
CLIENT_Vakel_Corporate_System_v1
```

### artifact
- `Design`
- `Wire`
- `System`
- `Prototype`
- `Assets`

### ルール
- Figma は視認性のため Pascal / Title style でもよい
- ただし構造は repo と対応させる
- `final`, `latest`, `new` は使わない
- version は `v1`, `v2` のように明示する

---

## Export / Delivery File 命名ルール

納品 zip や書き出しファイルは、Repository 名とは別ルールにします。  
納品物はスナップショットなので、日付を入れて構いません。

推奨形式:

```txt
<client>-<project>-<artifact>-<yyyy-mm-dd>
```

例:

```txt
vakel-corporate-design-2026-04-29.zip
vakel-corporate-html-2026-04-29.zip
vakel-corporate-assets-2026-04-29.zip
```

### ルール
- 納品物は日付ありでよい
- `final`, `fix`, `ver2` のような曖昧語は避ける
- artifact は内容が分かる語を使う

---

## Archive 命名ルール

古い repo や旧版を残す場合は `archive` または `legacy` を使います。

### Repository
```txt
archive-chiaki-old-portfolio-web
client-vakel-corporate-web-legacy
```

### Figma
```txt
CLIENT_Vakel_Corporate_Design_Legacy
```

### ルール
- `archive` は category
- `legacy` は現行との差分を示す suffix
- 年号より `legacy` を優先する

---

## 日付ポリシー

年号や日付は、すべてに入れるのではなく、用途ごとに使い分けます。

### Repository
- 原則入れない

### Branch
- 入れない

### Pull Request
- 入れない

### Domain
- 入れない

### Figma
- version 優先
- 日付は不要

### Delivery / Export
- 日付を入れてよい

### 例外
年ごとに独立する案件だけ、repo 名にも年号を入れてよい

例:

```txt
client-brand-summer-campaign-2026
client-brand-summer-campaign-2027
```

---

## デフォルト推奨設定

### Portfolio

```txt
repo: own-chiaki-portfolio-web
vercel: own-chiaki-portfolio-web
domain: chiakimatsunaga.com
figma: OWN_Chiaki_Portfolio_Design_v1
local: projects/own/own-chiaki-portfolio-web
```

### Client Website

```txt
repo: client-vakel-corporate-web
vercel: client-vakel-corporate-web
figma: CLIENT_Vakel_Corporate_Design_v1
local: projects/client/client-vakel-corporate-web
delivery: vakel-corporate-html-2026-04-29.zip
```

---

## Example Naming Set

### Personal

```txt
own-chiaki-portfolio-web
lab-chiaki-motion-web
template-chiaki-nextjs-web
template-chiaki-corporate-web
own-chiaki-design-system-ui
```

### Client

```txt
client-vakel-corporate-web
client-vakel-corporate-cms
client-vakel-corporate-admin
client-hayakawa-office-web
client-alfatecs-recruit-web
client-brand-landing-web
```

### Archive

```txt
archive-chiaki-old-portfolio-web
archive-vakel-corporate-web-legacy
```

---

## Final Rule Summary

以下の命名ルールを今後の標準とします。

```txt
<kind>-<owner>-<project>-<role>
```

### Standard kind
- `own`
- `client`
- `lab`
- `template`
- `archive`

### Standard role
- `web`
- `cms`
- `admin`
- `api`
- `ui`
- `infra`
- `design`

### Default Policy
- lowercase kebab-case を使う
- 年号は本当に年依存の案件以外は入れない
- 個人用と案件用は同じ文法にそろえる
- 短さよりも semantic clarity を優先する
- domain と repo は別責務として扱う

---

## Current Recommendation

このポートフォリオの Repository 名は以下を推奨します。

```txt
own-chiaki-portfolio-web
```
