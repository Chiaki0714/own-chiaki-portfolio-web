# Chiaki Frontend Rulebook v16

更新日: 2026-11-20  
適用範囲: Next.js App Router / React / TypeScript / CSS Modules / Figma デザインシステム  
位置づけ: **この1ファイルで案件の実装判断を完結できる正式版**。v15の汎用方針を改訂・統合し、Playground固有運用も保持する。

> **目的：判断を減らし、意味のあるHTML・読みやすいCSS・案件間のデザイン一貫性・アクセシビリティ・保守性を両立する。**
>
> 「世界共通の唯一のクラス命名規約」は存在しない。Web標準と公式推奨を土台にし、ここでの独自規則は**プロジェクト規約**として明記する。

## 使い方／情報の正本（Source of Truth）

| 対象                                     | 正本                                 | この文書に記載するもの               |
| ---------------------------------------- | ------------------------------------ | ------------------------------------ |
| Figma上のテーマ値・スタイル              | 案件のFigma Variables / Text Styles  | 現時点の初期セットと採用・変換ルール |
| CSS実値（色・フォント・余白・container） | 案件の `globals.css` / themeファイル | CSS命名と実装例、Figmaとの対応       |
| 画面構造・動作                           | 各 `*.tsx` / `*.module.css`          | DOM設計・命名・レスポンシブ原則      |
| 現在の制作案件の特殊条件                 | 案件READMEまたは Part 3              | 汎用規則を壊さず局所化する方法       |

優先順位は **Web仕様・アクセシビリティ・実際のコンテンツ要件 → 案件の承認済みデザイン → このルールブックの原則 → 各種サンプル**。相反する例があれば上位の根拠で判断する。

---

# Part 1. Core Principles

## 1. 実装の優先順位

1. 意味と操作が正しく、誰にでも利用可能なHTML/UI
2. 実機・狭い画面・キーボードでの安定性
3. 保守・変更のしやすさ
4. Figmaとのデザイン整合と案件間の再利用性
5. 必要な性能・読み込み速度
6. 演出の完成度

**最も単純な、責務が説明できる実装**を最初に選ぶ。将来の可能性だけでDOM、汎用コンポーネント、トークン、Hookを増やさない。

## 2. レイアウト設計の最重要原則

- HTMLタグは内容の**意味**で選ぶ。レイアウトのために `section` / `article` を使わない。
- `container` は**幅と左右ガター・中央寄せ**のみを担当する（原則 `display: grid/flex` を持たせない）。
- Grid/Flex/gapは**レイアウトを担う実際の要素**に指定する。`list` や `content` が担えるなら `inner` は不要。
- `inner` は具体的な役割名のない内部レイアウト用。義務的に挿入しない。
- `wrapper` は意味を持たない**追加の包み**が必要なときだけ。可能なら `imageWrapper` 等と具体化する。
- `outer` は予約語・必須階層にしない。全幅かどうかはクラス名ではなくDOMとCSSの責務で決まる。
- 余白や装飾がどの領域に属するかを決め、不要な重複ラッパーを作らない。
- 「同じDOM階層」より「同じ判断基準」を統一する。

## 3. Figmaと実装の関係

Figmaの変数は**意図とUI上の選択肢**を示す。CSS変数とクラスは、その意図を実装で再現する手段。Figmaのレイヤー数・全スタイルを、そのままDOM数・CSS token数に一対一変換しない。

- Figmaで theme の値を更新 → 実装の theme token に反映。
- Figmaのprimitive（生の色・スペース尺度）とsemantic（背景／文字／境界など役割）を分離。
- 実装では semantic token を使い、個別コンポーネントの色値ベタ書きを基本避ける。
- Figmaの Desktop / Mobile は**デザイン上の2モード**であり、Webはその間のすべての幅を補間・検証する。

---

# Part 2. Shared Implementation Rules

## 1. Next.js / React / TypeScript

- App Router を前提に **Server Componentを基本**とする。静的描画、`Link`、データ取得、単純なpresentational componentのためだけに `'use client'` を付けない。
- インタラクション、イベント、state、effect、browser API、GSAPが必要ならClient Componentを切り出す。
- `'use client'` は**クライアントバンドルの境界**。そのファイルからimportされる依存物も考慮する。Server ComponentからClient Componentへの `children` の受け渡しは可能。
- `'use client'` のファイルを増やすこと自体より、不要なJavaScriptを送らない設計を優先する。
- TypeScriptは適切な型を付ける。`any`で回避しない。データ形状は `type` / `interface` で明示し、必要なら実行時バリデーションを追加。
- propsが増えるだけを理由に抽象化しない。複数の実際の利用箇所に共通責務が現れたら分割・共通化する。
- 軽いfilter/mapのために慣習的に `useMemo` を使わない。性能問題を計測してから導入する。
- リスト出力の `key` は安定した識別子を使い、並び替えがある項目では配列indexを避ける。
- クライアントでしか必要ない処理は、可能ならそのUIに局所化する。

## 2. HTMLの意味・基本骨格

### HTML要素の使い分け

| 要素      | 用途                                                                        |
| --------- | --------------------------------------------------------------------------- |
| `main`    | そのページ固有の主要内容。原則1つ。サイト共通のヘッダー・フッターは通常外側 |
| `section` | 見出しで説明できる意味のあるセクション。可能ならアクセス可能な見出しを持つ  |
| `article` | 単独で成立し、切り出して再利用できる記事・作品・実績など                    |
| `header`  | ページ／セクション／記事の導入領域。`header`の直下でなくてもよい            |
| `nav`     | 主要なナビゲーション領域                                                    |
| `ul`      | 順序を持たない項目の集合                                                    |
| `ol`      | 工程・手順など**順序に意味がある**項目の集合                                |
| `div`     | 追加の意味を持たないレイアウト・装飾用                                      |
| `button`  | UIの操作。遷移には `a` / Next.js `Link`                                     |

### 標準形（テンプレートであって強制階層ではない）

HTMLの構造は、ページ全体の構造とセクション内部の構造を分けて考える。

#### ページ全体の基本構造

```tsx
export default function HomePage() {
  return (
    <main>
      <Hero />
      <About />
      <Services />
      <Process />
      <Contact />
    </main>
  );
}
```

- `main` はページの主要コンテンツをまとめる。
- 各セクションは、意味的に独立した区画として設計する。
- `main` と `article` は排他的ではない。`article` の使用は内容の独立性によって判断する。

