# Chiaki Frontend Rulebook v17

2026-12-16 ｜ Next.js App Router・TypeScript・CSS Modules

全案件共通の判断基準。案件固有の決定は project-rules.md、Figmaとの対応は design-system.md、適用状況は handoff.md を参照する。v16のGSAP Playground専用規約は旧版に残し、この案件には適用しない。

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
- `list`、`content` など、具体的な役割を持つ要素がレイアウトを担当できる場合は、`inner` を別途追加する必要はない。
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
| `list`, `item`（工程）                           | 順序のある工程は ol / li                 |
| `media`, `image`, `caption`               | メディアの役割                                           |
| `inner`                                   | 他に的確な役割名がない内部レイアウト領域                 |
| `wrapper`, `imageWrapper`, `stepsWrapper` | **必要な場合のみ**装飾・クリッピング・位置調整の補助     |
| `outer`                                   | 必須の共通階層としては採用しない。局所的に明確なら利用可 |

**命名とHTML要素は独立**：`ol className={styles.inner}` も仕様上可能。ただし、役割を伝える `list` を通常は優先する。`wrapper` と `outer` を「全幅／非全幅」で機械的に分けない。

### 実例A：Foundations（2カラム＋3項目）

```tsx
<section className={styles.section} aria-labelledby='foundations-title'>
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
<section className={styles.section} aria-labelledby='process-title'>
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
  border-block: 1px solid var(--color-border-default);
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
  --container: 1024px;
  --container-narrow: 896px;
  --container-wide: 1152px;
  --page-gutter: 48px;
}
.container {
  width: min(var(--container), calc(100% - 2 * var(--page-gutter)));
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
- 原則はdesktop-first。PCを通常宣言とし、狭くなる順に `@media (width < …)` を書く。モバイル中心の案件は開始時に方針を変更してよい。Figma Desktop/Mobileデザインは中間幅も検証する。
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


## 7. 共通CSSと案件テーマ

実値は styles/tokens.css、文字スタイルは typography.css、横幅・セクション余白は layout.css に集約する。具体的な対応表は design-system.md に置く。

- 色は --color-background、--color-surface-*、--color-foreground-*、--color-border-*、--color-error など役割で選ぶ。テーマで切り替える色に固定値のフォールバックを置かない。
- 任意の局所設定には既定値を使える。ブランド画像の台紙色などコンテンツ固有の値はデータ側で持つ。
- CSSの記述順は **ローカル変数 → 位置・重なり → Flex/Grid → 寸法・余白・overflow → 文字 → 色・背景・境界 → 操作 → アニメーション**。用途の切れ目で空行を入れる。上書き順が必要な宣言は順序を保つ。
- section はHTMLの区分。共通クラスは余白の指定。上下が標準なら section、大・小なら sectionLarge / sectionSmall。隣の領域が余白を担当する場合は片側のみ。module の .section と global の .section は別のクラス。
- 親子で同じ余白を足さない。余白だけを目的に作った包みは既存要素の margin-block-start で同じ配置・操作領域が保てる場合に外す。
- display は大型の装飾文字。見切れを許す場合も意味のある情報は別途読めるようにする。intro は導入のまとまり。

## 8. CMSと型

取得・検証・表示順・表示上限の決定はサーバーで行う。CMS固有のレスポンスを画面用の型に変換する。未公開・欠損・重複IDを処理し、URLと画像の配信元を確認する。クライアントには描画に必要な値だけを渡す。0件、1件、上限、上限超過、長文で確認する。

移動はリンク、操作はbutton。hrefの有無でPropsを分岐し、リンクのdisabledやbuttonのtargetなど無効な組み合わせを型で除外する。型とJSXの両方を変更する。

## 9. 入力方法と演出

- TabとShift+Tabで順番に移動し、フォーカスが覆われず位置が分かること。リンクはEnter、ボタンはEnterとSpaceで確認。マウスなしの初回訪問でも操作できること。
- ホバーで画像が出るなら、フォーカス時は静止画、タッチでは常設画像など同じ情報に届く手段を作る。追従演出中も操作対象はフォーカス可能に保つ。装飾用の複製は読み上げ対象から外す。
- 画面幅と入力能力は独立に判定する。動きを減らす設定では静的に完結させる。固定領域が画面より高い場合は通常配置に戻す。
- ポインター静止中のスクロール、戻る操作、画面回転、フォント読込、境界をまたぐリサイズを確認する。座標判定は共有し、DOM更新やスクロールのあるフレームにまとめる。
- GSAPはuseGSAPで範囲を限定。外部のイベント、observer、ticker、遅延作成したTweenも解除する。性能改善は同じ端末・条件で計測する。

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
2. `tokens.css` に案件で使うtokenを登録。FigmaとCSSの対応表を確認。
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

