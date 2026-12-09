// シーン5：まとめ。「わかったつもり」がいちばんの壁。最後に、右下のラビへ赤ペンのツッコミ矢印。下に参考文献
// （クレジットは Root が最後のシーンの下に出す）
import React from 'react';
import {Backdrop, DrawPath, FloatIn, Marker, SceneTag, Write} from '../components/Parts';
import {Sfx} from '../components/Sfx';
import {C} from '../theme';

export const MOTION_END = 150;

export const Scene05Summary: React.FC = () => (
  <Backdrop>
    <div style={{position: 'absolute', left: 140, top: 96}}>
      <SceneTag delay={4} color={C.accent3}>まとめ</SceneTag>
    </div>
    <div style={{position: 'absolute', left: 140, top: 290}}>
      <Write delay={20} dur={26}>
        <div style={{fontSize: 104, lineHeight: 1.3, whiteSpace: 'nowrap'}}>「わかったつもり」が</div>
      </Write>
      <Write delay={44} dur={22}>
        <div style={{fontSize: 104, lineHeight: 1.3, whiteSpace: 'nowrap'}}>
          <Marker delay={72} color={C.accent2}>いちばんの壁</Marker>
        </div>
      </Write>
    </div>
    <FloatIn delay={112} distance={10} style={{position: 'absolute', left: 900, top: 640}}>
      <div style={{fontSize: 44, color: C.accent1, whiteSpace: 'nowrap', transform: 'rotate(-4deg)'}}>話している本人も？</div>
    </FloatIn>
    <svg width={1920} height={1080} style={{position: 'absolute', inset: 0}}>
      <DrawPath d="M1200 720 C1290 760 1330 790 1400 800 M1372 770 L1404 801 L1366 820" delay={118} dur={18} color={C.accent1} width={6} len={420} />
    </svg>
    <FloatIn delay={88} distance={8} style={{position: 'absolute', left: 140, top: 880}}>
      <div style={{fontSize: 30, color: C.inkSub, whiteSpace: 'nowrap'}}>参考：養老孟司『バカの壁』（新潮新書、2003年）</div>
    </FloatIn>
    <Sfx name="pop" at={4} volume={0.35} />
    <Sfx name="sweep" at={22} volume={0.3} />
    <Sfx name="kiran" at={72} volume={0.35} />
    <Sfx name="kyu" at={118} volume={0.3} />
  </Backdrop>
);
