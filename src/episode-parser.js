// Copyright (c) 2025 hotflow2024
// Licensed under AGPL-3.0-or-later. See LICENSE for details.
// Commercial licensing available. See COMMERCIAL_LICENSE.md.
// Modified by ComicHub contributors on 2026-12-27. See NOTICE.md.
// Adapted from kankan-creator/src/lib/script/episode-parser.ts.
// SPDX-License-Identifier: AGPL-3.0-or-later

'use strict';

// A classic script works both from file:// and under Node without a build step.
const ComicHub = (() => {
  const digits = {
    零: 0, 〇: 0, 一: 1, 二: 2, 两: 2, 三: 3, 四: 4, 五: 5,
    六: 6, 七: 7, 八: 8, 九: 9, 十: 10, 百: 100, 千: 1000
  };

  function chineseToNumber(chinese) {
    if (/^\d+$/.test(chinese)) return Number(chinese);
    if (!/[十百千]/.test(chinese)) {
      return Number([...chinese].map(char => digits[char]).join(''));
    }
    let result = 0;
    let temp = 0;
    for (const char of chinese) {
      const num = digits[char];
      if (num >= 10) {
        result += (temp || 1) * num;
        temp = 0;
      } else {
        temp = num;
      }
    }
    return result + temp;
  }

  function detectWeather(actions) {
    // Only suggest weather from stage directions. Dialogue may refer to other places.
    const fullText = actions.join(' ');
    if (/电闪雷鸣|打雷|闪电/.test(fullText)) return '雷雨';
    if (/暴雨|大雨|倾盆大雨/.test(fullText)) return '暴雨';
    if (/小雨|细雨|毛毛雨/.test(fullText)) return '小雨';
    if (/下雨|雨声|雨滴|雨点|淅沥/.test(fullText)) return '雨';
    if (/暴风雪|鹅毛大雪/.test(fullText)) return '暴雪';
    if (/下雪|飘雪|雪花/.test(fullText)) return '雪';
    if (/大雾|浓雾/.test(fullText)) return '大雾';
    if (/薄雾|雾气/.test(fullText)) return '雾';
    if (/狂风|阵风|暴风/.test(fullText)) return '狂风';
    if (/微风|清风/.test(fullText)) return '微风';
    if (/阴天|乌云|阴沉沉/.test(fullText)) return '阴';
    if (/晴朗|艳阳|日光明媚|万里无云/.test(fullText)) return '晴';
  }

  function extractSeasonFromScenes(scenes) {
    for (const scene of scenes) {
      for (const subtitle of scene.subtitles) {
        const match = subtitle.match(/^(?:字幕[：:]\s*)?[^春夏秋冬]*([春夏秋冬])/);
        if (match) return match[1];
      }
    }
  }

  function episodeHeading(line) {
    const match = line.match(/^第(\d+|[〇零一二两三四五六七八九十百千]+)集(.*)$/);
    if (!match) return;
    const episodeIndex = chineseToNumber(match[1]);
    if (!Number.isSafeInteger(episodeIndex) || episodeIndex < 1) return;
    const title = match[2].trim().replace(/^[：:]/, '').trim();
    return { episodeIndex, title: '第' + episodeIndex + '集' + (title ? '：' + title : '') };
  }

  function sceneHeading(line) {
    const standard = line.match(/^(\d+-\d+)\s*(日|夜|晨|暮|黄昏|黎明|清晨|傍晚)\s*(内\/外|内|外)\s+(.+)$/);
    if (standard) {
      const [, number, timeOfDay, interior, location] = standard;
      return { number, timeOfDay, interior, location, sceneHeader: standard.slice(1).join(' ') };
    }
    const loose = line.match(/^(\d+-\d+)\s+(.+)$/);
    if (loose) {
      const [, number, description] = loose;
      const suffix = description.match(/[，,\s](日|夜|晨|暮|黄昏|黎明|清晨|傍晚)$/);
      const location = suffix ? description.slice(0, suffix.index).trim() : description;
      return { number, location, timeOfDay: suffix?.[1], sceneHeader: line };
    }
    if (/^(场景\s*\d+|【场景[：:][^】]+】)$/.test(line)) {
      return { sceneHeader: line.replace(/[【】]/g, '') };
    }
  }

  // Use whole lines so an untitled episode cannot consume the following scene.
  function parseScript(text) {
    if (typeof text !== 'string') throw new TypeError('Expected a UTF-8 script as text');
    const lines = text.replace(/\r\n?/g, '\n').split('\n');
    const episodes = [];
    const warnings = [];
    const episodeNumbers = new Set();
    const cast = new Map();
    let episode, scene, declared, sceneNumbers;
    const warn = (line, message) => warnings.push({ line, message });

    function finishScene() {
      if (!scene) return;
      const names = new Set(declared);
      for (const dialogue of scene.dialogues) {
        const { character, sourceLine } = dialogue;
        if (declared.size && !names.has(character)) {
          warn(sourceLine, character + ' 有台词，但未列入本场人物。');
        }
        names.add(character);
      }
      scene.characters = [...names];
      scene.weather = detectWeather(scene.actions);
      for (const name of names) {
        if (!cast.has(name)) cast.set(name, { character: name, scenes: 0, lines: 0 });
        cast.get(name).scenes++;
      }
      for (const { character } of scene.dialogues) cast.get(character).lines++;
      if (!scene.content.length) warn(scene.sourceLine, '本场还没有正文。');
      scene.content = scene.content.join('\n');
      scene = undefined;
    }

    function finishEpisode() {
      finishScene();
      if (!episode) return;
      if (!episode.scenes.length) warn(episode.sourceLine, '本集还没有场景。');
      episode.season = extractSeasonFromScenes(episode.scenes);
    }

    function startEpisode(heading, sourceLine) {
      finishEpisode();
      if (episodeNumbers.has(heading.episodeIndex)) warn(sourceLine, '集号重复。');
      episodeNumbers.add(heading.episodeIndex);
      episode = { ...heading, sourceLine, scenes: [] };
      episodes.push(episode);
      sceneNumbers = new Set();
    }

    function startScene(heading, sourceLine) {
      finishScene();
      if (heading.number) {
        if (Number(heading.number.split('-')[0]) !== episode.episodeIndex) {
          warn(sourceLine, '场号开头与当前集号不一致。');
        }
        if (sceneNumbers.has(heading.number)) warn(sourceLine, '同一集内场号重复。');
        sceneNumbers.add(heading.number);
      }
      declared = new Set();
      scene = {
        ...heading, sourceLine, content: [], dialogues: [], actions: [], subtitles: []
      };
      episode.scenes.push(scene);
    }

    for (const [index, original] of lines.entries()) {
      const sourceLine = index + 1;
      const line = original.trim();
      if (!line) continue;
      const heading = line.replace(/^\*\*(.+)\*\*$/, '$1').trim();
      const nextEpisode = episodeHeading(heading);
      if (nextEpisode) {
        startEpisode(nextEpisode, sourceLine);
        continue;
      }
      if (!episode) {
        warn(sourceLine, '缺少集标题，暂归入第 1 集。');
        startEpisode({ episodeIndex: 1, title: '第1集' }, sourceLine);
      }
      const nextScene = sceneHeading(heading);
      if (nextScene) {
        startScene(nextScene, sourceLine);
        continue;
      }
      if (!scene) {
        warn(sourceLine, '缺少场景标题，暂归入主场景。');
        startScene({ sceneHeader: '主场景' }, sourceLine);
      }
      scene.content.push(original);
      const characterLine = line.match(/^(?:人物|角色)[：:](.+)$/);
      if (characterLine) {
        for (const name of characterLine[1].split(/[、,，]/)) {
          if (name.trim()) declared.add(name.trim());
        }
        continue;
      }
      if (/^△\s*\S/.test(line)) {
        scene.actions.push(line.slice(1).trim());
        continue;
      }
      if (/^(?:【[^】]+】\s*)+$/.test(line)) {
        for (const match of line.matchAll(/【([^】]+)】/g)) scene.subtitles.push(match[1]);
        continue;
      }
      const dialogue = line.match(/^([^：:（(【△]{1,20})[：:](.+)$/);
      if (dialogue && !/^(人物|角色|字幕|旁白|VO|场景)$/i.test(dialogue[1].trim())) {
        const character = dialogue[1].trim();
        const words = dialogue[2].trim();
        const aside = words.match(/^[（(]([^）)]+)[）)]/);
        const body = aside ? words.slice(aside[0].length).trim() : words;
        if (body) {
          scene.dialogues.push({ character, parenthetical: aside?.[1].trim(), line: body, sourceLine });
          continue;
        }
      }
      warn(sourceLine, '这行只保留在场景原文中，请核对格式。');
    }
    finishEpisode();
    warnings.sort((a, b) => a.line - b.line);
    return { episodes, cast: [...cast.values()], warnings };
  }

  return { parseScript };
})();

if (typeof module !== 'undefined' && module.exports) module.exports = ComicHub;
