// 効果音をコードで合成して public/sfx/*.wav に書き出す（外部素材を使わないため権利の心配なし）
// 使い方：`npm run sfx`
//   poan ふわっと上がる丸い音（タイトル・安心）  pop ポン（要素が出る）      pico ピコッ（アイコン）
//   tap  画面を押す                           switch カチッ（スイッチ）   notify 通知チャイム
//   kyu  丸を描く・強調                         lock 鍵がかかる            peta 紙を貼る
//   kiran キラン（完了）                        pinpon 大事なお知らせ      kirakira エンディング
//   ding 澄んだベル（タイトル・強調）            correct 正解・OK           ng NGのブザー
//   type タイピング1打                         check チェックが入る        alert 注意（2音）
//   sweep 線が描かれる                         glitch ノイズ（テック系）   whoosh 場面転換
import {writeFileSync, mkdirSync} from 'node:fs';
import {join, dirname} from 'node:path';
import {fileURLToPath} from 'node:url';

const RATE = 44100;
const OUT = join(dirname(fileURLToPath(import.meta.url)), '..', 'public', 'sfx');
mkdirSync(OUT, {recursive: true});

const writeWav = (name, samples) => {
  const data = Buffer.alloc(samples.length * 2);
  samples.forEach((s, i) => data.writeInt16LE(Math.round(Math.max(-1, Math.min(1, s)) * 32767), i * 2));
  const h = Buffer.alloc(44);
  h.write('RIFF', 0);
  h.writeUInt32LE(36 + data.length, 4);
  h.write('WAVEfmt ', 8);
  h.writeUInt32LE(16, 16);
  h.writeUInt16LE(1, 20);
  h.writeUInt16LE(1, 22);
  h.writeUInt32LE(RATE, 24);
  h.writeUInt32LE(RATE * 2, 28);
  h.writeUInt16LE(2, 32);
  h.writeUInt16LE(16, 34);
  h.write('data', 36);
  h.writeUInt32LE(data.length, 40);
  writeFileSync(join(OUT, `${name}.wav`), Buffer.concat([h, data]));
};

const render = (sec, fn) => Array.from({length: Math.floor(sec * RATE)}, (_, i) => fn(i / RATE));
const env = (t, a, d) => (t < 0 ? 0 : t < a ? t / a : Math.exp(-(t - a) / d));
const sine = (f, t) => Math.sin(2 * Math.PI * f * t);
const bell = (f, t, d = 0.3) => (t < 0 ? 0 : (sine(f, t) * 0.6 + sine(f * 2, t) * 0.15 + sine(f * 3, t) * 0.05) * env(t, 0.004, d));
const noise = (k) => {
  let lp = 0;
  return () => (lp += k * (Math.random() * 2 - 1 - lp));
};

writeWav('poan', render(0.9, (t) => {
  const f = 520 + 260 * (1 - Math.exp(-t * 18));
  return (sine(f, t) * 0.6 + sine(f * 2, t) * 0.1) * env(t, 0.02, 0.28) * 0.6;
}));
writeWav('pop', render(0.15, (t) => sine(900 - 2400 * t, t) * env(t, 0.003, 0.04) * 0.55));
writeWav('pico', render(0.16, (t) => sine(t < 0.05 ? 1320 : 1760, t) * env(t, 0.002, 0.05) * 0.4));
{
  const n = noise(0.35);
  writeWav('tap', render(0.07, (t) => (n() * 0.6 + sine(1800, t) * 0.4) * env(t, 0.001, 0.012) * 0.7));
}
writeWav('switch', render(0.12, (t) => (sine(2400, t) * env(t, 0.001, 0.008) + sine(1600, t - 0.04) * env(t - 0.04, 0.001, 0.012)) * 0.5));
writeWav('notify', render(0.8, (t) => (bell(1318.5, t, 0.18) + bell(1760, t - 0.12, 0.3)) * 0.55));
writeWav('kyu', render(0.35, (t) => sine(500 + 1400 * (t / 0.35) ** 0.7, t) * Math.sin((Math.PI * t) / 0.35) * 0.3));
{
  const n = noise(0.5);
  writeWav('lock', render(0.25, (t) => (n() * 0.7 + sine(900, t) * 0.3) * (env(t, 0.001, 0.01) + env(t - 0.09, 0.001, 0.015)) * 0.7));
}
{
  const n = noise(0.08);
  writeWav('peta', render(0.18, (t) => (n() * 3 + sine(180, t) * 0.3) * env(t, 0.002, 0.04) * 0.8));
}
writeWav('kiran', render(0.9, (t) => (bell(1568, t, 0.15) + bell(2093, t - 0.08, 0.35)) * 0.45));
writeWav('pinpon', render(1.3, (t) => (bell(987.8, t, 0.35) + bell(784, t - 0.35, 0.5)) * 0.55));
writeWav('kirakira', render(1.4, (t) => [1568, 1760, 2093, 2349, 2637, 3136].reduce((s, f, i) => s + bell(f, t - i * 0.07, 0.25), 0) * 0.25));
writeWav('ding', render(1.2, (t) => (sine(1046.5, t) * 0.5 + sine(2093, t) * 0.18 + sine(3139.5, t) * 0.07) * env(t, 0.004, 0.35) * 0.7));
writeWav('correct', render(0.6, (t) => {
  const a = sine(880, t) * env(t, 0.004, 0.12) * (t < 0.12 ? 1 : 0.4);
  const b = t > 0.1 ? sine(1318.5, t - 0.1) * env(t - 0.1, 0.004, 0.18) : 0;
  return (a + b) * 0.45;
}));
writeWav('ng', render(0.5, (t) => {
  const on = t < 0.18 || (t > 0.24 && t < 0.44);
  return on ? (Math.tanh(4 * sine(150, t)) * 0.5 + Math.tanh(4 * sine(152, t)) * 0.5) * 0.32 : 0;
}));
{
  const n = noise(0.5);
  writeWav('type', render(0.05, (t) => (n() * 0.7 + sine(2200, t) * 0.3) * env(t, 0.001, 0.008) * 0.7));
}
writeWav('check', render(0.18, (t) => sine(1567.98, t) * env(t, 0.002, 0.05) * 0.5));
writeWav('alert', render(0.7, (t) => {
  const f = Math.floor(t / 0.12) % 2 === 0 ? 988 : 784;
  return sine(f, t) * (t % 0.12 < 0.1 ? 1 : 0) * Math.min(1, (0.7 - t) * 8) * 0.35;
}));
writeWav('sweep', render(0.5, (t) => Math.sin(2 * Math.PI * (400 + 1600 * (t / 0.5)) * t) * Math.sin((Math.PI * t) / 0.5) * 0.25));
{
  const n = noise(0.9);
  writeWav('glitch', render(0.3, (t) => (Math.floor(t / 0.03) % 2 ? n() : sine(220 + Math.floor(t / 0.03) * 90, t)) * env(t, 0.002, 0.12) * 0.4));
}
{
  // 場面転換：ふわっとした風の音。ナレーションの邪魔にならないよう、鳴らす側でも音量を絞る
  const len = 0.5;
  let lp = 0;
  writeWav('whoosh', render(len, (t) => {
    const p = t / len;
    lp += (0.015 + 0.12 * Math.sin(Math.PI * p)) * (Math.random() * 2 - 1 - lp);
    return lp * Math.sin(Math.PI * p) ** 2 * 1.6;
  }));
}

console.log('効果音を書き出しました：', OUT);
