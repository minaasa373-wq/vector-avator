import React from 'react';
import {Audio, Sequence, staticFile} from 'remotion';

// scripts/make-sfx.mjs が作る効果音の名前
export type SfxName =
  | 'poan' | 'pop' | 'pico' | 'tap' | 'switch' | 'notify' | 'kyu' | 'lock' | 'peta' | 'kiran' | 'pinpon' | 'kirakira'
  | 'ding' | 'correct' | 'ng' | 'type' | 'check' | 'alert' | 'sweep' | 'glitch' | 'whoosh';

// 効果音全体の音量倍率（ナレーション版では Root が SFX_GAIN_VOICE を入れる）
export const SfxGain = React.createContext(1);

// 指定フレームで効果音を1回鳴らす（フレームは親Sequenceからの相対）
export const Sfx: React.FC<{name: SfxName; at: number; volume?: number}> = ({name, at, volume = 0.5}) => {
  const gain = React.useContext(SfxGain);
  return (
    <Sequence from={at} layout="none">
      <Audio src={staticFile(`sfx/${name}.wav`)} volume={volume * gain} />
    </Sequence>
  );
};
