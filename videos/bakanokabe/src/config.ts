// 動画全体の決まり。ここの数値は過去の制作で好評だった値なので、頼まれない限り変えない
export const FPS = 30;
export const W = 1920; // 縦型なら 1080
export const H = 1080; // 縦型なら 1920

// 静止時間：シーンの「動き」と「ナレーション」の両方が終わってから3秒止めて、次へ切り替える
export const HOLD = 3 * FPS;
// 場面転換のクロスフェード（次のシーンが重なってくるフレーム数）
export const FADE = 15;
// 最後のシーンのフェードアウト
export const LAST_FADE = 25;
// シーンが出てから読み始めるまで（0.4秒）
export const VOICE_START = 12;

// 音量
export const BGM_FILE = 'bgm/jitakunite.mp3';
export const BGM_DB = -16; // BGMの音量（元の曲から何dB下げるか）。「自宅にて」は元の音量がパステルハウスより約9dB小さいので -16（同じ聞こえ方）
export const BGM_VOLUME = 10 ** (BGM_DB / 20); // -16dB ＝ 元の約16%
export const SFX_GAIN_VOICE = 0.6; // ナレーション版は声を聞き取りやすくするため効果音を6割に
export const WHOOSH_VOLUME = 0.15; // 場面転換の音は控えめに

// クレジット（最後のシーンの下に、音声なし版にも必ず出す）
export const CREDIT_BGM = 'BGM：フリーBGM「自宅にて」 作（編）曲：KK（DOVA-SYNDROME）';
export const CREDIT_VOICE = '音声：Irodori-TTS';

// 画面左上のラベル（不要なら空文字）
export const LABEL = '';

// 司会役（vector-avator のラビ）：右下の付箋に、胸から上を映す。説明の図と文字は x < CONTENT_RIGHT に収める
export const RABI = {left: 1436, top: 548, w: 420, h: 480, bg: '#FFF1A8'};
export const CONTENT_RIGHT = 1380;
