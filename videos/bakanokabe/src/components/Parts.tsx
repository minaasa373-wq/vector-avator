// どの雰囲気でも使う動きの部品。色とフォントは theme.ts から取る
// 1シーンの主役の動きは1種類に絞り、ほかはここの控えめな動きで出す
import React from 'react';
import {AbsoluteFill, Easing, interpolate, spring, useCurrentFrame, useVideoConfig} from 'remotion';
import {LABEL} from '../config';
import {BOLD, C, FONT} from '../theme';

export const clamp = {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'} as const;

// ふわっと浮かび上がって出る（基本の登場）
export const FloatIn: React.FC<{delay?: number; distance?: number; children: React.ReactNode; style?: React.CSSProperties}> = ({delay = 0, distance = 36, children, style}) => {
  const frame = useCurrentFrame();
  const p = interpolate(frame - delay, [0, 22], [0, 1], {...clamp, easing: Easing.out(Easing.cubic)});
  return <div style={{opacity: p, transform: `translateY(${(1 - p) * distance}px)`, ...style}}>{children}</div>;
};

// 横から滑り込む（ビジネス・ニュース向け）
export const SlideIn: React.FC<{delay?: number; from?: 'left' | 'right'; distance?: number; children: React.ReactNode; style?: React.CSSProperties}> = ({delay = 0, from = 'left', distance = 60, children, style}) => {
  const frame = useCurrentFrame();
  const p = interpolate(frame - delay, [0, 18], [0, 1], {...clamp, easing: Easing.out(Easing.cubic)});
  return <div style={{opacity: p, transform: `translateX(${(1 - p) * (from === 'left' ? -distance : distance)}px)`, ...style}}>{children}</div>;
};

// 弾んで出る（アイコン・数字・バッジ）。bounce を上げるほど弾む
export const PopIn: React.FC<{delay?: number; bounce?: boolean; children: React.ReactNode; style?: React.CSSProperties}> = ({delay = 0, bounce = false, children, style}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const p = spring({frame: frame - delay, fps, config: bounce ? {damping: 9, stiffness: 160} : {damping: 16, stiffness: 120}});
  return <div style={{opacity: Math.min(1, p * 2), transform: `scale(${0.6 + 0.4 * p})`, ...style}}>{children}</div>;
};

// 蛍光ペンのマーカーを左から引く
export const Marker: React.FC<{delay?: number; color?: string; children: React.ReactNode}> = ({delay = 0, color = C.accent4, children}) => {
  const frame = useCurrentFrame();
  const p = interpolate(frame - delay, [0, 16], [0, 100], {...clamp, easing: Easing.out(Easing.cubic)});
  return (
    <span style={{backgroundImage: `linear-gradient(${color}, ${color})`, backgroundSize: `${p}% 48%`, backgroundPosition: '0 90%', backgroundRepeat: 'no-repeat', padding: '0 8px'}}>
      {children}
    </span>
  );
};

// 1文字ずつ出す（タイプ表示）。1文字あたり speed フレーム
export const TypeText: React.FC<{text: string; delay?: number; speed?: number}> = ({text, delay = 0, speed = 2}) => {
  const frame = useCurrentFrame();
  const n = Math.max(0, Math.min(text.length, Math.floor((frame - delay) / speed)));
  return <span>{text.slice(0, n)}</span>;
};

// 数字のカウントアップ
export const CountUp: React.FC<{to: number; delay?: number; duration?: number; format?: (n: number) => string}> = ({to, delay = 0, duration = 30, format = (n) => n.toLocaleString()}) => {
  const frame = useCurrentFrame();
  const p = interpolate(frame - delay, [0, duration], [0, 1], {...clamp, easing: Easing.out(Easing.cubic)});
  return <span>{format(Math.round(to * p))}</span>;
};

// 見出しの丸いタグ（「何が起きている？」など）
export const SceneTag: React.FC<{children: React.ReactNode; color?: string; delay?: number}> = ({children, color = C.accent3, delay = 0}) => (
  <FloatIn delay={delay} distance={20}>
    <div style={{display: 'inline-block', background: color, color: C.ink, fontSize: 54, fontWeight: BOLD, padding: '14px 44px', borderRadius: 999, whiteSpace: 'nowrap'}}>{children}</div>
  </FloatIn>
);

// 線が描かれていく矢印
export const DrawArrow: React.FC<{delay?: number; width?: number; color?: string}> = ({delay = 0, width = 160, color = C.inkSub}) => {
  const frame = useCurrentFrame();
  const p = interpolate(frame - delay, [0, 18], [0, 1], {...clamp, easing: Easing.out(Easing.cubic)});
  const len = width - 20;
  return (
    <svg width={width} height={60} viewBox={`0 0 ${width} 60`}>
      <path d={`M10 30 L${width - 16} 30`} stroke={color} strokeWidth={8} strokeLinecap="round" strokeDasharray={len} strokeDashoffset={len * (1 - p)} fill="none" />
      <path d={`M${width - 36} 12 L${width - 12} 30 L${width - 36} 48`} stroke={color} strokeWidth={8} strokeLinecap="round" strokeLinejoin="round" fill="none" opacity={p > 0.85 ? 1 : 0} />
    </svg>
  );
};

// 丸で囲む（強調）。中心と半径を指定して要素の上に重ねる
export const DrawCircle: React.FC<{delay?: number; cx: number; cy: number; rx: number; ry: number; color?: string}> = ({delay = 0, cx, cy, rx, ry, color = C.warn}) => {
  const frame = useCurrentFrame();
  const p = interpolate(frame - delay, [0, 20], [0, 1], {...clamp, easing: Easing.out(Easing.cubic)});
  const perim = Math.PI * (3 * (rx + ry) - Math.sqrt((3 * rx + ry) * (rx + 3 * ry)));
  return (
    <svg style={{position: 'absolute', left: cx - rx - 10, top: cy - ry - 10, overflow: 'visible'}} width={rx * 2 + 20} height={ry * 2 + 20}>
      <ellipse cx={rx + 10} cy={ry + 10} rx={rx} ry={ry} fill="none" stroke={color} strokeWidth={9} strokeLinecap="round" strokeDasharray={perim} strokeDashoffset={perim * (1 - p)} />
    </svg>
  );
};

// 全シーン共通の背景：ノートの紙（青い罫線と、左の赤い余白線）
export const Backdrop: React.FC<{children: React.ReactNode}> = ({children}) => (
  <AbsoluteFill style={{background: C.bg, fontFamily: FONT, color: C.ink}}>
    <AbsoluteFill
      style={{
        backgroundImage: `repeating-linear-gradient(to bottom, transparent 0, transparent 71px, ${C.accent3} 71px, ${C.accent3} 73px)`,
        backgroundPosition: '0 36px',
        opacity: 0.75,
      }}
    />
    <div style={{position: 'absolute', left: 86, top: 0, bottom: 0, width: 3, background: '#EBA3A3'}} />
    {LABEL && <div style={{position: 'absolute', left: 120, top: 54, fontSize: 28, color: C.inkSub}}>{LABEL}</div>}
    {children}
  </AbsoluteFill>
);

// 手書きで書かれていくように、左から右へ現す（文字・図形どちらにも使える）
export const Write: React.FC<{delay?: number; dur?: number; children: React.ReactNode; style?: React.CSSProperties}> = ({delay = 0, dur = 24, children, style}) => {
  const frame = useCurrentFrame();
  const p = interpolate(frame - delay, [0, dur], [0, 100], {...clamp, easing: Easing.inOut(Easing.quad)});
  return <div style={{clipPath: `inset(-20% ${100 - p}% -20% -2%)`, ...style}}>{children}</div>;
};

// 手描き風の線（SVG の path を描いていく）。d は viewBox 内の座標
export const DrawPath: React.FC<{d: string; delay?: number; dur?: number; color?: string; width?: number; len?: number}> = ({d, delay = 0, dur = 20, color = C.ink, width = 7, len = 2000}) => {
  const frame = useCurrentFrame();
  const p = interpolate(frame - delay, [0, dur], [0, 1], {...clamp, easing: Easing.out(Easing.cubic)});
  return <path d={d} fill="none" stroke={color} strokeWidth={width} strokeLinecap="round" strokeLinejoin="round" strokeDasharray={len} strokeDashoffset={len * (1 - p)} />;
};
