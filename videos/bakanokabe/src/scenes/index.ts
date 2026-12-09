// シーンの並び。narration.json の lines（＝ vector-avator の台本 L01〜L05）と同じ順・同じ数にする
// motionEnd：動きが止まるフレーム／extra：音声なし版だけ足す読む時間（フレーム）
// scripts/rabi_sync.py が MOTION_END をこのファイルの並び順で読む
import React from 'react';
import {MOTION_END as M1, Scene01Title} from './Scene01Title';
import {MOTION_END as M2, Scene02Wall} from './Scene02Wall';
import {MOTION_END as M3, Scene03Example} from './Scene03Example';
import {MOTION_END as M4, Scene04Formula} from './Scene04Formula';
import {MOTION_END as M5, Scene05Summary} from './Scene05Summary';

export type SceneDef = {Scene: React.FC; motionEnd: number; extra?: number};

export const SCENES: SceneDef[] = [
  {Scene: Scene01Title, motionEnd: M1},
  {Scene: Scene02Wall, motionEnd: M2, extra: 30},
  {Scene: Scene03Example, motionEnd: M3, extra: 30},
  {Scene: Scene04Formula, motionEnd: M4, extra: 30},
  {Scene: Scene05Summary, motionEnd: M5, extra: 30},
];
