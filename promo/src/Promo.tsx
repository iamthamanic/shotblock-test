import React from 'react';
import { AbsoluteFill, Audio, interpolate, staticFile, useVideoConfig } from 'remotion';
import { linearTiming, TransitionSeries } from '@remotion/transitions';
import { fade } from '@remotion/transitions/fade';
import {
  EndScene,
  FeatureScene,
  HookScene,
  PointsScene,
  TitleScene,
} from './scenes';

const T = 12; // transition frames

export const SCENES = [105, 90, 195, 300, 195, 240, 210, 210, 135, 150];
export const TOTAL = SCENES.reduce((a, b) => a + b, 0) - T * (SCENES.length - 1);

const x = (n: number) => SCENES[n];

export const Promo: React.FC = () => {
  const { fps, durationInFrames } = useVideoConfig();
  const fadeT = () => (
    <TransitionSeries.Transition
      presentation={fade()}
      timing={linearTiming({ durationInFrames: T })}
    />
  );

  return (
    <AbsoluteFill style={{ background: '#0a0b10' }}>
      <Audio
        src={staticFile('bed.mp3')}
        volume={(f) =>
          interpolate(
            f,
            [0, 2 * fps, durationInFrames - 3 * fps, durationInFrames],
            [0, 0.5, 0.5, 0],
            { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' },
          )
        }
      />
      <TransitionSeries>
        <TransitionSeries.Sequence durationInFrames={x(0)}>
          <TitleScene />
        </TransitionSeries.Sequence>
        {fadeT()}
        <TransitionSeries.Sequence durationInFrames={x(1)}>
          <HookScene />
        </TransitionSeries.Sequence>
        {fadeT()}
        <TransitionSeries.Sequence durationInFrames={x(2)}>
          <FeatureScene
            src="hero.webm"
            fromSec={6.5}
            rate={1}
            index="01"
            tag="STAGE"
            headline="在浏览器里搭好你的片场"
            sub="拖拽走位 · 道具布景 · 群众阵列 · 720° 全景"
          />
        </TransitionSeries.Sequence>
        {fadeT()}
        <TransitionSeries.Sequence durationInFrames={x(3)}>
          <FeatureScene
            src="pose.webm"
            fromSec={8}
            rate={1.6}
            index="02"
            tag="POSE"
            headline="关节级姿势编辑"
            sub="9 种一键姿势 · 15 个关节自由度 · 姿势自动写进提示词"
          />
        </TransitionSeries.Sequence>
        {fadeT()}
        <TransitionSeries.Sequence durationInFrames={x(4)}>
          <FeatureScene
            src="keylight.webm"
            fromSec={6.5}
            rate={1.35}
            index="03"
            tag="LIGHT"
            headline="9 个电影主光位"
            sub="伦勃朗 · 阴阳脸 · 逆光轮廓 — 实时预览并注入布光语言"
          />
        </TransitionSeries.Sequence>
        {fadeT()}
        <TransitionSeries.Sequence durationInFrames={x(5)}>
          <FeatureScene
            src="keyframes.webm"
            fromSec={12}
            rate={2}
            index="04"
            tag="MOVE"
            headline="多关键帧运镜预演"
            sub="曲线轨迹 · 推杆预览 · 运镜注记自动生成"
          />
        </TransitionSeries.Sequence>
        {fadeT()}
        <TransitionSeries.Sequence durationInFrames={x(6)}>
          <FeatureScene
            src="board.webm"
            fromSec={6.5}
            rate={1.45}
            index="05"
            tag="BOARD"
            headline="全机位一键出图"
            sub="自动景别分类 · 轴线检查 · 动态分镜即刻成片"
          />
        </TransitionSeries.Sequence>
        {fadeT()}
        <TransitionSeries.Sequence durationInFrames={x(7)}>
          <FeatureScene
            src="library.webm"
            fromSec={6}
            rate={1.45}
            index="06"
            tag="EXPORT"
            headline="内置模型库 + AI 提示词"
            sub="Veo · Runway · Kling · Sora 各自方言，复制即用"
          />
        </TransitionSeries.Sequence>
        {fadeT()}
        <TransitionSeries.Sequence durationInFrames={x(8)}>
          <PointsScene />
        </TransitionSeries.Sequence>
        {fadeT()}
        <TransitionSeries.Sequence durationInFrames={x(9)}>
          <EndScene />
        </TransitionSeries.Sequence>
      </TransitionSeries>
    </AbsoluteFill>
  );
};
