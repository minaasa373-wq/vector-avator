// VOICEVOXエンジンが動いているか、話者が使えるかを確かめる
// 使い方：`npm run voicevox`（make-voice.mjs も最初にこれを呼ぶ）
import {readFileSync} from 'node:fs';
import {join, dirname} from 'node:path';
import {fileURLToPath} from 'node:url';

export const ENGINE = 'http://127.0.0.1:50021';
const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');

export const checkVoicevox = async () => {
  const {speaker, speakerName} = JSON.parse(readFileSync(join(ROOT, 'narration.json'), 'utf8'));
  let version;
  try {
    const r = await fetch(`${ENGINE}/version`, {signal: AbortSignal.timeout(3000)});
    version = (await r.text()).replace(/"/g, '');
  } catch {
    console.error('VOICEVOXに接続できません。VOICEVOXアプリを起動してから、もう一度実行してください。');
    process.exit(2);
  }
  const speakers = await (await fetch(`${ENGINE}/speakers`)).json();
  const style = speakers.flatMap((s) => s.styles.map((st) => ({name: `${s.name}（${st.name}）`, id: st.id}))).find((s) => s.id === speaker);
  if (!style) {
    console.error(`話者ID ${speaker}（${speakerName}）が見つかりません。narration.json の speaker を確認してください。`);
    process.exit(3);
  }
  console.log(`VOICEVOX ${version} 起動中／話者：${style.name}（ID ${speaker}）`);
  return style;
};

if (process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1]) await checkVoicevox();
