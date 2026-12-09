// シーン1：タイトル。手描きの本と、手書きで書かれるタイトル。「1分」を赤ペンで丸く囲む
import React from 'react';
import {Backdrop, DrawCircle, DrawPath, FloatIn, Write} from '../components/Parts';
import {Sfx} from '../components/Sfx';
import {C} from '../theme';

export const MOTION_END = 96;

// 手描きの本（実物の表紙ではなく、四角と背の線だけ）
const Book: React.FC = () => (
  <div style={{position: 'absolute', left: 150, top: 330, width: 330, height: 440, transform: 'rotate(-4deg)'}}>
    <svg width={330} height={440} viewBox="0 0 330 440" style={{position: 'absolute', inset: 0, overflow: 'visible'}}>
      <rect x={12} y={12} width={306} height={416} rx={6} fill={C.white} opacity={0.9} />
      <DrawPath d="M14 16 L316 12 L320 426 L12 430 Z" delay={4} dur={22} width={6} len={1500} />
      <DrawPath d="M52 14 L50 428" delay={20} dur={10} width={4} color={C.inkSub} len={420} />
    </svg>
    <FloatIn delay={26} distance={12} style={{position: 'absolute', left: 74, top: 50, right: 20}}>
      <div style={{fontSize: 54, lineHeight: 1.1, writingMode: 'vertical-rl', height: 250, whiteSpace: 'nowrap'}}>バカの壁</div>
      <div style={{position: 'absolute', left: 4, top: 290, fontSize: 30, color: C.inkSub, whiteSpace: 'nowrap'}}>養老孟司</div>
    </FloatIn>
  </div>
);

export const Scene01Title: React.FC = () => (
  <Backdrop>
    <Book />
    <div style={{position: 'absolute', left: 580, top: 340}}>
      <Write delay={14} dur={20}>
        <div style={{fontSize: 92, lineHeight: 1.2, whiteSpace: 'nowrap'}}>1分でわかる</div>
      </Write>
      <Write delay={34} dur={30}>
        <div style={{fontSize: 168, lineHeight: 1.25, whiteSpace: 'nowrap', marginLeft: -24}}>「バカの壁」</div>
      </Write>
      <FloatIn delay={66} distance={16}>
        <div style={{fontSize: 44, color: C.inkSub, marginTop: 18, whiteSpace: 'nowrap'}}>養老孟司（新潮新書）の要点</div>
      </FloatIn>
    </div>
    <DrawCircle delay={76} cx={636} cy={396} rx={70} ry={62} color={C.accent1} />
    <Sfx name="poan" at={6} />
    <Sfx name="sweep" at={36} volume={0.35} />
    <Sfx name="kyu" at={76} volume={0.4} />
  </Backdrop>
);
