#!/usr/bin/env node
/**
 * 把 README 里「能被机器知道的部分」全部改成实时生成的，并且是**累积**的。
 *
 * 累积的含义：做过的东西一旦进账，就不会因为仓库改名、转私有、被删而消失。
 * 状态存在 .profile-state.json 里，由 Action 一起提交。
 *
 * 生成四个区块（每个区块由一对 HTML 注释标记界定，标记之外一个字都不动）：
 *   PROJECTS  项目台账   —— 策展条目 + 曾经出现过的公开仓库（含已归档）
 *   LANG      语言墙     —— 图标来自「累计见过的语言」∪「当前真实字节统计」∪ 声明
 *   STACK     框架 & 数据 —— 来自 projects.json（GitHub 没有这类数据）
 *   TOOLS     构建 & 调试 —— 同上
 *   SYSINFO   数据面板   —— 仓库数 / 项目数 / 已归档 / 关注者 / 星标 / 起算月 / 语言分布
 *
 * 设计原则：
 *   1. 零运行时依赖 —— 只提交纯 Markdown 和 shields 图片地址。
 *   2. 失败即无操作 —— 拿不到完整数据就退出，README 和状态都保持原样。
 *   3. 幂等 —— 内容没变化就不写文件，不产生空提交。
 *   4. 只写「事实」—— 成就、简介这类 GitHub 没有的数据不做假自动。
 *
 * 用法：
 *   node scripts/update-profile.mjs                  # 正常跑（Actions 里就是这样）
 *   node scripts/update-profile.mjs --dry-run        # 只打印，不写文件
 *   node scripts/update-profile.mjs --fixture=x.json # 离线：用本地仓库列表代替 API
 */

import { readFile, writeFile } from 'node:fs/promises';
import { existsSync } from 'node:fs';

const OWNER = 'Rainy4545';
const CONFIG_PATH = 'projects.json';
const STATE_PATH = '.profile-state.json';
const TARGETS = [
  { file: 'README.md', lang: 'zh' },
  { file: 'README.en.md', lang: 'en' },
];

const argv = process.argv.slice(2);
const DRY_RUN = argv.includes('--dry-run');
const FIXTURE = (argv.find((a) => a.startsWith('--fixture=')) || '').split('=')[1];

const log = (...a) => console.log('[profile]', ...a);
const today = () => new Date().toISOString().slice(0, 10);

/* ---------- 语言 → 徽章 / 图标 ---------- */

const LANG_BADGE = {
  C: { color: 'A8B9CC', logo: 'c', logoColor: 'black', icon: 'c' },
  'C++': { color: '00599C', logo: 'cplusplus', logoColor: 'white', icon: 'cpp' },
  'C#': { color: '239120', logo: 'csharp', logoColor: 'white', icon: 'cs' },
  Python: { color: '3776AB', logo: 'python', logoColor: 'white', icon: 'python' },
  HTML: { color: 'E34F26', logo: 'html5', logoColor: 'white', icon: 'html' },
  CSS: { color: '1572B6', logo: 'css3', logoColor: 'white', icon: 'css' },
  JavaScript: { color: 'F7DF1E', logo: 'javascript', logoColor: 'black', icon: 'js' },
  TypeScript: { color: '3178C6', logo: 'typescript', logoColor: 'white', icon: 'ts' },
  SQL: { color: '336791', logo: 'postgresql', logoColor: 'white', icon: 'postgres' },
  PLpgSQL: { color: '336791', logo: 'postgresql', logoColor: 'white', icon: 'postgres', text: 'SQL' },
  Shell: { color: '4EAA25', logo: 'gnubash', logoColor: 'white', icon: 'bash' },
  Dockerfile: { color: '2496ED', logo: 'docker', logoColor: 'white', icon: 'docker' },
  Java: { color: 'ED8B00', logo: 'openjdk', logoColor: 'white', icon: 'java' },
  Go: { color: '00ADD8', logo: 'go', logoColor: 'white', icon: 'go' },
  Rust: { color: '000000', logo: 'rust', logoColor: 'white', icon: 'rust' },
  Vue: { color: '4FC08D', logo: 'vuedotjs', logoColor: 'white', icon: 'vue' },
  'Jupyter Notebook': { color: 'F37626', logo: 'jupyter', logoColor: 'white' },
};

// 统计噪音，既不进图标墙也不记账
const LANG_SKIP = new Set(['Markdown', 'Text', 'Batchfile', 'Ignore List', 'EditorConfig']);

