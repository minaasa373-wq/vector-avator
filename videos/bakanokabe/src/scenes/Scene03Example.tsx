// シーン3：同じ映像でも受け取り方が違う。真ん中にテレビ、左に女子学生、右に男子学生と吹き出し
import React from 'react';
import {Backdrop, DrawPath, FloatIn, PopIn, Write} from '../components/Parts';
import {Sfx} from '../components/Sfx';
import {C} from '../theme';

export const MOTION_END = 150;

const TV: React.FC = () => (
  <PopIn delay={22} style={{position: 'absolute', left: 520, top: 270, transform: 'scale(1.25)', transformOrigin: 'top left'}}>
    <svg width={340} height={290} viewBox="0 0 340 290">
      <rect x={10} y={10} width={320} height={220} rx={22} fill={C.white} stroke={C.ink} strokeWidth={7} />
      <rect x={34} y={32} width={272} height={176} rx={10} fill={C.soft3} />
      <path d="M130 230 L110 278 M210 230 L230 278" stroke={C.ink} strokeWidth={7} strokeLinecap="round" />
    </svg>
    <div style={{position: 'absolute', left: 34, top: 32, width: 272, height: 176, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 44, whiteSpace: 'nowrap'}}>出産の記録</div>
  </PopIn>
);

// 学生のアイコン（頭と肩だけ）。long=true は長い髪
const Student: React.FC<{left: number; label: string; long?: boolean; delay: number}> = ({left, label, long, delay}) => (
  <div style={{position: 'absolute', left, top: 300}}>
    <svg width={280} height={293} viewBox="0 0 220 230">
      {long && <DrawPath d="M58 100 C40 40 180 40 162 100 L170 150 M58 100 L50 150" delay={delay} dur={14} width={6} len={500} />}
      <DrawPath d="M110 30 C70 30 62 70 66 95 C72 135 148 135 154 95 C158 70 150 30 110 30 Z" delay={delay} dur={16} width={6} len={420} />
      <DrawPath d="M40 225 C45 170 80 150 110 150 C140 150 175 170 180 225" delay={delay + 8} dur={14} width={6} len={300} />
    </svg>
    <FloatIn delay={delay + 14} distance={8}>
      <div style={{textAlign: 'center', width: 280, fontSize: 44, whiteSpace: 'nowrap'}}>{label}</div>
    </FloatIn>
  </div>
);

const Bubble: React.FC<{left: number; text: string; delay: number; color: string}> = ({left, text, delay, color}) => (
  <PopIn delay={delay} bounce style={{position: 'absolute', left, top: 730}}>
    <div style={{background: C.white, border: `5px solid ${color}`, borderRadius: 34, padding: '18px 32px', fontSize: 52, whiteSpace: 'nowrap', color: C.ink}}>{text}</div>
  </PopIn>
);

export const Scene03Example: React.FC = () => (
  <Backdrop>
    <Write delay={4} dur={24} style={{position: 'absolute', left: 140, top: 96}}>
      <div style={{fontSize: 68, whiteSpace: 'nowrap'}}>同じ映像でも、受け取り方が違う</div>
    </Write>
    <Student left={150} label="女子学生" long delay={40} />
    <TV />
    <Student left={1050} label="男子学生" delay={48} />
    <Bubble left={120} text="発見があった！" delay={78} color={C.accent1} />
    <Bubble left={820} text="知ってることばかり" delay={104} color={C.inkSub} />
    <FloatIn delay={124} distance={10} style={{position: 'absolute', left: 630, top: 722}}>
      <div style={{fontSize: 110, color: C.accent1, lineHeight: 1}}>≠</div>
    </FloatIn>
    <Sfx name="sweep" at={6} volume={0.3} />
    <Sfx name="pop" at={22} volume={0.45} />
    <Sfx name="pop" at={78} volume={0.45} />
    <Sfx name="pop" at={104} volume={0.45} />
    <Sfx name="kiran" at={124} volume={0.35} />
  </Backdrop>
);
