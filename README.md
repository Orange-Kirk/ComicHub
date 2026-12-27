# ComicHub

[中文说明](README.zh-CN.md) · [Example script](examples/repair-shop.txt) · [Source and changes](NOTICE.md)

ComicHub breaks a Chinese screenplay into episodes and scenes before you start storyboarding. Paste a draft, see who speaks in each scene, and jump back to the line where a cast list or scene number looks wrong.

This first public edition is a small, offline script review tool. Its interface and diagnostics are in Chinese. The parser uses explicit formatting rules. It runs without a model, an account, an API key, or a server.

## Try it in a minute

1. Download the repository as a ZIP and extract it, or clone it. Keep the folders together.
2. Open **`index.html`** in a browser. The included story should show **2 episodes, 3 scenes, 2 characters, 5 dialogue lines and 0 warnings**.
3. Change the first cast list from `人物：阿禾、店主` to `人物：阿禾`. Select the new warning to highlight the shopkeeper's line in the editor.
4. Use **导出 JSON** to save the breakdown or **恢复示例** to restore the example.

Edits stay in the page. Save your manuscript separately before closing it. **The exported JSON contains the scene text** and should be handled like the manuscript.

## Script conventions

```text
第一集：失物
1-1 清晨 外 街角
人物：阿禾、店主
【字幕：初夏】
△细雨落在一排收起的伞上。
阿禾：这把蓝伞能修吗？
店主：（转动伞柄）这儿刻着一个地址。
```

| Input | How it is interpreted |
| --- | --- |
| `第一集` or `第1集：失物` | Episode number and optional title |
| `1-1 清晨 外 街角` | Episode-scene number, time, interior/exterior and place |
| `1-2 修伞铺，黄昏`, `场景 3` or `【场景：门口】` | Alternative headings with less metadata |
| `人物：阿禾、店主` | Declared cast, including silent roles |
| `店主：（笑）请进。` | Speaker, optional delivery note and one line of dialogue |
| `△` and `【…】` | Action line and bracketed cue respectively |

Write each heading or cue on its own line. Titles or notes above the first episode are treated as a provisional scene. Missing headings, duplicate numbers, mismatched episode prefixes, empty sections and undeclared speakers can trigger warnings. The speaker check only applies when a cast list is present.

## Command line and tests

With Node.js 22, run these commands at the repository root. There are no dependencies to install.

```sh
node cli.js examples/repair-shop.txt > breakdown.json
node cli.js - < examples/repair-shop.txt
node --test
```

The CLI accepts a UTF-8 text file or standard input. It writes JSON to standard output. An unreadable or empty input returns a nonzero status. A valid report may still include review warnings.

- `episodes[].scenes[]` holds each heading, its source line, nonblank body text, characters, dialogue, actions and bracketed cues.
- `cast[]` counts scenes and lines per character. A role declared without dialogue still counts toward the scene total.
- `warnings[]` contains one-based line numbers and Chinese review messages.

## Scope and limitations

The original project covered more of the comic production workflow. This release adapts its episode parser and adds a browser editor, a CLI, consistency checks and tests. It excludes cloud services, model integrations, accounts, production assets and compiled bundles. It cannot generate drawings, voices or video.

Free-form prose, multiline speeches and unusual headers may be misclassified. Weather and season are keyword suggestions. Scene cards group lines by category. Open **查看正文顺序** to check the original order of nonblank lines. The JSON is a review aid and does not preserve every whitespace or heading detail.

## Contributing

Useful first changes include a failing fixture for a heading variant, an English interface, or a more precise warning for continuation lines. See [how to contribute](CONTRIBUTING.md). Use fictional snippets you can share.

## Credits and license

Thanks to **hotflow2024** for the Chinese episode parser and to the contributors of [kankan-creator](https://github.com/MemeCalculate/kankan-creator), the project identified in the source package. ComicHub is an independent adaptation. [NOTICE.md](NOTICE.md) records provenance and modifications.

Released under the [GNU Affero General Public License, version 3 or later](LICENSE), without warranty. All source needed for this edition is in this repository. If you run a modified version for users over a network, offer them its corresponding source through the interface as described in section 13.
