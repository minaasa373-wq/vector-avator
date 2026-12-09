// シーン2：バカの壁とは。レンガが1段ずつ積み上がり、外から来た吹き出しが壁に当たって跳ね返る
import React from 'react';
import {Easing, interpolate, useCurrentFrame} from 'remotion';
import {Backdrop, clamp, DrawPath, FloatIn, Marker, Write} from '../components/Parts';
import {Sfx} from '../components/Sfx';
import {C} from '../theme';

export const MOTION_END = 150;

const ROWS = 5; // レンガの段
const ROW_AT = (r: number) => 30 + r * 8; // 段ごとの登場フレーム
const HIT = 92; // 吹き出しが壁に当たるフレーム

// 横向きの人（耳をふさいでいる）
const Person: React.FC = () => (
  <svg width={260} height={380} viewBox="0 0 260 380" style={{position: 'absolute', left: 150, top: 330}}>
    <DrawPath d="M150 40 C95 40 80 95 95 130 C105 155 135 165 160 160 C175 158 180 140 178 125 L196 118 L180 100 C185 65 175 40 150 40 Z" delay={20} dur={22} width={6} len={700} />
    <DrawPath d="M135 165 L130 200 C70 210 55 260 50 360 M140 200 C200 210 215 260 220 360" delay={30} dur={20} width={6} len={700} />
    <DrawPath d="M120 98 C112 84 128 74 136 88 C142 100 130 112 120 104" delay={44} dur={10} width={5} color={C.accent1} len={120} />
  </svg>
);

const Wall: React.FC = () => {
  const frame = useCurrentFrame();
  const bricks: React.ReactNode[] = [];
  for (let r = 0; r < ROWS; r++) {
    const y = interpolate(frame - ROW_AT(r), [0, 10], [-40, 0], {...clamp, easing: Easing.out(Easing.back(1.6))});
    const o = interpolate(frame - ROW_AT(r), [0, 4], [0, 1], clamp);
    const top = 640 - (r + 1) * 62;
    const widths = r % 2 === 0 ? [80, 80] : [40, 80, 40]; // 段ごとに継ぎ目をずらす
    let x = 450;
    widths.forEach((w, c) => {
      bricks.push(
        <div key={`${r}-${c}`} style={{position: 'absolute', left: x, top: top + y, width: w, height: 62, opacity: o, background: '#E7B49A', border: `4px solid ${C.ink}`, borderRadius: 3, boxSizing: 'border-box'}} />,
      );
      x += w;
    });
  }
  return <>{bricks}</>;
};

// 外から来て壁で跳ね返る吹き出し
const Bubble: React.FC = () => {
  const frame = useCurrentFrame();
  const inX = interpolate(frame, [62, HIT], [1180, 640], {...clamp, easing: Easing.in(Easing.quad)});
  const back = interpolate(frame, [HIT, HIT + 22], [0, 260], {...clamp, easing: Easing.out(Easing.cubic)});
  const rot = interpolate(frame, [HIT, HIT + 22], [0, 14], clamp);
  const o = interpolate(frame, [62, 68], [0, 1], clamp);
  return (
    <div style={{position: 'absolute', left: inX + back, top: 400, opacity: o, transform: `rotate(${rot}deg)`, transformOrigin: 'left center'}}>
      <div style={{background: C.white, border: `5px solid ${C.ink}`, borderRadius: 40, padding: '18px 34px', fontSize: 46, whiteSpace: 'nowrap'}}>知らない話</div>
    </div>
  );
};

export const Scene02Wall: React.FC = () => (
  <Backdrop>
    <div style={{position: 'absolute', left: 140, top: 80}}>
      <Write delay={4} dur={16}>
        <div style={{fontSize: 72, lineHeight: 1.3, whiteSpace: 'nowrap'}}>バカの壁 ＝</div>
      </Write>
      <Write delay={14} dur={26}>
        <div style={{fontSize: 60, lineHeight: 1.35, whiteSpace: 'nowrap'}}>知りたくないことを、自分で締め出す壁</div>
      </Write>
    </div>
    <Person />
    <Wall />
    <Bubble />
    <FloatIn delay={HIT + 18} distance={10} style={{position: 'absolute', left: 900, top: 300}}>
      <div style={{fontSize: 64, color: C.accent1, whiteSpace: 'nowrap', transform: 'rotate(8deg)'}}>ボヨン</div>
    </FloatIn>
    <div style={{position: 'absolute', left: 140, top: 790}}>
      <FloatIn delay={118} distance={16}>
        <div style={{fontSize: 70, whiteSpace: 'nowrap'}}>
          「話せばわかる」は<Marker delay={134} color={C.accent2}>大うそ</Marker>
        </div>
      </FloatIn>
    </div>
    <Sfx name="sweep" at={6} volume={0.3} />
    {Array.from({length: ROWS}, (_, r) => (
      <Sfx key={r} name="tap" at={ROW_AT(r)} volume={0.35} />
    ))}
    <Sfx name="pop" at={HIT} volume={0.5} />
    <Sfx name="ding" at={134} volume={0.35} />
  </Backdrop>
);
