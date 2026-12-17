# Portfolio ｜ Figma と CSS の対応

2026-12-16 ｜ v17

## 参照順

デザイン意図は最新Figma、実装値は styles/tokens.css と typography.css、個別の例外は project-rules.md に記録する。今回のJSONは旧版。修正済みのスペルは戻さない。

| Figma | CSS | 運用 |
|---|---|---|
| background | --color-background | 本文面。ライトは白、ダークは #0a0a0a |
| surface-default | --color-surface-default | 本文面と区別する面 |
| surface-invert | --color-surface-invert | CTA・Footer |
| foreground-on-invert | --color-foreground-on-invert | 反転面の文字 |
| border-on-invert | --color-border-on-invert | 反転面の罫線 |
| space/8 | --space-8 | 2rem |
| page gutter | --page-gutter | 48rem未満は32px、それ以上は48px |
| section py small / default / large | --section-padding-sm / md / lg | 64〜96、80〜128、96〜160px |

## 余白の決め方

コンテナ幅は min(最大幅, 親幅 − 2 × ガター)。最大幅は narrow 896、標準 1024、wide 1152、ultra 1280px。親が画面幅の場合、1440pxで標準の左右は208px、wideは144px。1000pxでは両方とも48px。390pxでは両方とも32px。section pxを重ねない。基準は1rem = 16px。

## タイポグラフィ

現状は行高を単位なしの --leading-none / tight / normal / relaxed（1 / 1.25 / 1.6 / 1.8）から選ぶ。文字幅や改行に差が出る場合は先にフォント、太さ、字間、幅を確認する。

| スタイル | PC デザイン→実装 | MB デザイン→実装 |
|---|---|---|
| bodyBase | 16/28 → 16/28.8 | 14/24 → 14/25.2 |
| bodyXl | 20/32 → 20/36 | 14/24 → 14/25.2 |
| displayLg | 192/192 → 192/192 | 96/104 → 96/96 |

実装値は旧JSONとの比較。見た目を維持するため今回は既存の比率を継続。厳密な一致が必要な場合だけ typography.css の該当クラスに line-height: calc(28 / 16) などを一度定義する。別の部品でも同じ意味で使う段階で共通変数にする。本文に固定pxの行高を配らない。Conceptの本文は現行のbody継承。bodyBaseを付けるとMBで16pxから14pxになるため自動で変更しない。

## 更新時の確認

1. Figmaの変更箇所をトークン名・役割・モードで比較する。
2. 同じ役割は共通CSSだけを変更。画像ごとの台紙色、位置合わせの数値は部品やデータに残す。
3. ライトとダーク、390・768・1024・1440px、文字拡大で背景、行数、次のセクションの開始位置を比較する。