const BADGE = {
  React: { color: '61DAFB', logo: 'react', logoColor: 'black' },
  FastAPI: { color: '005571', logo: 'fastapi', logoColor: 'white' },
  PostgreSQL: { color: '4169E1', logo: 'postgresql', logoColor: 'white' },
  '千问 AI': { color: '6E4AFF', logo: null, logoColor: 'white' },
  '天地图 GIS': { color: '2E7D32', logo: null, logoColor: 'white' },
  CMake: { color: '064F8C', logo: 'cmake', logoColor: 'white' },
  'MinGW-w64': { color: '0078D6', logo: 'windows', logoColor: 'white' },
  vcpkg: { color: '5C2D91', logo: null, logoColor: 'white' },
  gdb: { color: 'A42E2B', logo: 'gnu', logoColor: 'white' },
  Git: { color: 'F05032', logo: 'git', logoColor: 'white' },
  Docker: { color: '2496ED', logo: 'docker', logoColor: 'white' },
  Linux: { color: 'FCC624', logo: 'linux', logoColor: 'black' },
  Vite: { color: '646CFF', logo: 'vite', logoColor: 'white' },
  Vim: { color: '019733', logo: 'vim', logoColor: 'white' },
};

const ICON_ORDER = [
  'c', 'cpp', 'cs', 'python', 'js', 'ts', 'html', 'css',
  'bash', 'postgres', 'mysql', 'docker', 'java', 'go', 'rust', 'vue',
];

function makeBadge(text, spec, alt) {
  const t = String(text)
    .replace(/\+/g, '%2B')
    .replace(/-/g, '--')
    .replace(/_/g, '__')
    .replace(/ /g, '_');
  const color = spec?.color ?? '6E7681';
  const logo = spec?.logo ? `&logo=${spec.logo}&logoColor=${spec.logoColor ?? 'white'}` : '';
  return `![${alt ?? text}](https://img.shields.io/badge/${t}-${color}?style=flat-square${logo})`;
}

/* ---------- 取数据 ---------- */

function headers() {
  const h = { accept: 'application/vnd.github+json', 'user-agent': `${OWNER}-readme-bot` };
  if (process.env.GITHUB_TOKEN) h.authorization = `Bearer ${process.env.GITHUB_TOKEN}`;
  return h;
}

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

async function api(path, tries = 3) {
  let lastErr = new Error('unknown');
  for (let i = 0; i < tries; i++) {
    try {
      const res = await fetch(`https://api.github.com${path}`, { headers: headers() });
      if (res.ok) return res.json();
      // 4xx 是确定性失败，重试没用（429 限流除外）
      if (res.status !== 429 && res.status < 500) {
        throw Object.assign(new Error(`GitHub API ${res.status} ${res.statusText} (${path})`), {
          fatal: true,
        });
      }
      lastErr = new Error(`GitHub API ${res.status} ${res.statusText} (${path})`);
    } catch (e) {
      if (e.fatal) throw e;
      lastErr = e;
    }
    if (i < tries - 1) await sleep(800 * (i + 1));
  }
  throw lastErr;
}

async function fetchAll() {
  if (FIXTURE) {
    log(`offline fixture: ${FIXTURE}`);
    const repos = JSON.parse(await readFile(FIXTURE, 'utf8'));
    const languages = {};
    for (const r of repos) languages[r.name] = r._languages ?? {};
    return { user: { followers: 0, created_at: null }, repos, languages };
  }

  const user = await api(`/users/${OWNER}`);
  const repos = [];
  for (let page = 1; page <= 10; page++) {
    const batch = await api(`/users/${OWNER}/repos?per_page=100&page=${page}&sort=pushed`);
    repos.push(...batch);
    if (batch.length < 100) break;
  }

  const languages = {};
  const failed = [];
  for (const r of repos) {
    try {
      languages[r.name] = await api(`/repos/${OWNER}/${r.name}/languages`);
    } catch (e) {
      log(`languages unavailable for ${r.name}: ${e.message}`);
      failed.push(r.name);
    }
  }
  // 少算一个仓库会让排名和面板数字「看起来对但其实是错的」。
  // 宁可这次不更新，也不写出不完整的数据。
  if (failed.length) {
    throw new Error(
      `language stats incomplete (${failed.join(', ')}) — refusing to write partial data`,
    );
  }
  return { user, repos, languages };
}

/* ---------- 状态（累积台账） ---------- */

