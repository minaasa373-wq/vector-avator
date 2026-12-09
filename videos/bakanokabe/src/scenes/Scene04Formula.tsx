// シーン4：y＝ax。x（入ってくる情報）→ a（現実の重み）→ y（反応）。a に 0 が入ると y も 0 になる
import React from 'react';
import {interpolate, useCurrentFrame} from 'remotion';
import {Backdrop, clamp, DrawArrow, FloatIn, Marker, PopIn, Write} from '../components/Parts';
import {Sfx} from '../components/Sfx';
import {C} from '../theme';

export const MOTION_END = 170;

const ZERO = 118; // a に 0 が入るフレーム

const Box: React.FC<{left: number; sym: string; label: string; delay: number; zero?: boolean; dim?: boolean}> = ({left, sym, label, delay, zero, dim}) => {
  const frame = useCurrentFrame();
  const z = zero ? interpolate(frame, [ZERO, ZERO + 10], [0, 1], clamp) : 0;
  const d = dim ? interpolate(frame, [ZERO + 12, ZERO + 26], [1, 0.35], clamp) : 1;
  return (
    <FloatIn delay={delay} distance={14} style={{position: 'absolute', left, top: 430, width: 300, opacity: d}}>
      <div style={{height: 170, border: `6px solid ${z > 0.5 ? C.accent1 : C.ink}`, borderRadius: 18, background: C.white, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 110, color: z > 0.5 ? C.accent1 : C.ink}}>
        {zero && z > 0.5 ? (sym === 'a' ? 'a＝0' : '0') : sym}
      </div>
      <div style={{textAlign: 'center', fontSize: 40, marginTop: 14, whiteSpace: 'nowrap'}}>{label}</div>
    </FloatIn>
  );
};

export const Scene04Formula: React.FC = () => {
  const frame = useCurrentFrame();
  const fade = interpolate(frame, [ZERO + 12, ZERO + 26], [1, 0.25], clamp);
  return (
    <Backdrop>
      <Write delay={6} dur={30} style={{position: 'absolute', left: 0, right: 540, top: 120, textAlign: 'center'}}>
        <div style={{fontSize: 170, lineHeight: 1, whiteSpace: 'nowrap'}}>y ＝ a x</div>
      </Write>
      <Box left={140} sym="x" label="入ってくる情報" delay={40} />
      <div style={{position: 'absolute', left: 446, top: 485, opacity: fade}}><DrawArrow delay={54} width={130} color={C.ink} /></div>
      <Box left={580} sym="a" label="現実の重み" delay={62} zero />
      <div style={{position: 'absolute', left: 886, top: 485, opacity: fade}}><DrawArrow delay={76} width={130} color={C.ink} /></div>
      <Box left={1020} sym="y" label="反応" delay={84} zero dim />
      <PopIn delay={ZERO} style={{position: 'absolute', left: 620, top: 352}}>
        <div style={{fontSize: 40, color: C.accent1, whiteSpace: 'nowrap', transform: 'rotate(-6deg)'}}>重みゼロ…</div>
      </PopIn>
      <FloatIn delay={144} distance={14} style={{position: 'absolute', left: 140, top: 820}}>
        <div style={{fontSize: 64, whiteSpace: 'nowrap'}}>
          a が 0 なら、<Marker delay={156} color={C.accent2}>反応も 0</Marker>
        </div>
      </FloatIn>
      <Sfx name="sweep" at={8} volume={0.35} />
      <Sfx name="pop" at={40} volume={0.35} />
      <Sfx name="pop" at={62} volume={0.35} />
      <Sfx name="pop" at={84} volume={0.35} />
      <Sfx name="ng" at={ZERO} volume={0.3} />
      <Sfx name="ding" at={156} volume={0.3} />
    </Backdrop>
  );
};
