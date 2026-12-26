import { renderPortrait } from './image.js';

const RESET = '\x1b[0m';
const palette = {
  cyan: '\x1b[38;2;102;213;220m',
  blue: '\x1b[38;2;133;164;255m',
  white: '\x1b[38;2;239;243;252m',
  muted: '\x1b[38;2;145;158;181m',
  green: '\x1b[38;2;119;220;169m',
  gold: '\x1b[38;2;235;190;116m',
  dim: '\x1b[2m',
  bold: '\x1b[1m',
};
const paint = (text, color, enabled) => enabled ? `${color}${text}${RESET}` : text;
const stripAnsi = (text) => text.replace(/\x1b\[[0-9;]*m/g, '');
const length = (text) => [...stripAnsi(text)].length;
const fit = (text, width) => text + ' '.repeat(Math.max(0, width - length(text)));
const line = (width, enabled) => paint(`  ${'─'.repeat(width - 4)}`, palette.dim + palette.muted, enabled);

function wrap(text, width) {
  const words = String(text).split(/\s+/);
  const rows = [];
  let row = '';
  for (const word of words) {
    const candidate = row ? `${row} ${word}` : word;
    if (candidate.length > width && row) { rows.push(row); row = word; }
    else row = candidate;
  }
  if (row) rows.push(row);
  return rows;
}

function heading(label, enabled) {
  return `${paint('◆', palette.cyan, enabled)}  ${paint(label.toUpperCase(), palette.white + palette.bold, enabled)}`;
}

function detailRows(profile, activity, enabled, width) {
  const rows = [
    paint(profile.name, palette.white + palette.bold, enabled),
    paint(profile.title, palette.cyan, enabled),
    ...wrap(profile.tagline, Math.max(22, width)),
    '',
    heading('A little about me', enabled),
    `${paint('⌖', palette.blue, enabled)}  ${profile.location}`,
    `${paint('✉', palette.blue, enabled)}  ${profile.contact}`,
    '',
    heading('Around the web', enabled),
  ];
  for (const [label, url] of profile.links) {
    rows.push(`${paint('↗', palette.cyan, enabled)}  ${paint(label, palette.white, enabled)}  ${paint(url, palette.muted, enabled)}`);
  }
  rows.push('', line(width + 4, enabled), heading('Recent GitHub activity', enabled));

  if (activity.status === 'ok') {
    for (const event of activity.events) {
      const wrapped = wrap(event.summary, Math.max(20, width - 13));
      rows.push(`${paint('●', palette.green, enabled)}  ${wrapped[0]}${event.ago ? `  ${paint(event.ago, palette.muted + palette.dim, enabled)}` : ''}`);
      for (const continuation of wrapped.slice(1)) rows.push(`   ${continuation}`);
    }
  } else {
    const messages = {
      empty: 'No recent public events. More activity will appear here.',
      unconfigured: 'Set a GitHub username in src/profile.js to enable this section.',
      'not-found': 'GitHub account not found. Check the configured username.',
      'rate-limited': 'GitHub API rate limit reached. Try again in a little while.',
      unavailable: 'Live activity is unavailable right now. The profile is still online.',
    };
    rows.push(`${paint('—', palette.gold, enabled)}  ${messages[activity.status] || messages.unavailable}`);
  }
  return rows;
}

export async function renderProfile(profile, activity, options = {}) {
  const enabled = Boolean(options.color && process.stdout.isTTY && !process.env.NO_COLOR);
  const terminalWidth = Math.max(60, options.width || process.stdout.columns || 100);
  const sideBySide = terminalWidth >= 150;
  const portraitWidth = sideBySide ? 64 : Math.min(76, terminalWidth - 4);
  const portrait = await renderPortrait(profile.portrait, portraitWidth, enabled);
  const detailWidth = sideBySide ? Math.min(64, terminalWidth - portraitWidth - 12) : terminalWidth - 8;
  const details = detailRows(profile, activity, enabled, detailWidth);
  const out = [''];
  const brand = `${paint('✦', palette.cyan, enabled)}  ${paint('PRASHANT BARTAULA', palette.white + palette.bold, enabled)}  ${paint('TERMINAL PROFILE', palette.muted + palette.dim, enabled)}`;
  out.push(`  ${brand}`, `  ${line(terminalWidth - 2, enabled)}`, '');

  if (sideBySide) {
    const height = Math.max(portrait.length, details.length);
    for (let i = 0; i < height; i += 1) {
      const left = portrait[i] || ' '.repeat(portraitWidth);
      const right = details[i] || '';
      out.push(`  ${left}   ${right}`);
    }
  } else {
    for (const row of portrait) out.push(`  ${row}`);
    out.push('');
    for (const row of details) out.push(`  ${row}`);
  }
  out.push('', `  ${paint('Made with Node.js', palette.muted + palette.dim, enabled)}  ${paint('·', palette.dim, enabled)}  ${paint(`github.com/${profile.githubUsername}`, palette.muted + palette.dim, enabled)}`, '');
  return out.join('\n');
}