#### セクションの基本構造

見出しとコンテンツを持つ一般的なセクションでは、次の構造を標準的な実装例とする。

```tsx
<section className={styles.section} aria-labelledby='section-heading'>
  <div className='container'>
    <div className={styles.inner}>
      <header className={styles.header}>
        <h2 id='section-heading' className={styles.heading}>
          セクションタイトル
        </h2>
      </header>

      <div className={styles.content}>{/* Contents */}</div>
    </div>
  </div>
</section>
```

```css
.inner {
  display: flex;
  flex-direction: column;
  gap: var(--space-12);
}
```

上記のCSSはレイアウトの一例であり、`gap` の値は案件のトークンとデザインに合わせる。

#### 構造とレイアウトの運用ルール

- `container` は最大幅・左右ガター・中央寄せを担当する。
- 見出しとコンテンツなど、複数の領域をまとめて配置する場合は、親要素にFlexboxまたはGridを指定し、`gap` で間隔を管理することを基本とする。
- 親要素のレイアウトを制御する必要があり、他に適切な役割名がない場合は `inner` を使用する。
- `list`、`content`、`steps` など、具体的な役割を持つ要素がレイアウトを担当できる場合は、`inner` を別途追加する必要はない。
- `header` や `content` も必須の階層ではない。構造上の役割がある場合に使用する。
- FlexboxやGridを使用するためだけに、意味のないDOM要素を増やさない。
- 同列・連続する要素間の余白は `gap` を優先する。特定要素だけに余白が必要な場合は `margin-block-start` / `margin-block-end` なども使用してよい。
- 全幅の背景やborderなどが必要な場合は、必要に応じて `container` の外側に装飾用の領域を設ける。
- `section` のCSS Modulesクラス名は、コンポーネント内で役割が明確なら `section` でよい。

#### 見出しとアクセシビリティ

- セクションには、内容を説明する適切な見出しを設けることを基本とする。
- ページの主要セクションでは、`aria-labelledby` によって見出しとセクションを関連付けることを標準例とする。
- `aria-labelledby` はすべての `section` に機械的に付与しない。名前付きregionが必要かを判断する。
- `aria-labelledby` が参照するIDは、同一ページ内で一意にする。複数インスタンスで使用するコンポーネントでは `useId()` などを検討する。
- 見出し階層（`h1`〜`h6`）はページ内の意味的な構造に基づいて決め、視覚的な文字サイズとは分離する。
- `header` は見出しや導入文をまとめる領域に使用する。見出し単体で十分な場合は必須ではない。

### CSS Modulesでの命名

camelCaseを基本としBEMの `__` / `--` を強制しない。クラスは見た目・左右位置・DOMの深さより**意味と役割**で命名する。

| クラス名                                  | 適用基準                                                 |
| ----------------------------------------- | -------------------------------------------------------- |
| `container`（global）                     | 最大幅・ガター・中央寄せ                                 |
| `header`, `heading`, `lead`               | 見出し・導入文                                           |
| `content`                                 | 主要な本文／コンテンツ領域                               |
| `list`, `item`                            | 項目の集合と個別項目                                     |
| `steps`, `step`                           | 工程など、`list`より意味を特定できる場合                 |
| `media`, `image`, `caption`               | メディアの役割                                           |
| `inner`                                   | 他に的確な役割名がない内部レイアウト領域                 |
| `wrapper`, `imageWrapper`, `stepsWrapper` | **必要な場合のみ**装飾・クリッピング・位置調整の補助     |
| `outer`                                   | 必須の共通階層としては採用しない。局所的に明確なら利用可 |

**命名とHTML要素は独立**：`ol className={styles.inner}` も仕様上可能。ただし、役割を伝える `steps`/`list` を通常は優先する。`wrapper` と `outer` を「全幅／非全幅」で機械的に分けない。

### 実例A：Foundations（2カラム＋3項目）

```tsx
<section className={styles.section} aria-labelledby='foundations'>
  <div className='container'>
    <div className={styles.inner}>
      <header className={styles.header}>
        <h2 id='foundations-title' className={styles.heading}>
          制作基盤
        </h2>
        <p className={styles.display}>Design / Coding / Support</p>
      </header>
      <ul className={styles.list}>
        <li className={styles.item}>...</li>
        <li className={styles.item}>...</li>
        <li className={styles.item}>...</li>
      </ul>
    </div>
  </div>
</section>
```

- `inner`：2カラムの配置。`list`：縦並びの項目。互いに役割が異なるため両方必要。
- `list` は実際のulでなくても名前として使えるが、今回の集合には `ul` が適切。

### 実例B：Process（全幅の上下border＋内側4カラム）

```tsx
<section className={styles.section} aria-labelledby='process'>
  <div className='container'>
    <header className={styles.header}>
      <h2 id='process-title'>制作の流れ</h2>
      <p>ご相談から公開後まで、一貫して対応します。</p>
    </header>
  </div>
  <div className={styles.stepsWrapper}>
    <div className='container'>
      <ol className={styles.list}>
        <li className={styles.item}>...</li>
        <li className={styles.item}>...</li>
        <li className={styles.item}>...</li>
        <li className={styles.item}>...</li>
      </ol>
    </div>
  </div>
</section>
```

```css
.stepsWrapper {
  border-block: 1px solid var(--border-default);
  padding-block: var(--space-12);
}
.list {
  display: grid;
  grid-template-columns: repeat(4, minmax(0, 1fr));
  gap: var(--space-8);
  margin: 0;
  padding: 0;
  list-style: none;
}
@media (max-width: 63.999rem) {
  .list {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }
}
@media (max-width: 39.999rem) {
  .list {
    grid-template-columns: 1fr;
  }
}
```

この例のborder token名は**実装例**。実際の名前は案件の `globals.css` に一致させる。`stepsWrapper` は必要な「全幅の装飾」を担当し、`container` は幅だけ、`list` はGridを担当する。背景・borderの装飾領域が `section` 自体で足りるなら追加ラッパーを削る。

## 3. CSS・ファイル命名・責務

