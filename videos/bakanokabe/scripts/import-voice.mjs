// VOICEVOXアプリで手直しして書き出したwavを取り込み、public/voice/scNN.wav と durations.json を作り直す
// 使い方：`npm run voice:import -- "書き出したフォルダのパス"`
// ・アプリで narration.txt を読み込み（ファイル → テキスト読み込み）、直してから「音声を全て書き出し」で空のフォルダに出す
// ・ファイル名の順（VOICEVOXの「001_〜」「002_〜」）でシーン1から割り当てる。本数はシーン数と同じにする
// ・音量はアプリ側の設定に関係なく、ピークが -1dB になるようにそろえる
// ・取り込む前の音声は public/voice/backup/ に退避する
// ・取り込んだ後に `npm run voice` を実行すると、APIの声で上書きされるので注意
import {readdirSync, mkdirSync, copyFileSync, existsSync, writeFileSync, readFileSync} from 'node:fs';
import {join, dirname} from 'node:path';
import {fileURLToPath} from 'node:url';
import {execFileSync, spawnSync} from 'node:child_process';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const SCENES = JSON.parse(readFileSync(join(ROOT, 'narration.json'), 'utf8')).lines.length;
const PEAK_DB = -1;
const VOICE = join(ROOT, 'public', 'voice');
const src = process.argv[2];
if (!src || !existsSync(src)) {
  console.error('書き出したフォルダのパスを指定してください：npm run voice:import -- "C:\\Users\\...\\voice"');
  process.exit(1);
}

const files = readdirSync(src)
  .filter((f) => f.toLowerCase().endsWith('.wav'))
  .sort((a, b) => a.localeCompare(b, 'ja', {numeric: true}));
if (files.length !== SCENES) {
  console.error(`wavが${files.length}本見つかりました。シーン数と同じ${SCENES}本にしてください。`);
  files.forEach((f) => console.error('  ' + f));
  process.exit(1);
}

const ffmpeg = (args) => execFileSync('ffmpeg', ['-hide_banner', '-nostats', ...args], {encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe']});
const probe = (f) => Number(execFileSync('ffprobe', ['-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', f], {encoding: 'utf8'}).trim());
const maxVolume = (f) => {
  const r = spawnSync('ffmpeg', ['-hide_banner', '-nostats', '-i', f, '-af', 'volumedetect', '-f', 'null', '-'], {encoding: 'utf8'});
  const m = r.stderr.match(/max_volume: (-?[\d.]+) dB/);
  if (!m) throw new Error(`音量を測れませんでした：${f}`);
  return Number(m[1]);
};

const backup = join(VOICE, 'backup');
mkdirSync(backup, {recursive: true});
for (let i = 1; i <= SCENES; i++) {
  const f = join(VOICE, `sc${String(i).padStart(2, '0')}.wav`);
  if (existsSync(f)) copyFileSync(f, join(backup, `sc${String(i).padStart(2, '0')}.wav`));
}
if (existsSync(join(VOICE, 'durations.json'))) copyFileSync(join(VOICE, 'durations.json'), join(backup, 'durations.json'));

const durations = [];
files.forEach((name, i) => {
  const input = join(src, name);
  const out = join(VOICE, `sc${String(i + 1).padStart(2, '0')}.wav`);
  const gain = (PEAK_DB - maxVolume(input)).toFixed(1);
  ffmpeg(['-y', '-i', input, '-af', `volume=${gain}dB`, '-ar', '24000', '-ac', '1', out]);
  const sec = probe(out);
  durations.push(Math.round(sec * 100) / 100);
  console.log(`sc${String(i + 1).padStart(2, '0')} ${sec.toFixed(2)}s  ${gain >= 0 ? '+' : ''}${gain}dB  ← ${name}`);
});
writeFileSync(join(VOICE, 'durations.json'), JSON.stringify(durations));
console.log('\n取り込みました。続けて `npm run render:voice` で動画を書き出してください。');
console.log('元に戻すときは public/voice/backup/ の中身を public/voice/ に戻します。');
