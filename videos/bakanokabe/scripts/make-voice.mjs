// narration.json の原稿から、VOICEVOX（ローカルのエンジン）でナレーションを作り
// public/voice/scNN.wav と public/voice/durations.json を書き出す
//
// 使い方（VOICEVOXアプリを起動してから）
//   npm run voice:check          読みとアクセントの確認だけ（音声は作らない）
//   npm run voice                全シーンの音声を作る
//   npm run voice -- --only 3,5  シーン3と5だけ作り直す
//
// 原稿の直し方（narration.json）
//   lines    1行＝1シーン。読点「、」で息つぎが入る
//   readings 読み間違える語 → かな。例 {"188": "イチハチハチ", "出所": "しゅっしょ"}
//   accents  シーン番号 → 読み記号。voice:check の表示をコピーして ' の位置を動かす
//            ' の直前の音が高く、その後で下がる／ / は区切り／ 、は息つぎ／ _ は無声化
import {writeFileSync, mkdirSync, readFileSync, existsSync} from 'node:fs';
import {join, dirname} from 'node:path';
import {fileURLToPath} from 'node:url';
import {checkVoicevox, ENGINE} from './check-voicevox.mjs';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const OUT = join(ROOT, 'public', 'voice');
const DRY = process.argv.includes('--dry');
const onlyArg = process.argv[process.argv.indexOf('--only') + 1];
const ONLY = process.argv.includes('--only') ? onlyArg.split(',').map(Number) : null;

const {speaker, lines, readings = {}, accents = {}} = JSON.parse(readFileSync(join(ROOT, 'narration.json'), 'utf8'));
// 長い語から置き換える（「AI」より先に「AIエージェント」など）
const toSpeech = (s) =>
  Object.entries(readings)
    .sort((a, b) => b[0].length - a[0].length)
    .reduce((t, [k, v]) => t.split(k).join(v), s);

await checkVoicevox();
mkdirSync(OUT, {recursive: true});
const durPath = join(OUT, 'durations.json');
const durations = existsSync(durPath) ? JSON.parse(readFileSync(durPath, 'utf8')) : [];

for (const [i, line] of lines.entries()) {
  const no = i + 1;
  if (ONLY && !ONLY.includes(no)) continue;
  const q = await fetch(`${ENGINE}/audio_query?speaker=${speaker}&text=${encodeURIComponent(toSpeech(line))}`, {method: 'POST'});
  if (!q.ok) throw new Error(`audio_query に失敗しました（${q.status}）：シーン${no}`);
  const query = await q.json();
  const kana = accents[String(no)];
  if (kana) {
    const a = await fetch(`${ENGINE}/accent_phrases?speaker=${speaker}&is_kana=true&text=${encodeURIComponent(kana)}`, {method: 'POST'});
    if (!a.ok) throw new Error(`シーン${no}の読み記号が正しくありません（${a.status}）：${await a.text()}`);
    query.accent_phrases = await a.json();
    query.kana = `${kana}  ← 手直し済み`;
  }
  query.prePhonemeLength = 0.05;
  query.postPhonemeLength = 0.15;
  query.volumeScale = 1.8; // 効果音に負けないよう声を大きめに（約+5dB）。書き出し後のピークは約-4dB
  const sec =
    query.accent_phrases.reduce(
      (a, p) => a + p.moras.reduce((m, x) => m + (x.consonant_length ?? 0) + x.vowel_length, 0) + (p.pause_mora?.vowel_length ?? 0),
      0,
    ) /
      query.speedScale +
    query.prePhonemeLength +
    query.postPhonemeLength;
  durations[i] = Math.round(sec * 100) / 100;
  console.log(`sc${String(no).padStart(2, '0')} ${sec.toFixed(2)}s  ${query.kana}`);
  if (DRY) continue;
  const s = await fetch(`${ENGINE}/synthesis?speaker=${speaker}`, {
    method: 'POST',
    headers: {'Content-Type': 'application/json'},
    body: JSON.stringify(query),
  });
  if (!s.ok) throw new Error(`synthesis に失敗しました（${s.status}）：シーン${no}`);
  writeFileSync(join(OUT, `sc${String(no).padStart(2, '0')}.wav`), Buffer.from(await s.arrayBuffer()));
}

// VOICEVOXアプリで手直しするときの台本（読み替え済み、1行＝1シーン）
writeFileSync(join(ROOT, 'narration.txt'), lines.map(toSpeech).join('\n') + '\n');

const total = durations.slice(0, lines.length).reduce((a, b) => a + (b ?? 0), 0);
console.log(`\n読み上げの合計：${total.toFixed(1)}秒（${lines.length}シーン）`);
if (!DRY) {
  writeFileSync(durPath, JSON.stringify(durations.slice(0, lines.length)));
  console.log('public/voice/ に書き出しました。続けて `npm run render:voice` で動画にできます。');
}
