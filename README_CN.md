# 大肥鱼终端背景水印

[English](README.md)

把 electerm 自带的白色 `electerm` 字标换成**大肥鱼（DeepSeek 鲸鱼娘）**水印。默认使用戴耳麦、围裙上印有 `>_` 的双马尾黑客版，也可选择虎头帽、原始立绘和 8 色像素版。

直接用浏览器打开 [`preview.html`](preview.html)，可以在六种终端主题下对比四种风格和无水印基线。

| | |
| --- | --- |
| 形态 | instance widget，一个开关 + 两个数值调节项 + 四种风格 |
| 需要 | 支持客户端 CSS 资源的 electerm 版本 |
| 素材 | `assets/fatfish-hacker.png`（默认）+ `assets/fatfish-tiger.png`（虎头帽）+ `assets/source-front.png`（原始立绘）+ `assets/fatfish-pixel-art.png`（像素画） |
| 单测 | `npm test`，零依赖，不用安装 |
| 重新生成 | `npm run build`，零依赖，不需要网络 |

## 安装

在 electerm 里打开 **设置 → Widgets → Online**，在列表里安装 *Fatfish Terminal
Watermark*。注册表固定了某个 commit，应用会在复制前逐个文件校验哈希。

也可以用 **设置 → Widgets → Import** 粘贴：

```text
electerm/electerm-widget-fatfish-watermark
```

或用 **Import folder** 指向本地克隆。

## 使用

安装后样式会自动生效。保持 *Apply on launch* 开启，每次启动 electerm 时都会重新应用。在 *Running instances* 中点 **Stop** 即可移除样式。

| 配置项 | 默认 | 说明 |
| --- | --- | --- |
| Artwork style | 双马尾黑客 | 可切换双马尾黑客、虎头帽、原始立绘或像素画。 |
| Opacity (%) | 20 | 浓度，限制在 5–60；实际按 1.4 倍绘制，观感与之前的蒙版方案一致。 |
| Height (%) | 78 | 相对终端面板的高度，宽度按图片比例自动计算。 |
| Apply on launch | 开 | 把插件放进 electerm 的自动运行列表。 |

## 素材怎么来的

`tools/build-watermark.js` 是一个零依赖的 PNG 编解码器（node:zlib）加一遍 RGBA 运算。它只生成像素版，原始立绘直接按原样随仓库发布。

**像素化**：把 `assets/source-front.png`（MIT 授权的 Q 版立绘）降到 51 × 68 的网格。每格取合成到白底后的平均颜色，再吸附到 8 色调色板：深蓝头发、亮蓝发梢、白色头饰与围裙、深色描边、肤色、金色装饰。每格放大成 10px 实心方块，得到透明背景的清爽像素画 → `assets/fatfish-pixel-art.png`（510 × 680，约 7.6 KB）。

想换像素颗粒度：`npm run build -- --grid=64x85 --cell=8`。

### 原始 PNG

`Original PNG` 跳过像素化，直接画 `assets/source-front.png` 本身（255 × 340），高度上限就是它自己的 340px——终端窗口再高也不会把这张位图放大糊。

四种风格都是彩色图，因此都不使用 CSS 蒙版：立绘本身从白色头饰／围裙一路到接近黑色的描边，这个明度跨度就是它在各种背景下都看得清的原因。浏览器通过插件资源路由加载所选 PNG。

## 为什么能适配各种背景色

默认字标是一张固定的近白色 PNG，浅色主题下几乎看不见。四种风格解决方式是同一个：立绘里本来就有白色和接近黑色的部分，所以深色、浅色、彩色终端背景下都至少有一部分能形成对比。透明度 28%，始终在文字后面，并保留应用自己给这一层设的 `background-color: transparent !important`。

### 不会覆盖你自己的背景设置

样式表应用在 electerm 自己的文档里，每条选择器都要求 `<html data-terminal-background="default">`——这是 electerm 在画自带字标时设的属性。你自己设了背景图、文字水印、标签序号或「无背景」，属性就是 `custom`，这里所有规则都不再匹配。纯 css，应用文档里不跑任何脚本。

样式表挂在运行中的实例上，所以 widget 运行期间每个新加载的窗口都会被重新应用，**Stop** 时移除。

### 对宿主的要求

清单声明样式表、四张图片和三个样式选项。请使用支持可配置 CSS 和图片资源的 electerm 版本。

## 关于素材

这只鲸鱼娘是社区二创形象，**不是** DeepSeek 官方素材。来源、许可、修改说明和需要保留的署名都在 [NOTICE.md](NOTICE.md)。本仓库代码为 MIT，双马尾版基于 [YunYueSama 的大肥鱼立绘](https://github.com/YunYueSama/codex-deepseek-pet) 加工。

## 其他说明

- 独立工作：不读写内置的 **设置 → 通用 → 自定义 CSS**，也不改任何终端背景设置。electerm 只会保存插件自己的自动运行条目和表单值。
- **Stop 能干净移除**：样式表属于运行中的实例，停实例、删插件、退出应用都不会留下残留。

## 许可

代码 MIT。各款素材的许可与署名要求见 [NOTICE.md](NOTICE.md)。
