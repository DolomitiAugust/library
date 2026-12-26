# 分镜书架 · iPhone Safari 复测

测试对象是 [GitHub Pages 在线书架](https://dolomitiaugust.github.io/library/)。以下记录来自 iOS 26.2 模拟器中的 Safari。截图保留系统工具栏，横屏方向以截图的方向标记为准。

## 连续翻页

[第一轮测试](https://github.com/DolomitiAugust/library/actions/runs/51890417950) 中，iPhone 17 横屏滑动后停留在第 4 镜，竖屏连续滑动能翻页。此后发布了 [c860830](https://github.com/DolomitiAugust/library/commit/c860830)，保留看图框，预载相邻画面。收起笔记和转动手机都沿用当前镜号。

[复测录屏和截图](https://github.com/DolomitiAugust/library/actions/runs/51891433803) 中，iPhone 16 竖屏从第 1 镜连续翻到第 4 镜。左横屏滑到第 5 镜，再往回滑到第 4 镜。随后切换笔记，转向另一侧，点下一镜回到第 5 镜。iPhone 16e 加载新版后也完成了第 4、5 镜的往返。

| 作品 | 复核画面 |
| --- | --- |
| 呼吸 | [竖屏第 1 镜](16-04-first.png) · [横屏第 5 镜](16-08-turn.png) · [滑回第 4 镜](16-09-back.png) |
| 与罗摩相会 | [横屏第 2 镜](16-21-rama-wide.png) · [横屏第 3 镜](16-22-rama-wide-next.png) |
| 沙丘 | [横屏第 2 幅](16-24-dune-next.png) · [竖屏第 3 幅](16-26-dune-turn.png) |

## 正文与返回

在 iPhone 16e 上对照《商人和炼金术士之门》[滚动后](16e-16-scroll.png)和[转回竖屏](16e-18-return.png)两张截图，正文停在同一段附近。iPhone 16 有一次从第 5 镜退回列表时回到了篇首。[c4bb3de](https://github.com/DolomitiAugust/library/commit/c4bb3de) 增加了浏览器恢复滚动位置后的校正，并调整小高度横屏书架。

## iPhone 17 最终复测

[测试运行记录](https://github.com/DolomitiAugust/library/actions/runs/51892898256) · iOS 26.2 · Safari

- [横屏书架](17-02-wide.png)的三本书封面完整可见。
- 横屏滑动依次显示[第 4 镜](17-07-rotate.png)、[第 5 镜](17-08-turn.png)、[第 4 镜](17-09-back.png)，控件在可视区域内。
- 点击下一镜、转回竖屏后显示[第 5 镜](17-13-upright.png)，[退出单镜](17-14-return.png)后第 5 镜仍在屏幕中间。
- [滚动后](17-16-scroll.png)切到[横屏](17-17-reading.png)，再[转回竖屏](17-18-return.png)，原来阅读的段落仍在视野内。

测试抽查了代表性场景。模拟器的录屏帧率随画面变化，未用于计算真机帧率。