async function loadState() {
  try {
    const s = JSON.parse(await readFile(STATE_PATH, 'utf8'));
    return { repos: s.repos ?? {}, languages: s.languages ?? [] };
  } catch {
    return { repos: {}, languages: [] };
  }
}

function mergeState(state, visible, detectedLangs) {
  const next = { repos: { ...state.repos }, languages: [...state.languages] };
  const stamp = today();

  for (const r of visible) {
    next.repos[r.name] = {
      name: r.name,
      url: r.html_url,
      desc: r.description ?? null,
      language: r.language ?? null,
      pushedAt: r.pushed_at ?? null,
      lastSeen: stamp,
    };
  }

  const seen = new Set(next.languages);
  for (const n of detectedLangs) {
    if (!LANG_SKIP.has(n) && !seen.has(n)) {
      seen.add(n);
      next.languages.push(n);
      log(`new language recorded: ${n}`);
    }
  }
  return next;
}

/* ---------- 可见仓库 ---------- */

const cell = (s) => String(s ?? '').replace(/\s+/g, ' ').replace(/\|/g, '\\|').trim();

function pickRepos(repos, config) {
  const excluded = new Set(
    [OWNER, ...(config.exclude ?? [])].map((s) => String(s).toLowerCase()),
  );
  return repos.filter((r) => !r.fork && !excluded.has(String(r.name).toLowerCase()));
}

/* ---------- 项目台账 ---------- */

function buildProjectRows(visible, state, config) {
  const fb = config.fallback ?? {};
  const live = new Map(visible.map((r) => [String(r.name).toLowerCase(), r]));
  const rows = [];
  const used = new Set();

  // 1) 策展条目：只要有过（现在还在，或状态里有存档）就一直显示
  for (const f of config.featured ?? []) {
    const key = String(f.repo).toLowerCase();
    const now = live.get(key);
    const past = state.repos?.[f.repo];
    if (!now && !past) {
      log(`skip (never seen): ${f.repo}`);
      continue;
    }
    used.add(key);
    rows.push({
      icon: f.icon ?? fb.icon ?? '📦',
      nameZh: f.nameZh ?? f.repo,
      nameEn: f.nameEn ?? f.repo,
      descZh: f.descZh ?? now?.description ?? past?.desc ?? fb.descZh,
      descEn: f.descEn ?? now?.description ?? past?.desc ?? fb.descEn,
      stack: f.stack ?? now?.language ?? past?.language ?? fb.stack,
      stackEn: f.stackEn ?? f.stack ?? now?.language ?? past?.language ?? fb.stack,
      url: now?.html_url ?? past?.url ?? null,
      archived: !now,
      pushedAt: now?.pushed_at ?? past?.pushedAt ?? null,
    });
  }

  // 2) 曾经出现过的公开仓库（含已消失的），按最近活动排
  const rest = Object.values(state.repos ?? {})
    .filter((s) => !used.has(String(s.name).toLowerCase()))
    .sort((a, b) => new Date(b.pushedAt ?? 0) - new Date(a.pushedAt ?? 0));

  for (const s of rest) {
    if (rows.length >= (config.maxItems ?? 10)) break;
    const now = live.get(String(s.name).toLowerCase());
    rows.push({
      icon: fb.icon ?? '📦',
      nameZh: s.name,
      nameEn: s.name,
      descZh: now?.description ?? s.desc ?? fb.descZh,
      descEn: now?.description ?? s.desc ?? fb.descEn,
      stack: now?.language ?? s.language ?? fb.stack,
      stackEn: now?.language ?? s.language ?? fb.stack,
      url: now?.html_url ?? s.url ?? null,
      archived: !now,
      pushedAt: now?.pushed_at ?? s.pushedAt ?? null,
    });
  }
  return rows;
}

function renderProjects(rows, lang) {
  const zh = lang === 'zh';
  const lines = [
    zh ? '| 项目 | 说明 | 技术 |' : '| Project | What it is | Stack |',
    '|---|---|---|',
  ];
  if (rows.length === 0) {
    lines.push(zh ? '| — | 暂无公开仓库 | — |' : '| — | No public repos yet | — |');
    return lines.join('\n');
  }
  for (const r of rows) {
    const name = cell(zh ? r.nameZh : r.nameEn);
    const desc = cell(zh ? r.descZh : r.descEn);
    const stack = cell(zh ? r.stack : r.stackEn);
    const label = r.url && !r.archived ? `**[${name}](${r.url})**` : `**${name}**`;
    const tag = r.archived ? (zh ? ' <sub>已归档</sub>' : ' <sub>archived</sub>') : '';
    lines.push(`| ${cell(r.icon)} ${label}${tag} | ${desc} | ${stack} |`);
  }
  return lines.join('\n');
}

