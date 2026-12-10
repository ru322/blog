---
title: 'OpenCodeにPCを破壊されないために'
description: 'OpenCodeをbwrapで隔離しよう!'
date: '2026-12-11'
tags: ['OpenCode', 'bwrap', 'Linux']
math: false
---
[農工大アドベントカレンダー2026](https://qiita.com/advent-calendar/2026/tuat) 11日目の記事です。
実はこの記事を書くよりもブログの改修にかけた時間のほうが圧倒的に長かったり。

# tl;dr
- OpenCodeはsandbox化されていないので、PCを破壊される可能性がある
- (Linuxなら)bwrapを使うことで、OpenCodeを隔離して安全に実行できる

ということをお手元のChatGPTなりGeminiなりClaudeに聞いてください。

以上































# 蛇足 
流石に雑すぎて怒られそうなので補足
CodexやAntigravityではデフォルトでサンドボックス内で実行するようになっているのですが、OpenCodeには隔離というシステムが備わっていません。Claude Codeではデフォルトで有効になってこそいませんがオプトイン方式なだけなのですぐに有効化できます。
そのくせOpenCodeにはワーキングディレクトリとかいう概念が薄いので縦横無尽にあなたのパソコンを駆け巡ります。

bwrap(bubblewrap)を使用するとサンドボックス環境をつくれます。
bwrapはCodexとかには元々組み込まれているのであまり意識する必要はありません。
これを自前でOpenCodeに適用してしまえばいいんです。


つまり次のように実行すればいいんですね。
(あくまで例示なのでこのままだと動かないよ！)
ラッパースクリプトとか作っておくと便利だと思います。

```sh
bwrap \
    --ro-bind / / \                 # OS全体を基本読み取り専用に
    --dev /dev --proc /proc \       # 最低限の仮想FSだけ用意
    --tmpfs /tmp \                  # 一時領域は隔離された空のtmpfs
    --tmpfs /mnt \                  # NASなどの外部マウントを隠す
    --tmpfs "$HOME/.ssh" \          # 鍵や機密ディレクトリを空で上書きして隠す
    --bind "$PWD" "$PWD" \          # 今の作業ディレクトリだけ読み書き可に
    --chdir "$PWD" \
    --unshare-pid --unshare-ipc \   # ホストのプロセスやIPCを見えなくする
    --cap-drop ALL \                # 特権をすべて落とす
    --die-with-parent \             # 親が死んだら道連れで終了
    -- opencode --standalone
```

私はmacを持ってないので知らないのですが、macosではSeatbeltというのがあるらしいです。

あと富豪な方は[都度VMを立てて全権限を与えたエージェントを走らせる](https://qiita.com/SUGAWA197203/items/62e92fbae6be7630efcb)のが良いのではないでしょうか。
私はRAMが16,32GBだったりSSD1TB程度のプロレタリアマシンなので……
