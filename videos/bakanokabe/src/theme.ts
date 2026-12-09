// 雰囲気：手書き・ノート風（references/moods.md）。本の要点まとめ向き
// 紙の白＋青い罫線＋青インク・赤ペン・蛍光黄。フォントは Zen Kurenaido
// （キー名は変えない。どのシーンも C.bg / C.ink / C.accent1 … で色を指定する）
//
// フォントは Google Fonts から読まず、public/fonts のファイル（SIL OFL 1.1、OFL.txt）から読む。
// ネットワークの制限がある環境でも、同じ字形で書き出せるようにするため
import {continueRender, delayRender, staticFile} from 'remotion';

const FAMILY = 'Zen Kurenaido';
if (typeof document !== 'undefined' && !document.fonts.check(`16px "${FAMILY}"`)) {
  const handle = delayRender('Zen Kurenaido を読み込み中');
  const face = new FontFace(FAMILY, `url(${staticFile('fonts/ZenKurenaido-Regular.ttf')}) format('truetype')`);
  face
    .load()
    .then((f) => {
      document.fonts.add(f);
      continueRender(handle);
    })
    .catch((e) => {
      console.error(e);
      continueRender(handle);
    });
}
export const FONT = `"${FAMILY}", sans-serif`;
export const BOLD = 400; // Zen Kurenaido は 400 だけ

export const C = {
  bg: '#FBFAF4', // ノートの紙
  bgSub: '#F2F0E6', // 紙の影・カード
  ink: '#1D3A70', // 青インク（紙の上で約11:1）
  inkSub: '#3F5784', // 補足（約7:1）
  accent1: '#D33A3A', // 赤ペン
  accent2: '#FFE45C', // 蛍光ペン（黄）
  accent3: '#BCD4F0', // 罫線の青
  accent4: '#FFF1A8', // 付箋の黄
  soft1: '#FBE3E3',
  soft2: '#FFF6C9',
  soft3: '#E6EFFA',
  soft4: '#FFF8D6',
  warn: '#C42F2F', // 赤ペン（白地で約5.6:1）
  ok: '#1F7A5A',
  white: '#FFFFFF',
  gray: '#9AA3B5',
};