/* ---------- 语言墙 ---------- */

function rankLanguages(visible, languages, state, config) {
  const bytes = new Map();
  for (const r of visible) {
    for (const [n, b] of Object.entries(languages[r.name] ?? {})) {
      bytes.set(n, (bytes.get(n) ?? 0) + b);
    }
  }
  const detected = [...bytes.entries()]
    .filter(([n]) => !LANG_SKIP.has(n))
    .sort((a, b) => b[1] - a[1])
    .map(([n]) => n);

  const ordered = [];
  const add = (n) => {
    if (!LANG_SKIP.has(n) && !ordered.includes(n)) ordered.push(n);
  };
  detected.forEach(add); // 当前真实在写的排最前
  (state.languages ?? []).forEach(add); // 累积：以前写过、现在没了的也留着
  (config.declaredLanguages ?? []).forEach(add); // 声明：在学但还没提交过的

  for (const n of config.excludeLanguages ?? []) {
    const i = ordered.indexOf(n);
    if (i >= 0) ordered.splice(i, 1);
  }

  return { ordered, detected };
}

function renderLanguages(ordered) {
  const keys = [];
  for (const name of ordered) {
    const k = LANG_BADGE[name]?.icon;
    if (k && !keys.includes(k)) keys.push(k);
  }
  const rank = (k) => {
    const i = ICON_ORDER.indexOf(k);
    return i === -1 ? 99 : i;
  };
  keys.sort((a, b) => rank(a) - rank(b));

  const lines = [];
  if (keys.length) {
    lines.push(`![Stack](https://skillicons.dev/icons?i=${keys.slice(0, 12).join(',')})`);
  }
  // 少数没有图标的语言，用带文字的徽章兜底
  for (const name of ordered) {
    if (!LANG_BADGE[name]?.icon) lines.push(makeBadge(name, LANG_BADGE[name]));
  }
  return lines.length ? lines.join('\n') : '_—_';
}

function renderDeclared(list) {
  if (!list || list.length === 0) return '_—_';
  return list.map((t) => makeBadge(t, BADGE[t])).join('\n');
}

/* ---------- 数据面板 ---------- */

const BOX_INNER = 58;

// 等宽字体里 CJK / 全角字符占两列，.padEnd 数的是码元，直接用会错位
const isWide = (ch) => {
  const c = ch.codePointAt(0);
  return (
    (c >= 0x1100 && c <= 0x115f) ||
    (c >= 0x2e80 && c <= 0xa4cf) ||
    (c >= 0xac00 && c <= 0xd7a3) ||
    (c >= 0xf900 && c <= 0xfaff) ||
    (c >= 0xfe30 && c <= 0xfe6f) ||
    (c >= 0xff00 && c <= 0xff60) ||
    (c >= 0xffe0 && c <= 0xffe6) ||
    (c >= 0x20000 && c <= 0x3fffd)
  );
};
const dwidth = (s) => [...s].reduce((n, ch) => n + (isWide(ch) ? 2 : 1), 0);
const dwidthPad = (s, w) => s + ' '.repeat(Math.max(0, w - dwidth(s)));

const boxLine = (s) => `│ ${dwidthPad(String(s), BOX_INNER)} │`;
const boxTop = () => `┌${'─'.repeat(BOX_INNER + 2)}┐`;
const boxBot = () => `└${'─'.repeat(BOX_INNER + 2)}┘`;
const boxSec = (t) => `├─ ${t} ${'─'.repeat(BOX_INNER - 1 - t.length)}┤`;

function barRow(label, n, max, width) {
  const fill = max > 0 ? Math.max(1, Math.round((n / max) * width)) : 0;
  return `${label.padEnd(13)}${'█'.repeat(fill).padEnd(width + 2)}${n}`;
}

