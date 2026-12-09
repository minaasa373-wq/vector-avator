// 動画を書き出す。同じ名前のファイルがあれば上書きせず、_v2, _v3 … を付けて別名で残す
// 使い方：`npm run render`（音声なし版）／`npm run render:voice`（ナレーション版）
//         `npm run render:voice -- --name lockscreen` でファイル名の元を指定（既定は package.json の name）
import {existsSync, readFileSync, mkdirSync} from 'node:fs';
import {join, dirname} from 'node:path';
import {fileURLToPath} from 'node:url';
import {spawnSync} from 'node:child_process';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const comp = process.argv[2] ?? 'Main';
const nameIdx = process.argv.indexOf('--name');
const base = nameIdx > 0 ? process.argv[nameIdx + 1] : JSON.parse(readFileSync(join(ROOT, 'package.json'), 'utf8')).name;
const suffix = comp === 'MainVoice' ? '_voice' : '';

mkdirSync(join(ROOT, 'out'), {recursive: true});
let file = `out/${base}${suffix}.mp4`;
for (let v = 2; existsSync(join(ROOT, file)); v++) file = `out/${base}${suffix}_v${v}.mp4`;

console.log(`書き出し：${comp} → ${file}`);
const r = spawnSync('npx', ['remotion', 'render', comp, file], {cwd: ROOT, stdio: 'inherit', shell: true});
if (r.status !== 0) process.exit(r.status ?? 1);

const sec = spawnSync('ffprobe', ['-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', file], {cwd: ROOT, encoding: 'utf8'}).stdout.trim();
const vol = spawnSync('ffmpeg', ['-hide_banner', '-nostats', '-i', file, '-af', 'volumedetect', '-f', 'null', '-'], {cwd: ROOT, encoding: 'utf8'}).stderr.match(/max_volume: (-?[\d.]+) dB/);
console.log(`\n完了：${file}　長さ ${Number(sec).toFixed(1)}秒　音の最大 ${vol ? vol[1] + 'dB' : '不明'}（0dBを超えると音割れ）`);
