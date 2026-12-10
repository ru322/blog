# 記事管理
```
# build
node scripts/build.ts
```

## build.ts
- src/contents/<article-name>/index.md を読み込み
  - mdをhtmlに変換してsrc/generated/<article-name>/index.htmlに書き込み
  - contents下のindexをsrc/generated/contents.tomlに生成
- src/contents/<article-name>/\*.png|\*.jpg|*.jpeg|\*.gif|\*.svg を src/generated/<article-name>/ にコピー(必要なら画質を落とす)

## index.md
- 記事のメタデータを記述する
```
---
title: 'Linuxでサクラエディタを使おう'
description: 'Linuxでサクラエディタを使うと謎の背徳感をおぼえます'
date: '2025-04-03'
tags: [サクラエディタ, Linux, Wine]
visibility: public | chirashinoura | private
---
```

## contents.toml
- 記事のメタデータをまとめたもの
- 自動生成
```toml
[[articles]]
id = "sakura_wine"
title = "Linuxでサクラエディタを使おう"
description = "Linuxでサクラエディタを使うと謎の背徳感をおぼえます"
date = "2025-04-03"
tags = ["サクラエディタ", "Linux", "Wine"]
visibility = "public"
```