function renderSysinfo({ user, visible, rows, stats }, config, lang) {
  const stars = visible.reduce((s, r) => s + (r.stargazers_count ?? 0), 0);
  const since = user?.created_at ? String(user.created_at).slice(0, 7) : '—';
  const focus = (lang === 'zh' ? config.focusZh : config.focusEn) ?? '—';
  const archived = rows.filter((r) => r.archived).length;

  const lines = [
    boxTop(),
    boxLine(`${'REPOS'.padEnd(12)}${String(visible.length).padEnd(5)}${'FOLLOWERS'.padEnd(12)}${user?.followers ?? 0}`),
    boxLine(`${'PROJECTS'.padEnd(12)}${String(rows.length).padEnd(5)}${'STARS'.padEnd(12)}${stars}`),
    boxLine(`${'ARCHIVED'.padEnd(12)}${String(archived).padEnd(5)}${'SINCE'.padEnd(12)}${since}`),
    boxLine(`${'FOCUS'.padEnd(12)}${focus}`),
  ];

  const top = stats.slice(0, 3);
  if (top.length) {
    const max = top[0][1];
    lines.push(boxSec('REPOS BY LANGUAGE'));
    for (const [name, n] of top) lines.push(boxLine(barRow(name, n, max, 20)));
  }
  lines.push(boxBot());
  const fence = '```';
  return `${fence}console\nrainy@github:~$ sysinfo\n${lines.join('\n')}\n${fence}`;
}

/* ---------- 写回 ---------- */

const startOf = (k) => `<!-- ${k}:START -->`;
const endOf = (k) => `<!-- ${k}:END -->`;

function splice(text, key, block) {
  const s = startOf(key);
  const e = endOf(key);
  const i = text.indexOf(s);
  const j = text.indexOf(e);
  if (i === -1 || j === -1 || j < i) return null;
  return text.slice(0, i) + s + '\n\n' + block + '\n\n' + text.slice(j);
}

/* ---------- main ---------- */

async function main() {
  const config = JSON.parse(await readFile(CONFIG_PATH, 'utf8'));
  const { user, repos, languages } = await fetchAll();
  log(`fetched ${repos.length} public repos`);

  const state = await loadState();
  const visible = pickRepos(repos, config);
  const { ordered, detected } = rankLanguages(visible, languages, state, config);
  log(`detected now: ${detected.join(', ') || 'none'}`);
  log(`cumulative languages: ${ordered.join(', ') || 'none'}`);

  const nextState = mergeState(state, visible, detected);
  const rows = buildProjectRows(visible, nextState, config);

  const byLang = new Map();
  for (const r of visible) {
    if (!r.language || LANG_SKIP.has(r.language)) continue;
    byLang.set(r.language, (byLang.get(r.language) ?? 0) + 1);
  }
  const stats = [...byLang.entries()].sort((a, b) => b[1] - a[1]);

  const blocks = {
    PROJECTS: (lang) => renderProjects(rows, lang),
    LANG: () => renderLanguages(ordered),
    STACK: () => renderDeclared(config.stack),
    TOOLS: () => renderDeclared(config.toolchain),
    SYSINFO: (lang) => renderSysinfo({ user, visible, rows, stats }, config, lang),
  };

  let touched = 0;
  if (DRY_RUN) {
    for (const [k, render] of Object.entries(blocks)) {
      log(`--- ${k} ---\n${render('zh')}\n`);
    }
  }
  for (const { file, lang } of TARGETS) {
    if (!existsSync(file)) {
      log(`skip (missing): ${file}`);
      continue;
    }
    let before = await readFile(file, 'utf8');
    let after = before;

    for (const [key, render] of Object.entries(blocks)) {
      const next = splice(after, key, render(lang));
      if (next === null) {
        log(`skip (no ${startOf(key)} markers): ${file}`);
        continue;
      }
      after = next;
    }

    if (after === before) {
      log(`unchanged: ${file}`);
      continue;
    }
    if (DRY_RUN) {
      log(`--- ${file} would be updated (dry-run) ---`);
    } else {
      await writeFile(file, after, 'utf8');
      log(`updated: ${file}`);
    }
    touched++;
  }

  // 状态文件独立写：只有内容真的变了才写
  const stateNow = JSON.stringify(nextState, null, 2) + '\n';
  const stateBefore = existsSync(STATE_PATH) ? await readFile(STATE_PATH, 'utf8') : null;
  if (stateNow !== stateBefore) {
    if (DRY_RUN) {
      log('--- state would be updated (dry-run) ---');
    } else {
      await writeFile(STATE_PATH, stateNow, 'utf8');
      log(`state updated: ${STATE_PATH}`);
    }
    touched++;
  }

  if (touched === 0) log('nothing to do');
}

main().catch((err) => {
  console.error('[profile] FAILED:', err.message);
  console.error('[profile] README and state left untouched.');
  process.exitCode = 1;
});