- CSS Modulesは `Component.module.css` / `page.module.css` 等、コンポーネントと同居。
- CSS ModulesクラスはcamelCase。`leftBox`/`redText`/`bigBox`など見た目依存の命名は避ける。
- `globals.css`：reset/base、font宣言、共通design token、最小限の共通container/utility。
- `*.module.css`：コンポーネント固有のレイアウト・装飾・状態。
- コンポーネントのstateは `data-*`、ARIA属性、または明示的なclassで表す。見た目だけで状態を決めない。
- `:global()` は必要性が明確な場合のみ使用。global classがローカル側に依存しないようにする。
- CSSの論理プロパティ（`margin-inline`, `padding-block`, `border-block` 等）を自然に使う。
- `position: absolute` による無理なレイアウトは避け、Grid/Flexを基本とする。
- z-indexは意味あるレイヤー単位で管理し、根拠のない巨大値を増やさない。

## 4. Width / Container / Grid

### Containerの役割

- `container` は**最大幅・ガター・中央寄せ**を担当する。具体値は theme tokenを参照。
- サイズの差分が必要なら `container`, `containerNarrow`, `containerWide`（既存 `containerUltra` を利用する案件はそのまま）など、**使用する分だけ**導入する。
- Figmaのcontainer変数とCSSの幅tokenを対応させ、名称のゆれを防ぐ。案件ごとに選べる幅は後述の尺度表に従う。
- 全幅に `containerFull` を作る必要は原則ない。全幅のセクションやwrapper自体が幅を持つ。

### Containerの実装例

```css
:root {
  --container-default: 1024px;
  --container-narrow: 896px;
  --container-wide: 1152px;
  --page-gutter: 48px;
}
.container {
  width: min(var(--container-default), calc(100% - 2 * var(--page-gutter)));
  margin-inline: auto;
}
.containerNarrow {
  width: min(var(--container-narrow), calc(100% - 2 * var(--page-gutter)));
  margin-inline: auto;
}
.containerWide {
  width: min(var(--container-wide), calc(100% - 2 * var(--page-gutter)));
  margin-inline: auto;
}
```

ここでの数値は**今回のFigma初期値に対応する例**。実値は案件themeで管理する。3サイズをすべて使用する必要はない。全幅セクションで左右パディングの代わりに幅制御が必要な場合も、背景は外側・読み物は内側に分ける。

### Gridの役割

- Figmaに列ガイド `12 columns / 4 columns` があっても、DOMで12/4個の列を作る必要はない。
- 実際のCSS Gridは、そのコンテンツに必要な列数にする。
- Grid gutterはFigmaのcolumn gutterを参照してよいが、コンポーネント固有の `gap` はspace tokenを優先する。
- Grid/Flexの自然な折り返し (`minmax`, `auto-fit`, `flex-wrap`) を使うか、明示的なmedia queryを使うかはデザインで決める。

## 5. Responsive / Breakpoints

### 採用する標準ブレイクポイント（Figmaとの対応）

| 名称  |   px | `rem`（root 16px基準） |
| ----- | ---: | ---------------------: |
| `sm`  |  640 |                  40rem |
| `md`  |  768 |                  48rem |
| `lg`  | 1024 |                  64rem |
| `xl`  | 1280 |                  80rem |
| `2xl` | 1536 |                  96rem |

- 旧v15の `75rem` / `90rem` を共通基準から外す。**Figma側の5段階を正式採用する**。
- 基本はmobile-first・ `min-width`。Figma Desktop/Mobileデザインは中間幅も検証する。
- この5つは**基準値**であり、コンテンツが破綻する場合は局所的なブレイクポイントを許容する。
- CSSのカスタムプロパティは通常の `@media (min-width: var(--bp-lg))` に使えない。必要ならメディアクエリの値を記述・ビルドツールで管理する。
- `@container` はカードやサイドバー内など、viewportではなく**配置領域**に応じて切り替えたい場合に使う。
- アニメーションの条件は `hover/pointer/reduced-motion` のcapabilityと別に検討する。

### clamp / @media / 固定値の使い分け

- `clamp()` は、段階ではなく**滑らかな補間が望ましい**寸法（大きな見出し、セクション余白等）に使う。
- すべてのfont-size/padding/gapを義務的にclampにしない。
- 構造（列数、配置、情報の表示切替）には `@media`/`@container`。
- 少数の固定値や `min()`/`max()`/`minmax()` がより簡単ならそれを使う。
- ブラウザの文字サイズ変更時も閲覧・操作できることを確認する。

## 6. Spacing / Vertical Rhythm

- 4pxを基本単位とするFigmaのspacing scaleをCSS theme tokenに反映する。
- 同列の項目間は原則 `gap` を優先する。
- 内側の余白は `padding`、単独要素・文書フローの余白は適切な `margin-block-start/end` を使用してよい。
- `margin-bottom` の一律禁止を撤廃。**余白の所有者**が説明でき、二重計上が起きないことを優先する。
- sectionの縦paddingは `small/default/large` の3段階（案件themeで値変更可能）。
- sectionの横paddingをcontainerのガターと**二重に掛けない**。横幅と端余白はどの要素が持つか明確にする。
- Magic numberは、デザインで明確な意図があり既存tokenが合わない場合のみ使用。案件をまたいで同じ意味が現れたらtoken化を検討する。

## 7. Theme / Token Architecture（Figma ⇄ CSS）

### 7.1 3層構造

1. **Primitive**：neutral 50–950、base black/white、alpha black/white、space尺度、container尺度など。デザイナーが選ぶ材料。
2. **Semantic**：background/base、surface/default、foreground/muted、border/defaultなどUI上の役割。light/darkで参照先が変わる。
3. **Component / Local**：その案件・部品だけの例外。共通の役割を持つまでglobalへ昇格させない。

Figmaの表記 `colors/light/foreground/muted` → CSS `--foreground-muted` のように、**案件で1つの命名マップ**を使う。FigmaのVariable CollectionとCSSの階層が完全一致する必要はないが、対応関係を記録する。

### 7.2 CSSの推奨命名（本v16の共通規約）

- 色：`--background-base`, `--surface-default`, `--surface-strong`, `--foreground-default`, `--foreground-muted`, `--border-default` など。
- フォント：`--font-body`, `--font-latin`, `--font-accent`（font familyの役割）。
- spacing：`--space-1`, `--space-2`, ...。
- container：`--container-default`, `--container-narrow`, `--container-wide`, `--page-gutter`。
- section：`--section-py-small`, `--section-py-default`, `--section-py-large`。
- 必要なresponsive値は同じ変数名を `@media` で上書きする。
- 既存の動作するtoken名を不用意に機械変換しない。**新規案件の初期規約**として採用し、既存案件は段階的に移行する。

