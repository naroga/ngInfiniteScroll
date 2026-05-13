#!/usr/bin/env node
/* eslint-disable */
/**
 * lint-baseline.js
 *
 * Snapshots ESLint violations into `.lint-baseline.json` so the gate fails
 * only on NEW violations.
 *
 * Usage:
 *   node scripts/lint-baseline.js --generate   # regenerate baseline (commit it)
 *   node scripts/lint-baseline.js              # check current run against baseline
 *
 * Baseline shape:  { "<relative-file>": { "<rule-id>": <count> } }
 *
 * We track counts per (file, rule), not line numbers — lines shift; counts
 * are stable. Edge case (delete-one-add-one of the same rule = no change in
 * count) is acceptable; not worth over-engineering.
 */

'use strict';

var fs = require('fs');
var path = require('path');
var child_process = require('child_process');

var ROOT = path.resolve(__dirname, '..');
var BASELINE_PATH = path.join(ROOT, '.lint-baseline.json');
var ESLINT_BIN = path.join(ROOT, 'node_modules', '.bin', 'eslint');
var TARGETS = ['src', 'test'];

var mode = process.argv.indexOf('--generate') !== -1 ? 'generate' : 'check';

function runEslintJson() {
  var args = TARGETS.concat(['--format', 'json']);
  var result = child_process.spawnSync(ESLINT_BIN, args, {
    cwd: ROOT,
    encoding: 'utf8',
    maxBuffer: 128 * 1024 * 1024,
  });

  // ESLint exits non-zero when violations exist; we still parse stdout.
  if (result.error) {
    console.error('Failed to spawn eslint:', result.error.message);
    process.exit(2);
  }
  if (!result.stdout) {
    console.error('eslint produced no stdout. stderr:\n' + (result.stderr || ''));
    process.exit(2);
  }
  try {
    return JSON.parse(result.stdout);
  } catch (e) {
    console.error('Failed to parse eslint JSON output:', e.message);
    console.error('stdout (first 500 chars):', result.stdout.slice(0, 500));
    process.exit(2);
  }
}

function collapse(eslintResults) {
  var snapshot = {};
  for (var i = 0; i < eslintResults.length; i++) {
    var entry = eslintResults[i];
    var rel = path.relative(ROOT, entry.filePath);
    if (!entry.messages || entry.messages.length === 0) continue;
    var byRule = {};
    for (var j = 0; j < entry.messages.length; j++) {
      var msg = entry.messages[j];
      var rule = msg.ruleId || '_no-rule';
      byRule[rule] = (byRule[rule] || 0) + 1;
    }
    snapshot[rel] = byRule;
  }
  return snapshot;
}

function readBaseline() {
  if (!fs.existsSync(BASELINE_PATH)) return {};
  var raw = fs.readFileSync(BASELINE_PATH, 'utf8').trim();
  if (!raw) return {};
  return JSON.parse(raw);
}

function writeBaseline(snapshot) {
  // Stable key ordering for clean diffs.
  var files = Object.keys(snapshot).sort();
  var ordered = {};
  for (var i = 0; i < files.length; i++) {
    var f = files[i];
    var rules = Object.keys(snapshot[f]).sort();
    ordered[f] = {};
    for (var j = 0; j < rules.length; j++) {
      ordered[f][rules[j]] = snapshot[f][rules[j]];
    }
  }
  fs.writeFileSync(BASELINE_PATH, JSON.stringify(ordered, null, 2) + '\n');
}

function diff(baseline, current) {
  var regressions = [];
  var fixed = [];
  var allFiles = {};
  Object.keys(baseline).forEach(function (f) { allFiles[f] = true; });
  Object.keys(current).forEach(function (f) { allFiles[f] = true; });

  Object.keys(allFiles).sort().forEach(function (file) {
    var b = baseline[file] || {};
    var c = current[file] || {};
    var rules = {};
    Object.keys(b).forEach(function (r) { rules[r] = true; });
    Object.keys(c).forEach(function (r) { rules[r] = true; });
    Object.keys(rules).sort().forEach(function (rule) {
      var bc = b[rule] || 0;
      var cc = c[rule] || 0;
      if (cc > bc) regressions.push({ file: file, rule: rule, baseline: bc, current: cc });
      else if (cc < bc) fixed.push({ file: file, rule: rule, baseline: bc, current: cc });
    });
  });

  return { regressions: regressions, fixed: fixed };
}

function main() {
  var current = collapse(runEslintJson());

  if (mode === 'generate') {
    writeBaseline(current);
    var fileCount = Object.keys(current).length;
    var violationCount = 0;
    Object.keys(current).forEach(function (f) {
      Object.keys(current[f]).forEach(function (r) { violationCount += current[f][r]; });
    });
    console.log('Wrote ' + path.relative(ROOT, BASELINE_PATH) +
      ': ' + fileCount + ' file(s), ' + violationCount + ' violation(s).');
    process.exit(0);
  }

  var baseline = readBaseline();
  var d = diff(baseline, current);

  if (d.fixed.length > 0) {
    console.log('Good news — violations cleared since baseline (regenerate baseline to lock these in):');
    d.fixed.forEach(function (entry) {
      console.log('  - ' + entry.file + '  [' + entry.rule + ']  ' +
        entry.baseline + ' -> ' + entry.current);
    });
  }

  if (d.regressions.length === 0) {
    console.log('lint:check OK (no new violations vs baseline).');
    process.exit(0);
  }

  console.error('lint:check FAILED — new violations vs baseline:');
  d.regressions.forEach(function (entry) {
    console.error('  ' + entry.file + '  [' + entry.rule + ']  baseline=' +
      entry.baseline + ' current=' + entry.current);
  });
  console.error('\nFix the new violations, or if intentional, regenerate the baseline:');
  console.error('  npm run lint:baseline');
  process.exit(1);
}

main();
