// 各シーンの「動きが止まった瞬間」の静止画を書き出し、1枚の一覧画像（コンタクトシート）にまとめる
// 使い方
//   npm run stills              全シーン → out/check/s01.png … と out/check/contact.png
//   npm run stills -- 3 6       シーン3と6だけ
//   npm run stills -- 6@66      シーン6の66フレーム目（画面切り替えの途中などを見る）
// 書き出す前に、必ずこの画像で「チェック表」（SKILL.md）を確認する
import {mkdirSync, existsSync, rmSync} from 'node:fs';
import {join, dirname} from 'node:path';
import {fileURLToPath} from 'node:url';
import {execFileSync} from 'node:child_process';
import {bundle} from '@remotion/bundler';
import {getCompositions, renderStill} from '@remotion/renderer';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const OUT = join(ROOT, 'out', 'check');
mkdirSync(OUT, {recursive: true});

const args = process.argv.slice(2);
console.log('準備中（バンドル）…');
const serveUrl = await bundle({entryPoint: join(ROOT, 'src', 'index.ts')});
// REMOTION_BROWSER：使うブラウザ（Remotion がブラウザをダウンロードできない環境用。未設定なら Remotion の既定）
const browserExecutable = process.env.REMOTION_BROWSER || null;
const comps = (await getCompositions(serveUrl, {browserExecutable})).filter((c) => /^S\d+$/.test(c.id));

const targets = args.length
  ? args.map((a) => {
      const [n, f] = a.split('@').map(Number);
      return {comp: comps.find((c) => c.id === `S${n}`), frame: Number.isFinite(f) ? f : undefined, n};
    })
  : comps.map((c) => ({comp: c, frame: undefined, n: Number(c.id.slice(1))}));

const written = [];
for (const {comp, frame, n} of targets) {
  if (!comp) {
    console.error(`シーン${n}が見つかりません`);
    continue;
  }
  // S◯ の最後のフレーム＝動きが止まった瞬間
  const f = frame ?? comp.durationInFrames - 1;
  const name = frame === undefined ? `s${String(n).padStart(2, '0')}.png` : `s${String(n).padStart(2, '0')}_f${f}.png`;
  await renderStill({composition: comp, serveUrl, output: join(OUT, name), frame: f, browserExecutable});
  written.push(name);
  console.log(`  ${name}（${f}フレーム目）`);
}

// 全シーンのときは一覧画像も作る（3列、1枚あたり幅640）
if (!args.length && written.length) {
  const contact = join(OUT, 'contact.png');
  if (existsSync(contact)) rmSync(contact);
  const rows = Math.ceil(written.length / 3);
  execFileSync('ffmpeg', ['-v', 'error', '-y', '-framerate', '1', '-i', join(OUT, 's%02d.png'), '-vf', `scale=640:-1,tile=3x${rows}:padding=8:color=white`, '-frames:v', '1', contact]);
  console.log(`一覧：out/check/contact.png（${written.length}シーン）`);
}