### 7.3 重複token・themeの管理

- 実値は `globals.css`（またはそれがimportする1つのthemeファイル）を正本にする。
- Figmaのsemantic tokenをCSSでもsemantic参照する。コンポーネントからprimitive色値を直接多用しない。
- 既存tokenへの1:1別名は原則増やさない。ただし「primitive→semantic」の意味的な抽象化と、テーマ切替のためのaliasは**必要な責務**として認める。
- 案件ごとにテーマを作り、共通の設計体系は維持しつつ**値だけ**変える。必要のないtoken群は無理に増やさない。
- light/darkはCSS変数の値を切り替え、コンポーネントにテーマ分岐を散らさない。
- `prefers-color-scheme` と手動の `data-theme` を併用する場合は、ユーザー指定優先のCSSカスケードを設計する。

### 7.4 Color primitives（添付Figmaの初期テーマ）

| Token                   | 値                                                     |
| ----------------------- | ------------------------------------------------------ |
| neutral/base/black      | `#000000`                                              |
| neutral/base/white      | `#FFFFFF`                                              |
| neutral/50,100,200,300  | `#FAFAFA`, `#F5F5F5`, `#E5E5E5`, `#D4D4D4`             |
| neutral/400,500,600,700 | `#A3A3A3`, `#737373`, `#525252`, `#404040`             |
| neutral/800,900,950     | `#262626`, `#171717`, `#0A0A0A`                        |
| alpha/black             | `#0A0A0A` を基準に 5,10,15,20,30,40,50,60,70,80,90,95% |
| alpha/white             | `#FFFFFF` を基準に同様の不透明度段階                   |

注：Figmaの `alpha/black` は純粋な `#000` ではなく `#0A0A0A` を基準としている。コード化する際に勝手に `rgba(0,0,0,...)` へ置換しない。色の合成結果は背景に依存する。

### 7.5 Semantic color mapping（添付Figmaの初期テーマ）

| 役割                        | Light                        | Dark                        |
| --------------------------- | ---------------------------- | --------------------------- |
| background/base             | white                        | neutral/950                 |
| surface/default             | neutral/100                  | neutral/900                 |
| surface/strong              | neutral/200                  | neutral/800                 |
| surface/invert              | neutral/950                  | neutral/50                  |
| surface/header              | white 70%                    | `#0A0A0A` 30%               |
| foreground/default          | neutral/950                  | neutral/50                  |
| foreground/muted            | alpha/black 70%              | alpha/white 70%             |
| foreground/subtle           | alpha/black 60%              | alpha/white 60%             |
| foreground/placeholder      | alpha/black 50%              | alpha/white 50%             |
| foreground/disable          | alpha/black 40%              | alpha/white 40%             |
| foreground/on-invert        | alpha/white 90%              | alpha/black 90%             |
| foreground/on-invert-muted  | alpha/white 70%              | alpha/black 70%             |
| foreground/on-invert-subtle | alpha/white 60%              | alpha/black 60%             |
| border/default              | alpha/black 15%              | alpha/white 20%             |
| border/strong               | alpha/black 30%              | alpha/white 40%             |
| border/on-invert            | alpha/white 30%              | alpha/black 15%             |
| border/on-invert-strong     | alpha/white 50%              | alpha/black 30%             |
| status/error                | error/natural/light/base     | error/natural/dark/base     |
| status/error-soft           | error/natural/light/soft     | error/natural/dark/soft     |
| status/on-error             | error/natural/light/on-error | error/natural/dark/on-error |

**色の一部は参照のみ**：添付画面ではstatus/errorの直接的なHEX値が確定できない。Figmaの参照先の実値を案件themeに転記する。勝手に色を補完しない。

#### 色の運用上の注意

- 背景との合成後のコントラストを検証する。特に40〜70% alphaの文字、透明なheader、on-invertを確認する。
- `placeholder` はラベルの代わりに使わない。
- `disable` はユーザー向け用語として曖昧なので、**既存Figma名は維持しつつ**新規命名は `disabled` を推奨。移行時は対応表を残す。
- `surface/invert` などの「反転」色は反転領域の背景を示す。文字との組み合わせをチェックする。
- focus ringはborderとは別tokenで定義し、色・太さ・背景との区別をQAする。

### 7.6 Color CSSサンプル（初期値の一部）

```css
:root {
  --neutral-50: #fafafa;
  --neutral-100: #f5f5f5;
  --neutral-200: #e5e5e5;
  --neutral-800: #262626;
  --neutral-900: #171717;
  --neutral-950: #0a0a0a;
  --base-white: #fff;
  --base-black: #000;
  --background-base: var(--base-white);
  --surface-default: var(--neutral-100);
  --surface-strong: var(--neutral-200);
  --surface-invert: var(--neutral-950);
  --foreground-default: var(--neutral-950);
  --foreground-muted: rgb(10 10 10 / 70%);
  --border-default: rgb(10 10 10 / 15%);
}
@media (prefers-color-scheme: dark) {
  :root:not([data-theme]) {
    --background-base: var(--neutral-950);
    --surface-default: var(--neutral-900);
    --surface-strong: var(--neutral-800);
    --surface-invert: var(--neutral-50);
    --foreground-default: var(--neutral-50);
    --foreground-muted: rgb(255 255 255 / 70%);
    --border-default: rgb(255 255 255 / 20%);
  }
}
:root[data-theme='light'] {
  color-scheme: light;
}
:root[data-theme='dark'] {
  color-scheme: dark;
  --background-base: var(--neutral-950);
  --surface-default: var(--neutral-900);
  --surface-strong: var(--neutral-800);
  --surface-invert: var(--neutral-50);
  --foreground-default: var(--neutral-50);
  --foreground-muted: rgb(255 255 255 / 70%);
  --border-default: rgb(255 255 255 / 20%);
}
```

**注意**：このサンプルは仕組みを示すための**抜粋**で、Figma全トークンの完全実装ではない。手動lightとOS darkの優先順位は上記の `:root:not([data-theme])` で制御するが、実際に全semantic tokenを同じ仕組みで定義すること。

## 8. Typography / Fonts（Figma同期）

### 8.1 Font family

案件ごとに次の役割を固定する。初期ポートフォリオ案は次の通り。

