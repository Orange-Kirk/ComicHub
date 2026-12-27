#!/usr/bin/env node
// SPDX-License-Identifier: AGPL-3.0-or-later
'use strict';
const fs = require('node:fs');
const { parseScript } = require('./src/episode-parser.js');

const args = process.argv.slice(2);
if (args.length !== 1 || ['--help', '-h'].includes(args[0])) {
  console.error('Usage: node cli.js <script.txt | ->   # JSON on stdout');
  process.exitCode = args.length === 1 ? 0 : 2;
} else {
  try {
    const input = fs.readFileSync(args[0] === '-' ? 0 : args[0], 'utf8');
    const report = parseScript(input);
    if (!report.episodes.length) throw new Error('Empty script');
    process.stdout.write(JSON.stringify(report, null, 2) + '\n');
  } catch (error) {
    console.error('ComicHub:', error.message);
    process.exitCode = 1;
  }
}
