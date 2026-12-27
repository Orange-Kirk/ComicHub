# Source and changes · 来源与修改

## Upstream attribution · 上游署名

- Original file: `src/lib/script/episode-parser.ts`
- Copyright (c) 2025 hotflow2024
- License: AGPL-3.0-or-later
- Package metadata: [MemeCalculate/kankan-creator](https://github.com/MemeCalculate/kankan-creator), version `0.1.7`
- SHA-256 of the input TypeScript file: `5324758bbb288b7efd273f0456196dc315740f16ae5ab02b4af3022a11384050`

The source snapshot did not identify a Git commit. The repository link and version above come from its package metadata. The copyright and licensing notices in the file header are retained. See the [upstream commercial license note](COMMERCIAL_LICENSE.md) for context.

原始源码快照没有可核验的 Git 提交号。以上项目地址与版本取自原包元数据，原文件的版权及许可声明保留在改编文件头部。关于原作者的商业许可提示，请参阅[说明](COMMERCIAL_LICENSE.md)。

## 2026-12-27 · ComicHub public edition

ComicHub contributors adapted the episode, scene, dialogue, action, cue, number, season and weather parsing rules in `src/episode-parser.js`. The implementation now reads one line at a time and supports a mix of scene headings. It adds source line references, cast totals and consistency warnings. The web editor, command line, JSON report format, tests and fictional sample are specific to this edition.

ComicHub 贡献者将分集、分场、对白、动作、字幕、数字、季节与天气等解析规则改编为可直接运行的 JavaScript。现在逐行处理输入，允许混用场景标题，增加原文定位、角色统计与格式校对。网页编辑器、命令行、JSON 清单格式、测试与虚构样稿均为本版新增。

The editable scripts, HTML and CSS are the complete runtime source. No generated bundle, dependency installation or separate backend is required. This independent project is distributed under the [GNU AGPL version 3 or later](LICENSE). The upstream contributors do not sponsor or endorse this edition by virtue of attribution.

本仓库内的脚本、HTML 和 CSS 即完整运行源码，无需构建、安装依赖或另配后台。这个独立项目采用 [GNU AGPL 第 3 版或更新版本](LICENSE)。上游署名仅用来说明来源。