| 役割   | Figma             | 現在のfont      |
| ------ | ----------------- | --------------- |
| body   | `body`            | Noto Sans JP    |
| latin  | `latin`（英数字） | Inter           |
| accent | `accent`          | Shippori Mincho |

- 原則 `next/font` でセルフホスト・最適化する。利用可能なweight/subset、フォールバック、使用箇所を確認する。
- CSSは `--font-body`, `--font-latin`, `--font-accent` に集約する。
- 英数字をLatinへ切り替えるかどうかは、デザインと読みやすさで判断する。本文に入る数値・記号が混在するケースを確認する。
- accentは装飾的に使い、本文の読みやすさを犠牲にしない。

### 8.2 Foundation Text Styles（Figma Body Scale）

Figmaのワイヤー・スタイルテストに使う基礎尺度。上記3フォントで同じsize/line-heightのスタイルを用意する。

| Style     | font-size / line-height (px) |
| --------- | ---------------------------- |
| text-xs   | 12 / 20                      |
| text-sm   | 14 / 24                      |
| text-base | 16 / 28                      |
| text-lg   | 18 / 30                      |
| text-xl   | 20 / 32                      |
| text-2xl  | 24 / 38                      |
| text-3xl  | 30 / 44                      |
| text-4xl  | 36 / 52                      |
| text-5xl  | 48 / 60                      |
| text-6xl  | 60 / 68                      |
| text-7xl  | 72 / 80                      |
| text-8xl  | 96 / 104                     |
| text-9xl  | 128 / 136                    |
| text-10xl | 160 / 160                    |
| text-11xl | 192 / 192                    |
| text-12xl | 256 / 256                    |

重要：**scaleをそのまま16個すべてCSSクラスにする必要はない**。案件で使ったものをトークン／スタイルとして実装する。見出しのhタグは意味上の階層で選び、Text Styleで決めない。

### 8.3 案件用Custom Styles（Figmaの例）

Figmaでワイヤー完成後、PC/Mobileに応じた案件固有スタイルを定義する。

| Style      | PC参考サイズ/行高(px) |
| ---------- | --------------------- |
| heading-xl | 48 / 60               |
| heading-lg | 36 / 60               |
| heading-md | 30 / 44               |
| heading-sm | 24 / 44               |
| heading-xs | 20 / 32               |
| body-xl    | 20 / 32               |
| body-lg    | 18 / 30               |
| body-base  | 16 / 28               |
| body-sm    | 14 / 24               |
| body-xs    | 12 / 20               |
| display-xl | 256 / 256             |
| display-lg | 192 / 192             |
| display-md | 128 / 136             |
| display-sm | 96 / 104              |
| navigation | 14 / 24               |
| button     | 16 / 28               |

※添付画面に表示されるCustom Stylesの値を初期参考として記載。**PCとMobileの差分が画像から読み取れないため、レスポンシブ後の実数値はFigma変数を正本とする**。

### 8.4 FigmaからCSSへの反映ルール

- Foundation scaleは材料。`heading-*`, `body-*`, `display-*`, `navigation`, `button` は**案件の意味的なタイポグラフィ**。
- 案件で使うsemantic type roleを `--type-heading-xl-size` / `--type-heading-xl-leading` などとして登録するか、まとまったコンポーネントstyleとして管理する。採用方法は**案件内で統一**。
- FigmaのPC/Mobile変数切替をCSSでは `@media` で同一custom property名に別値として反映する。
- Figmaで流体的に変わるデザインがある場合にのみ `clamp()` を検討する。2つのモードからすべてを機械的にclamp化しない。
- font-sizeだけでなく line-height、letter-spacing、font-weight を同時に検証する。
- `rem` と `px` の選択はズームとユーザー設定に配慮する。一般の文字サイズには `rem` が扱いやすい。

### 8.5 実装例

```css
:root {
  --type-body-base-size: 1rem;
  --type-body-base-leading: 1.75;
  --type-heading-xl-size: 3rem;
  --type-heading-xl-leading: 1.25;
}
@media (max-width: 47.999rem) {
  :root {
    --type-heading-xl-size: 2.25rem; /* 仮：Figmaのmobile確定値に置換 */
    --type-heading-xl-leading: 1.35; /* 仮：Figmaのmobile確定値に置換 */
  }
}
.heading {
  font-size: var(--type-heading-xl-size);
  line-height: var(--type-heading-xl-leading);
}
.body {
  font-size: var(--type-body-base-size);
  line-height: var(--type-body-base-leading);
}
```

モバイルのheading値は**説明用の仮値**であり、ユーザーのFigmaがその値と確定したとは扱わない。

## 9. Space / Container / Section Theme（Figma同期）

### 9.1 Space scale

Figmaの `space` は以下の値を共有し、CSSの `--space-*` と一致させる。

| Step |  px | Step |  px |
| ---- | --: | ---- | --: |
| 1    |   4 | 2    |   8 |
| 3    |  12 | 4    |  16 |
| 5    |  20 | 6    |  24 |
| 8    |  32 | 10   |  40 |
| 12   |  48 | 14   |  56 |
| 16   |  64 | 20   |  80 |
| 24   |  96 | 28   | 112 |
| 32   | 128 | 36   | 144 |
| 40   | 160 |      |     |

- Figmaの `space/8` は32pxであり、CSSの `--space-8` も32pxとする。
- `--space-7` 等の未使用stepを追加する必要はない。
- 構造に意味のある例外値（1px borderなど）は許容する。

### 9.2 Container scale

| Step    |     幅(px) |
| ------- | ---------: |
| 3xs     |        256 |
| 2xs     |        288 |
| xs      |        320 |
| sm      |        384 |
| md      |        448 |
| lg      |        512 |
| xl      |        576 |
| 2xl     |        672 |
| 3xl     |        768 |
| 4xl     |        896 |
| 5xl     |       1024 |
| 6xl     |       1152 |
| 7xl     |       1280 |
| default | 5xl (1024) |
| narrow  |  4xl (896) |
| wide    | 6xl (1152) |

**重要**：v15では `--container-wide` などの実値が別定義だった可能性がある。今後新規案件で採用する場合は、Figma `default=1024`, `narrow=896`, `wide=1152` を正本として反映する。既存案件の実値は `globals.css` を先に確認する。

### 9.3 Section / gutter theme（添付の初期モード値）

