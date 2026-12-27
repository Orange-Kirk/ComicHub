# Contributing · 参与贡献

A useful parser report can be as short as four lines of invented dialogue. Include a minimal input, the result you expected and the result you saw. For interface problems, include your browser and the step that triggered the problem.

一个很短的虚构剧本就能帮助定位问题。请附上最少的输入内容、预期结果和实际结果。若界面有问题，请注明浏览器和复现步骤。

- **Parser / 解析器** — Add a focused test to `test/parser.test.js`, then adjust `src/episode-parser.js`. 先补一条能复现问题的测试，再调整规则。
- **Interface / 界面** — Open `index.html` offline. Check sample counts, warning links and JSON export. 离线打开页面，检查样例统计、行号定位和 JSON 导出。
- **Docs / 文档** — Keep the [English](README.md) and [Chinese](README.zh-CN.md) examples in sync. 修改示例时请同步更新中英文说明。

Run `node --test` with Node.js 22 before submitting. Explain changes and any untested cases. Keep the app usable offline. Only include material that you may distribute under this project's [license](LICENSE). Keep unpublished stories, credentials, personal information and real production exports out of submissions.

提交前请用 Node.js 22 执行 `node --test`，说明这次改动和未验证的情况。请保持离线可用，仅提交有权按本项目[许可](LICENSE)分发的内容。请勿附上未公开作品、凭据、个人信息或真实制作数据。
