// タイムラインの組み立て。シーンの追加は scenes/index.ts だけで済むので、ここは基本さわらない
//   Main      音声なし版：各シーン ＝ 動き（＋extra）＋ 3秒静止
//   MainVoice ナレーション版：各シーン ＝ max(動き, 0.4秒＋読み上げ) ＋ 3秒静止
//   S1, S2 …  確認用：シーン単体。最後のフレーム＝動きが止まった瞬間（npm run stills が使う）
import React from 'react';
import {AbsoluteFill, Audio, Composition, interpolate, OffthreadVideo, Sequence, staticFile, useCurrentFrame} from 'remotion';
import VOICE_SEC from '../public/voice/durations.json';
import {BGM_FILE, BGM_VOLUME, CONTENT_RIGHT, CREDIT_BGM, CREDIT_VOICE, FADE, FPS, H, HOLD, LAST_FADE, RABI, SFX_GAIN_VOICE, VOICE_START, W, WHOOSH_VOLUME} from './config';
import {clamp} from './components/Parts';
import {Sfx, SfxGain} from './components/Sfx';
import {SCENES} from './scenes';
import {C, FONT} from './theme';

type Mode = 'normal' | 'voice';
const voiceFrames = (i: number) => Math.ceil(((VOICE_SEC as number[])[i] ?? 0) * FPS);

const timeline = (mode: Mode) => {
  const durations = SCENES.map((s, i) => {
    const body = mode === 'voice' ? Math.max(s.motionEnd, VOICE_START + voiceFrames(i)) : s.motionEnd + (s.extra ?? 0);
    return body + HOLD + FADE;
  });
  const starts = durations.reduce<number[]>((acc, d, i) => [...acc, acc[i] + d - FADE], [0]).slice(0, SCENES.length);
  const end = starts[SCENES.length - 1] + durations[SCENES.length - 1] - FADE + LAST_FADE;
  return {durations, starts, end};
};
const TIMELINES = {normal: timeline('normal'), voice: timeline('voice')};

const bgmVolume = (end: number) => (f: number) => interpolate(f, [0, 30, end - 3 * FPS, end], [0, BGM_VOLUME, BGM_VOLUME, 0], clamp);

const FadeWrap: React.FC<{children: React.ReactNode; fadeIn: boolean; fadeOutAt?: number}> = ({children, fadeIn, fadeOutAt}) => {
  const frame = useCurrentFrame();
  let opacity = fadeIn ? interpolate(frame, [0, FADE], [0, 1], clamp) : 1;
  if (fadeOutAt !== undefined) opacity *= interpolate(frame, [fadeOutAt, fadeOutAt + LAST_FADE], [1, 0], clamp);
  return <AbsoluteFill style={{opacity}}>{children}</AbsoluteFill>;
};

// 司会役のラビ（vector-avator で撮った胸から上の映像）を、右下の付箋に重ねる。映像の時間はナレーション版の全体と同じ
const Rabi: React.FC<{end: number}> = ({end}) => {
  const frame = useCurrentFrame();
  const o = interpolate(frame, [0, 12, end - LAST_FADE, end], [0, 1, 1, 0], clamp);
  return (
    <div style={{position: 'absolute', left: RABI.left, top: RABI.top, width: RABI.w, height: RABI.h, opacity: o, transform: 'rotate(-1.5deg)'}}>
      <div style={{position: 'absolute', inset: 0, background: RABI.bg, boxShadow: '6px 8px 0 rgba(60,50,20,0.12)', overflow: 'hidden'}}>
        <OffthreadVideo src={staticFile('rabi/presenter.mp4')} muted style={{width: '100%', height: '100%', objectFit: 'cover'}} />
      </div>
      <div style={{position: 'absolute', left: RABI.w / 2 - 80, top: -18, width: 160, height: 40, background: 'rgba(210,215,225,0.75)', transform: 'rotate(2deg)'}} />
    </div>
  );
};

// 最後のシーンの下に出すクレジット。音声なし版にもBGMのクレジットは必ず出す
const Credit: React.FC<{voice: boolean}> = ({voice}) => {
  const frame = useCurrentFrame();
  const o = interpolate(frame, [20, 40], [0, 1], clamp);
  return (
    <div style={{position: 'absolute', left: 140, width: CONTENT_RIGHT - 140, bottom: 48, fontFamily: FONT, fontSize: 26, color: C.inkSub, opacity: o}}>
      {CREDIT_BGM}
      {voice && `　／　${CREDIT_VOICE}`}
    </div>
  );
};

const Main: React.FC<{mode: Mode}> = ({mode}) => {
  const {durations, starts, end} = TIMELINES[mode];
  const voice = mode === 'voice';
  return (
    <SfxGain.Provider value={voice ? SFX_GAIN_VOICE : 1}>
      <AbsoluteFill style={{background: C.bg}}>
        <Audio src={staticFile(BGM_FILE)} volume={bgmVolume(end)} />
        {/* ナレーション：scripts/rabi_sync.py が各行を「シーンの開始＋VOICE_START」に置いた1本の音声 */}
        {voice && <Audio src={staticFile('voice/narration.wav')} />}
        {SCENES.map(({Scene}, i) => {
          const last = i === SCENES.length - 1;
          return (
            <Sequence key={i} from={starts[i]} durationInFrames={last ? end - starts[i] : durations[i]}>
              <FadeWrap fadeIn={i > 0} fadeOutAt={last ? end - starts[i] - LAST_FADE : undefined}>
                <Scene />
                {last && <Credit voice={voice} />}
              </FadeWrap>
            </Sequence>
          );
        })}
        {voice && <Rabi end={end} />}
        {starts.slice(1).map((at) => (
          <Sfx key={at} name="whoosh" at={at - 4} volume={WHOOSH_VOLUME} />
        ))}
      </AbsoluteFill>
    </SfxGain.Provider>
  );
};

export const RemotionRoot: React.FC = () => (
  <>
    <Composition id="Main" component={Main} durationInFrames={TIMELINES.normal.end} fps={FPS} width={W} height={H} defaultProps={{mode: 'normal' as Mode}} />
    <Composition id="MainVoice" component={Main} durationInFrames={TIMELINES.voice.end} fps={FPS} width={W} height={H} defaultProps={{mode: 'voice' as Mode}} />
    {SCENES.map(({Scene, motionEnd}, i) => (
      <Composition key={i} id={`S${i + 1}`} component={Scene} durationInFrames={motionEnd + 1} fps={FPS} width={W} height={H} />
    ))}
  </>
);