| Token                      | Desktop | Mobile |
| -------------------------- | ------: | -----: |
| section px large           |   272px |   32px |
| section px default         |   208px |   32px |
| section px small           |   144px |   32px |
| page gutter                |    48px |   32px |
| section py large           |   160px |   96px |
| section py default         |   128px |   80px |
| section py small           |    96px |   64px |
| column                     |      12 |      4 |
| column gutter              |    20px |   12px |
| frame width (Figma frame)  |  1440px |  390px |
| frame height (Figma frame) |  1024px |  844px |

**注意：`section px` と `page gutter` の関係**。添付Figmaでは別tokenだが、両方を同一要素に適用すると左右余白が二重計上される。用途を明確に分ける。

- `page gutter`：viewport端からcontainer内コンテンツまでの最小距離。
- `section px`：Figmaで意図的に設定したセクション固有の**内側余白**（構図・full bleedのインセットなど）。幅制御を行う`container`と自動的には合算しない。
- 初期の `section px default=208px` は1440幅の中央1024幅の左右余白と一致しているが、**これはコンテナ幅によって自然に生じる余白**として実現できる。208pxのsection paddingとして重ねない。
- PCの `section px large=272px / small=144px` は、それぞれ幅896/1152を中央に置いた際の余白と一致する（1440px前提）。実装では**containerNarrow / containerWideを選択**し、section pxを重ねずに再現するのが原則。
- Mobileの32pxは `page gutter=32px` と同値。`section px` は独立して合算しない。
- **Desktop/Mobileのsection px値は、container幅の選択を視覚化するFigma上のガイドとして解釈するのが合理的**。案件で独立したpaddingとして使っている場合はFigma上の使用状況を確認し、用途を分けて実装する。

### 9.4 Section pyとコンテナの実装例（mobile-first）

```css
:root {
  --space-8: 32px;
  --space-12: 48px;
  --space-16: 64px;
  --space-20: 80px;
  --space-24: 96px;
  --space-32: 128px;
  --space-40: 160px;
  --page-gutter: var(--space-8);
  --section-py-small: var(--space-16);
  --section-py-default: var(--space-20);
  --section-py-large: var(--space-24);
}
@media (min-width: 64rem) {
  :root {
    --page-gutter: var(--space-12);
    --section-py-small: var(--space-24);
    --section-py-default: var(--space-32);
    --section-py-large: var(--space-40);
  }
}
.container {
  width: min(var(--container-default), calc(100% - 2 * var(--page-gutter)));
  margin-inline: auto;
}
.section {
  padding-block: var(--section-py-default);
}
.sectionCompact {
  padding-block: var(--section-py-small);
}
.sectionSpacious {
  padding-block: var(--section-py-large);
}
```

- Mobile/Desktopの**切替幅 `lg=1024px` は実装例の仮採用**。Figmaのモード切替幅が判明していればその値で統一する。Breakpoint自体は固定しても、モード切替の仕組みは案件次第。
- すべてのsectionにglobal `section` classを付ける必要はない。CSS Modules内で `padding-block: var(--section-py-default)` を使ってもよい。
- `sectionCompact`/`sectionSpacious`は追加のDOMではなく**必要な時だけ**使用するクラス例。
- Figma上で `section px` を単なるcontainerの見た目の左右差として使っている場合は、実装用の `--section-px-*` を新設しなくてもよい。

## 10. Accessibility / Interaction（公開案件の基本品質）

- WCAG 2.2 AAを原則の確認目標にする。ただし適合宣言は実測・監査なしに行わない。
- 色のコントラストは背景との**実際の合成結果**で判断する。文字・UIの基準を満たすよう調整する。
- 操作可能な要素はキーボードで到達・操作できる。フォーカス表示を削除しない。
- 見出し階層、ランドマーク、`ul/ol`、`label`、`alt`、ボタン名、エラー表示は意味に沿って実装する。
- リンクは移動、ボタンは操作。クリック可能な `div` を安易に作らない。
- `aria-label` は可視ラベルが不足するときに限定し、アクセシブルネームと可視表示を一致させる。
- toggle buttonには適切な `aria-pressed`、開閉UIには `aria-expanded` など、コントロールに応じた状態を表す。
- Hoverのみで情報を伝えない。タッチとキーボードの操作経路も維持する。
- `:focus-visible` を基本に、見やすいfocus styleを定義する。
- 無効状態・ローディングは見た目だけでなく操作可否や状態を実装する。
- リフロー、文字拡大、ピンチズームで重要な内容が欠けないことを確認する。
- reduced-motionでは不要な視覚運動を除き、情報と操作を静的に成立させる。
- チェックは自動テスト＋手動テストを併用する。Lighthouseだけで「WCAG適合」とは言わない。

## 11. Motion / Viewport / Performance

### motionの分類

- **通常UI motion**：hover transitionや小さなfade。操作性が主目的。reduced-motion配慮を行う。
- **重いdesktop演出**：pin, scrub, horizontal scroll, fullscreen reveal等。レイアウト幅、hover/pointer capability、reduced-motionを合わせて有効化する。
- 「タッチ端末だからすべてのtransition禁止」「デスクトップだから必ずGSAP」にはしない。

### Full-height

- `100vh` 一択にせず `svh`/`dvh`/`vh` の挙動を目的に応じて選ぶ。
- 画面表示時に安定した高さが必要なら `svh`、動的なviewport追従が必要なら `dvh` を検討する。
- ページ全体の `overscroll-behavior-y: none` 等は既定にせず、必要なUIへ局所化する。

### Performance

- `next/image` の用途や画像サイズ、LCP画像の優先読込、CLSの発生を確認する。
- `next/font` のweight/subsetを実際に使う範囲に限定する。
- 不要なクライアントJSやライブラリを増やさない。
- `will-change` は恒久指定しない。アニメーション期間など明確な対象でのみ利用する。
- 固定の測定数値を未検証のまま「達成済」と扱わない。必要な指標は実測する。

## 12. QA・案件開始／引渡しチェック

### 着手前

1. Figmaのcolors、font family、typography、space、container、section theme、breakpointsを確認。
2. `globals.css` に案件で使うtokenを登録。FigmaとCSSの対応表を確認。
3. section横余白（containerとsection px）の重複がないか確認。
4. semantic HTML、コンポーネントの境界、Server/Client境界を確認。
5. breakpointの中間幅とmotion代替UIを設計。

### 実装後

