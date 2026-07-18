# Shogun Remotion Video Kit

Shogun 日语企业 AI 视频的 Remotion 源码仓库。仓库包含 13 个已完成视频的独立工程，可在另一台电脑安装依赖、打开 Remotion Studio、重新生成旁白与字幕，并渲染无内嵌字幕的视频和 YouTube 缩略图。

## 仓库内容

每个 `projects/<video-id>/` 都是可独立运行的 Remotion 工程，包含：

- `src/content-data.json`：日语文稿、YouTube 标题、描述、Hashtag、X 推文和播放列表
- `src/timing-data.json`：旁白、场景和独立字幕时间轴
- `src/*.tsx` 与 `src/styles.css`：视频和缩略图视觉源码
- `public/assets/`：Shogun Logo 与企业 AI 战情室背景
- `public/audio/`：当前成片使用的日语旁白
- `scripts/generate-audio-and-srt.py`：重新生成旁白和独立 SRT 字幕
- `scripts/render.mjs`：渲染 MP4 与普通缩略图
- `scripts/write-publish-files.mjs`：生成 YouTube 与 X 发布配套文件

成片 MP4、输出缩略图、缓存、原始研究文档和人物照片不在仓库内。

## 环境要求

- Node.js 20 或更高版本
- npm 10 或更高版本
- Python 3.10 或更高版本（仅重新生成旁白和字幕时需要）
- FFmpeg 与 FFprobe（仅重新生成旁白和字幕时需要）

macOS 可使用 Homebrew 安装基础环境：

```bash
brew install node python ffmpeg
```

## 在另一台电脑渲染现有视频

```bash
git clone https://github.com/nagiworkshop/shogun-remotion-video-kit.git
cd shogun-remotion-video-kit/projects/shogun-ja-enterprise-ai-gateway-japan-20260718-v1
npm ci
npm run check
npm run dev
```

Remotion Studio 会在浏览器中打开。直接渲染视频和普通缩略图：

```bash
npm run render
```

输出目录为：

```text
out/youtube-publish/<video-id>/
```

视频本身不内嵌字幕。字幕使用单独的 SRT 文件。

## 修改文稿并制作新视频

1. 复制一个现有项目目录，并将目录名改为新的唯一英文 `video-id`。
2. 修改 `src/content-data.json` 中的日语文稿、标题、Hashtag、X 推文与 YouTube 播放列表。
3. 安装 Python 依赖并重新生成旁白、时间轴和 SRT。
4. 运行 TypeScript 检查与 Remotion 渲染。
5. 生成 YouTube 和 X 发布配套文件。

```bash
python3 -m venv .venv
source .venv/bin/activate
pip install -r ../../requirements.txt
python scripts/generate-audio-and-srt.py
npm run check
npm run render
node scripts/write-publish-files.mjs
```

`generate-audio-and-srt.py` 默认从系统 `PATH` 查找 `ffmpeg` 和 `ffprobe`。也可以显式指定：

```bash
FFMPEG=/path/to/ffmpeg FFPROBE=/path/to/ffprobe python scripts/generate-audio-and-srt.py
```

## 固定制作规则

- 画布：1920 × 1080，16:9，30 fps
- 视频语言、旁白和字幕：严格使用日语
- 主色：Shogun Green `#07B814`
- 视频风格：企业级 AI 战情室 + Premium SaaS + 关键段 Kinetic Typography
- 视频不内嵌字幕；字幕作为独立 SRT 文件输出
- YouTube Hashtag 文件中的每个标签后加逗号
- X 推文沿用 YouTube Hashtag，但移除逗号，总长度控制在 140 个全角字符以内
- 每个视频写入 YouTube 播放列表分类
- 每个新视频使用独立英文 `video-id`、独立目录和独立输出文件名
- Kevin 将军人物缩略图由制图流程另行处理，不包含在此仓库中

## 项目清单

仓库当前包含以下 13 个成片工程：

1. `shogun-ja-enterprise-ai-gateway-japan-20260718-v1`
2. `shogun-ja-cross-border-multi-model-japan-20260718-v1`
3. `shogun-ja-multilingual-token-cost-japan-20260718-v1`
4. `shogun-ja-department-ai-budget-japan-20260718-v1`
5. `shogun-ja-low-cost-model-cross-border-japan-20260718-v1`
6. `shogun-ja-ai-supplier-risk-japan-20260718-v1`
7. `shogun-ja-ai-governance-japan-20260718-v1`
8. `shogun-ja-token-cost-visibility-japan-20260718-v1`
9. `shogun-ja-ai-settlement-management-japan-20260718-v1`
10. `shogun-ja-multi-model-selection-japan-20260718-v1`
11. `shogun-ja-shopping-agent-japan-20260712-v1`
12. `shogun-ja-agent-ai-cost-japan-20260712-v1`
13. `shogun-ja-token-demand-enterprise-japan-20260712-v1`

## 权利说明

代码公开用于 Shogun 视频制作与跨电脑协作。Shogun 名称、Logo、品牌素材以及视频内容的相关权利归其权利人所有。本仓库未附加开源许可证，不自动授予第三方复制、修改或商业使用许可。
