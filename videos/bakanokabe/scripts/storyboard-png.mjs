// storyboard/storyboard.html を PNG にする（提出用）。Edge か Chrome のヘッドレスモードで撮影する
// 使い方：`npm run storyboard`
import {existsSync, readFileSync} from 'node:fs';
import {join, dirname} from 'node:path';
import {fileURLToPath, pathToFileURL} from 'node:url';
import {spawnSync} from 'node:child_process';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const html = join(ROOT, 'storyboard', 'storyboard.html');
const png = join(ROOT, 'storyboard', 'storyboard.png');
if (!existsSync(html)) {
  console.error('storyboard/storyboard.html がありません');
  process.exit(1);
}
const candidates = [
  'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe',
  'C:/Program Files/Microsoft/Edge/Application/msedge.exe',
  'C:/Program Files/Google/Chrome/Application/chrome.exe',
  '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
  '/Applications/Microsoft Edge.app/Contents/MacOS/Microsoft Edge',
];
const browser = candidates.find(existsSync);
if (!browser) {
  console.error('Edge / Chrome が見つかりません。storyboard.html をブラウザで開いて画面を保存してください。');
  process.exit(1);
}
// 行数に合わせて高さを決める（1行あたり約105px＋見出し）
const rows = (readFileSync(html, 'utf8').match(/<tr>/g) ?? []).length || 12;
const height = 260 + rows * 105;
spawnSync(browser, ['--headless=new', '--disable-gpu', '--hide-scrollbars', '--virtual-time-budget=5000', `--window-size=1780,${height}`, `--screenshot=${png}`, pathToFileURL(html).href], {stdio: 'ignore'});
console.log(existsSync(png) ? `書き出しました：storyboard/storyboard.png（高さ${height}px。下が切れていたら storyboard-png.mjs の 105 を増やす）` : '書き出しに失敗しました');