1. PC（Figma 1440幅）・Mobile（390幅）だけでなく、320/640/768/1024/1280/1536px付近も確認。
2. 実機で横スクロール・文字折返し・操作面積・タッチ・フォーカスを確認。
3. 標準コントラスト、reduced motion、200%拡大・リフローを確認。
4. 不要なDOM wrapper、未使用token、不要なClient Componentを整理。
5. console/error、フォーム、リンク、404、画像alt、metadata、表示速度を確認。
6. Figmaと差分がある場合は、**意図したWeb上の調整**なのかを明示する。

---

# Part 3. Current Project Rules — GSAP Playground

## 1. プロジェクト概要

現在進めているのは **Next.js + GSAP Playground** です。  
GSAP の実験ページを増やしながら、後から見返しても分かりやすく、保守しやすく、必要に応じてポートフォリオにも転用できる構成を保つことを目的とします。

このプロジェクトは単なる学習用サンプル置き場ではなく、今後の自分の実装基準を整理し、実案件へ横展開するための基準プロジェクトとして扱います。

## 2. ディレクトリ運用

### app 配下

公開中、または Home に載せる実験だけを `app/experiments` に置く。

```txt
app/
  experiments/
    horizontal-scroll/
    section-switch-layout/
    vertical-card-flow/
    parallax-layout/
```

### archive 配下

今は使わないが残しておきたいもの、没案、試作段階のものは `archive` に移す。

```txt
archive/
  experiments/
    old-scrub-layout/
    trial-01/
```

### 基本ルール

- `app` の中 = 現在見せるもの
- `archive` の中 = 保管用
- 完全に不要になったものは削除し、必要に応じて Git 履歴で追う

## 3. 命名ルール

### フォルダ名 / href

フォルダ名や URL は、内容ではなく **構造と挙動** で命名する。

推奨例:

- `horizontal-scroll`
- `section-switch-layout`
- `vertical-card-flow`
- `parallax-layout`

### タイトル

Home で認識しやすいよう、タイトルも内容依存を避ける。

推奨例:

- `Horizontal Scroll`
- `Section Switch Layout`
- `Vertical Card Flow`
- `Parallax Layout`

### 説明文

説明文は「何の内容か」ではなく、「どういう構造と動きか」を記述する。

推奨例:

- `Pinned horizontal layout with scrubbed panel translation`
- `Pinned content layout with state-based section switching and progress indicator`
- `Pinned card layout with vertical progress sync and scrubbed inner flow`
- `Full-bleed, split, and inset media layouts with scrubbed image parallax`

## 4. Registry / Data 配置

### experiments registry

Home 用メタデータは `app/experiments/_registry/experiments.ts` に集約する。

ここに置くもの:

- `title`
- `description`
- `href`
- `tags`

ここに置かないもの:

- 実験ページ固有の JSX
- 各ページ固有の step データ本文
- 長いロジック

### ページ専用データ

そのページ専用のデータは、そのページのフォルダに同居させる。

```txt
app/experiments/section-switch-layout/
  page.tsx
  page.module.css
  steps.tsx
```

### ルール

- 専用のものは同じフォルダ
- 共有するものだけ共通化する
- 画像だけを切り出す場合は `images.ts`
- セクション全体データなら `sections.ts`

## 5. experiments ページの基本構造

experiments の子ページでは、ページ全体が 1 本の独立した実験として成立する場合、最外層に `article` を使ってよい。  
そのうえで、内部は `header / section / footer` のように意味ある区画へ分ける。

ただし、すべてのページで機械的に `article` を使うのではなく、ページ全体の独立性に応じて判断する。  
通常の区画ページとして扱う方が自然な場合は `section` を使ってよい。

## 6. GSAP / ScrollTrigger 実装方針

### GSAP は `useGSAP` に統一する

GSAP 実装は原則 `useGSAP` を使う。  
cleanup を統一しやすく、`scope` によって DOM 探索範囲を限定しやすいため。

### DOM 取得は root 配下に限定する

避ける書き方:

```ts
document.querySelector(...)
```

推奨する書き方:

```ts
const root = rootRef.current;
root?.querySelector(...);
gsap.utils.toArray(selector, root);
gsap.utils.selector(root);
```

### cleanup

GSAP / ScrollTrigger / ticker / listener は、`useGSAP` または effect の `return` で必ず cleanup する。

### ScrollTrigger の使い分け

#### `gsap.to` / `gsap.fromTo`

アニメーション自体が主役のときに使う。

用途:

- parallax
- fade
- 単体要素の reveal

#### `ScrollTrigger.create`

監視や状態管理が主役のときに使う。

用途:

- pin
- progress 監視
- dataset 更新
- state switch

#### `timeline + scrollTrigger`

複数演出を一本の流れで管理したいときに使う。

用途:

- 横スクロール
- 連続演出
- 一連のモーション制御

### Desktop Motion Gating の適用（重いスクロール演出）

pin / scrub / fullscreen reveal / horizontal translation のような PC 専用演出は、`Desktop Motion Gating` の条件に従って ON / OFF を判定する。

- CSS は原則 shared breakpoint で構造を切り替え、必要ならコンテンツ固有の切替幅を使う
- JS は `MEDIA_QUERIES.desktopMotion` で desktop 専用演出を有効化する
- mobile / tablet では静的レイアウトとして成立させる

### 実装整理ルール

- hook 化は必要性が明確になるまで行わない
- まずは同一ファイル内で小関数に分けて責務を整理する
- 定数は意味のある名前でファイル上部に置く
- 描画・進捗計算・active state 更新・end 計算を読み分けられる構造にする

## 7. Lenis / Scroll 管理

### Lenis は Provider で一元管理する

`LenisProvider` に次を集約する。

- Lenis 初期化 / destroy
- GSAP ticker 連携
- `ScrollTrigger.update` 連携
- 必要と確認された場合のみ route change 時の scroll 調整
- `ScrollTrigger.config(...)`
- 端末特性に応じた Lenis ON / OFF 判定

### グローバル設定はページごとに書かない

例:

- `ScrollTrigger.config({ ignoreMobileResize: true })`

こうした設定は Provider 側でまとめて管理する。

### Lenis の ON / OFF 方針（Playground で有効化する場合）

- `prefers-reduced-motion: reduce` → OFF
- `pointer: coarse` かつ `hover: none` → OFF
- それ以外の desktop / laptop 環境 → ON

### scroll restoration 方針（v16 改訂）

