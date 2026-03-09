---
title: 'Linuxでサクラエディタを使おう'
description: 'Linuxでサクラエディタを使うと謎の背徳感をおぼえます'
date: '2025-04-03'
tags: [サクラエディタ, Linux, Wine]
---

# Linuxでサクラエディタを使おう！
なにか記事がないとさみしいのでNotionを漁ってたらでてきたのを貼っておきます。間違ってたらごめんなさい。
あと現状Markdownに対してCSSが適用されていないので非常に見づらいです。


# wineのインストール

基本的には次を参照
https://gitlab.winehq.org/wine/wine/-/wikis/Debian-Ubuntu

このままだと文字化けしてしまうので

``` Bash
sudo apt install winetricks
winetricks
---以降gui
select the default wineprefix
install a font
cjfonts
---
```
とする。

# サクラエディタのインストール

公式からexeファイルをダウンロード。ダブルクリックしてインストール
このままだと毎回深い階層を潜って起動しないといけないので

```
vim ~/bin/sakura
```
で
```
#!/bin/bash
wine "<実行ファイルのパス>"
```
と記述したファイルを作成する。
このままだと実行権限がないので
```
chmod +x ~/bin/sakura
```

これで~/bin/sakuraへのパスが通っていないときは
~/.bashrcに次を付け足す

```
PATH="$PATH:~/bin"
```

そしたら再起動or

```
source ~/.bashrc
```