- Next.js / ブラウザの標準動作を先に検証し、原則はこれを優先する。
- Lenis / ScrollTrigger の有効化・解除や、ルート遷移に伴う不整合が**再現**した場合のみ補正する。
- `window.scrollTo` と `lenis.scrollTo`、`scrollTop` などを無条件に重複実行しない。
- ScrollTrigger の計測が変わる場合に限り、適切なタイミングで `ScrollTrigger.refresh()` を呼ぶ。
- スクロール位置保持（戻る／進む、アンカー移動、フォーカス）を壊さないことを確認する。

### Lenis と Desktop Motion の整合

Lenis の ON / OFF も、原則として Desktop Motion Gating と矛盾しない条件で運用する。  
PC 専用の重いスクロール演出を使わない環境では、native scroll を優先する。

### Playground 固有の overscroll 制御

`overscroll-behavior-y: none;` のようなスクロール抑制は、案件汎用の `globals.css` には置かない。  
GSAP Playground で必要な場合のみ、Playground 側の layout / page / scroll 管理層に閉じて指定する。

## 8. Parallax 実装ルール

parallax では trigger と target を分けて考える。

- trigger = `.media`
- target = `.mediaImage`

動きの強さは `data-depth` で管理する。

- `1.0` = 標準
- `1 未満` = 弱め
- `1 より大きい` = 強め

Desktop Motion Gating に該当しない環境では、parallax の transform をリセットし、静的表示に戻す。

## 9. Home ページ運用

Home は実験ページの一覧 UI として扱う。  
そのため、ScrollTrigger による重い演出よりも、一覧としての軽さ、可読性、絞り込みやすさを優先する。

### Home で優先すること

- 一覧性
- 可読性
- 絞り込みやすさ
- 軽さ
- 実験追加のしやすさ

### アニメーション方針

Home のカード一覧では、基本的に `ScrollTrigger.batch()` を使わない。  
初回表示やフィルタ切り替えは、`gsap.set` + `gsap.to` のみで軽く見せる。

### 現時点の基準

- `autoAlpha: 0 -> 1`
- `y: 18 -> 0`
- `duration: 0.65`
- `stagger: 0.06`
- `ease: 'power2.out'`

### reduced motion

`prefers-reduced-motion: reduce` の端末では一覧アニメーションを即表示に切り替える。

### 幅とグリッド

Home の幅は global の `container` 系 class で制御し、カードグリッドには `.list` など用途に合うローカルクラスを使う。  
幅の token 名・値は案件の `globals.css` を正とする。

カードグリッド基準:

- SP: 1 列
- `48rem` 以上: 2 列
- `64rem` 以上: 3 列

### Empty State

タグに紐づく項目が 0 件のときは、カード風に強く見せない。  
border や background を強く付けず、補足テキストとして控えめに見せる。  
横幅は `56ch` 前後に抑える。

### 実装補足

- `EXPERIMENTS.filter(...)` 程度の軽い計算には慣習的に `useMemo` を使わない
- tag hover のような局所調整値は local custom property でよい
- tag / card / back button のように複数ファイルで繰り返す interaction 値のみ global token 化を検討する

## 10. Playground の考え方

このプロジェクトは実験サイトであるため、何でも共通データ化することを目的にしない。

### 外に出す判断基準

- 画像だけ → `images.ts`
- 各ページ専用の長い本文 → そのページ専用ファイル
- Home 用メタデータ → `_registry/experiments.ts`
- 軽い固定文言 → `page.tsx` 直置きでも可

### 原則

構造として共通化すべきものと、ページ固有の文脈として残すべきものを分けて整理する。

### steps / page専用データの扱い

- ページ専用の `steps.tsx` は、そのページフォルダ内に同居させてよい
- 完全な純データ化を目的にしない
- `ReactNode` を使う柔軟性は許容する
- ただし、本文の見た目統一が必要な場合は `StepParagraph` / `StepNote` のような小さな presentational component を使う

---

---

# Appendix. Rulebook Update Policy

## 改訂と運用

1. 古いルールと新しいルールが競合したら**新規則に統一**し、同じ章に両論を残さない。
2. 本文は「今すぐ使う判断基準」。未検証の試行は別メモに保持し、確定してから反映。
3. 複数案件に共通する内容はPart 1/2、GSAP Playgroundなどの案件専用設定はPart 3に記す。
4. Figmaの値とCSS値は各ツールで管理する。ルールブックの表は**2026-11-20時点の初期値・変換仕様**であり、進行中の案件の正本はFigmaとCSS。
5. 実質的な方針変更時はversionを上げ、更新履歴を残す。
6. デザイン変数が更新されても、方針が同じならv16全体を書き直す必要はない。

## v16への主な改訂履歴（2026-11-20）

- `container > inner` の必須形を廃止し、役割名・最小DOMを優先する規約に変更。
- `outer`/`wrapper`を全幅／非全幅で分ける独自分類を採用せず、具体的な役割名を優先。
- Figmaテーマ（色・タイポ・space・container・section）の初期値とCSSとの対応を追加。
- Figma breakpoint `sm/md/lg/xl/2xl = 640/768/1024/1280/1536` に更新。
- clampの義務化、固定breakpointだけで構造変更、margin-bottom原則禁止を緩和。
- CSS Modules / HTMLセマンティクス / full-width wrapperの実例を統合。
- Client boundary、WCAG目標、アクセシビリティ・QAを補強。
- 重いGSAP motionと通常UI motionを分け、scroll resetは標準動作優先に改訂。
- v15のPlayground固有運用はPart 3として継承し、矛盾部分のみ調整。

## 参考：一次資料

- HTML Living Standard: https://html.spec.whatwg.org/
- MDN HTML: https://developer.mozilla.org/en-US/docs/Web/HTML
- MDN CSS Container Queries: https://developer.mozilla.org/en-US/docs/Web/CSS/CSS_containment/Container_queries
- Next.js App Router / Server and Client Components: https://nextjs.org/docs/app/getting-started/server-and-client-components
- Next.js Fonts: https://nextjs.org/docs/app/getting-started/fonts
- WCAG 2.2: https://www.w3.org/TR/WCAG22/
- CSS Modules: https://github.com/css-modules/css-modules
- GSAP React useGSAP: https://gsap.com/resources/React/

> この資料は特定フレームワークやshadcnの公式規約そのものではない。Figmaの変数セットを**案件のデザインシステム**として実装するための、独自の一貫した作業規約である。
