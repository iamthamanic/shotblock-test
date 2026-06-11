import React from 'react';
import {
  AbsoluteFill,
  Easing,
  interpolate,
  spring,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
} from 'remotion';
import { Video } from '@remotion/media';
import { C, FONT_MONO, FONT_ZH } from './theme';

/** subtle film grain + vignette over everything */
export const Atmosphere: React.FC = () => (
  <AbsoluteFill style={{ pointerEvents: 'none' }}>
    <AbsoluteFill
      style={{
        background:
          'radial-gradient(ellipse at center, transparent 55%, rgba(0,0,0,0.55) 100%)',
      }}
    />
  </AbsoluteFill>
);

const Tag: React.FC<{ index: string; text: string }> = ({ index, text }) => (
  <div
    style={{
      display: 'flex',
      alignItems: 'center',
      gap: 14,
      fontFamily: FONT_MONO,
      fontSize: 24,
      letterSpacing: '0.22em',
      color: C.accent,
    }}
  >
    <span style={{ opacity: 0.7 }}>{index}</span>
    <span style={{ width: 46, height: 2, background: C.accent }} />
    <span>{text}</span>
  </div>
);

/** Full-bleed footage with slow push-in, bottom gradient and caption. */
export const FeatureScene: React.FC<{
  src: string;
  fromSec: number;
  rate: number;
  index: string;
  tag: string;
  headline: string;
  sub?: string;
}> = ({ src, fromSec, rate, index, tag, headline, sub }) => {
  const frame = useCurrentFrame();
  const { fps, durationInFrames } = useVideoConfig();

  const zoom = interpolate(frame, [0, durationInFrames], [1.02, 1.09], {
    easing: Easing.inOut(Easing.quad),
  });
  const slide = spring({ frame, fps, config: { damping: 200 }, durationInFrames: 24 });

  return (
    <AbsoluteFill style={{ background: C.bg }}>
      <AbsoluteFill style={{ transform: `scale(${zoom})` }}>
        <Video
          src={staticFile(src)}
          muted
          trimBefore={Math.round(fromSec * fps)}
          playbackRate={rate}
          style={{ width: '100%', height: '100%', objectFit: 'cover' }}
        />
      </AbsoluteFill>
      <AbsoluteFill
        style={{
          background:
            'linear-gradient(to top, rgba(8,9,14,0.92) 0%, rgba(8,9,14,0.35) 22%, transparent 42%)',
        }}
      />
      <Atmosphere />
      <div
        style={{
          position: 'absolute',
          left: 90,
          bottom: 70,
          opacity: slide,
          transform: `translateY(${(1 - slide) * 40}px)`,
        }}
      >
        <Tag index={index} text={tag} />
        <div
          style={{
            fontFamily: FONT_ZH,
            fontWeight: 900,
            fontSize: 64,
            color: C.ink,
            marginTop: 18,
            letterSpacing: '0.02em',
          }}
        >
          {headline}
        </div>
        {sub ? (
          <div
            style={{
              fontFamily: FONT_ZH,
              fontWeight: 400,
              fontSize: 28,
              color: C.inkDim,
              marginTop: 12,
            }}
          >
            {sub}
          </div>
        ) : null}
      </div>
    </AbsoluteFill>
  );
};

export const TitleScene: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const letters = 'SHOTBLOCK'.split('');
  const sub = spring({ frame: frame - 22, fps, config: { damping: 200 } });

  return (
    <AbsoluteFill
      style={{ background: C.bg, justifyContent: 'center', alignItems: 'center' }}
    >
      <Atmosphere />
      <div style={{ display: 'flex', gap: 6 }}>
        {letters.map((l, i) => {
          const s = spring({
            frame: frame - i * 2.2,
            fps,
            config: { damping: 16, stiffness: 160 },
          });
          return (
            <span
              key={i}
              style={{
                fontFamily: FONT_MONO,
                fontWeight: 600,
                fontSize: 132,
                color: C.ink,
                opacity: s,
                transform: `translateY(${(1 - s) * 46}px)`,
                letterSpacing: '0.06em',
              }}
            >
              {l}
            </span>
          );
        })}
      </div>
      <div
        style={{
          marginTop: 26,
          fontFamily: FONT_ZH,
          fontWeight: 700,
          fontSize: 40,
          color: C.accent,
          opacity: sub,
          transform: `translateY(${(1 - sub) * 24}px)`,
          letterSpacing: '0.3em',
        }}
      >
        AI 影视创作者的 3D 导演台
      </div>
    </AbsoluteFill>
  );
};

export const HookScene: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const l1 = spring({ frame, fps, config: { damping: 200 } });
  const l2 = spring({ frame: frame - 16, fps, config: { damping: 200 } });

  const line = (s: number, text: string, color: string, size: number, weight = 900) => (
    <div
      style={{
        fontFamily: FONT_ZH,
        fontWeight: weight,
        fontSize: size,
        color,
        opacity: s,
        transform: `translateY(${(1 - s) * 30}px)`,
        letterSpacing: '0.04em',
      }}
    >
      {text}
    </div>
  );

  return (
    <AbsoluteFill
      style={{
        background: C.bg,
        justifyContent: 'center',
        alignItems: 'center',
        gap: 30,
      }}
    >
      <Atmosphere />
      {line(l1, 'AI 视频总在乱跑机位、换脸、漂移？', C.inkDim, 44, 400)}
      {line(l2, '先把戏排好，再让 AI 开机。', C.ink, 76)}
    </AbsoluteFill>
  );
};

const POINTS = [
  ['真实镜头光学', '传感器 · 焦距 · 景深，不是玩具滑杆'],
  ['电影语法引擎', '180° 轴线 / 30° 跳切，越轴实时警告'],
  ['一致性参考包', '角色三视图 + 分镜帧 + 提示词，一键打包'],
] as const;

export const PointsScene: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  return (
    <AbsoluteFill
      style={{
        background: C.bg,
        justifyContent: 'center',
        paddingLeft: 200,
        gap: 52,
      }}
    >
      <Atmosphere />
      {POINTS.map(([title, sub], i) => {
        const s = spring({ frame: frame - i * 10, fps, config: { damping: 200 } });
        return (
          <div
            key={title}
            style={{
              display: 'flex',
              alignItems: 'baseline',
              gap: 34,
              opacity: s,
              transform: `translateX(${(1 - s) * 60}px)`,
            }}
          >
            <span
              style={{
                fontFamily: FONT_MONO,
                fontSize: 30,
                color: C.accent,
                width: 64,
              }}
            >
              0{i + 1}
            </span>
            <span
              style={{ fontFamily: FONT_ZH, fontWeight: 900, fontSize: 60, color: C.ink }}
            >
              {title}
            </span>
            <span
              style={{ fontFamily: FONT_ZH, fontWeight: 400, fontSize: 28, color: C.inkDim }}
            >
              {sub}
            </span>
          </div>
        );
      })}
    </AbsoluteFill>
  );
};

export const EndScene: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const logo = spring({ frame, fps, config: { damping: 200 } });
  const url = spring({ frame: frame - 14, fps, config: { damping: 200 } });
  const chips = spring({ frame: frame - 26, fps, config: { damping: 200 } });

  return (
    <AbsoluteFill
      style={{
        background: C.bg,
        justifyContent: 'center',
        alignItems: 'center',
        gap: 30,
      }}
    >
      <Atmosphere />
      <div
        style={{
          fontFamily: FONT_MONO,
          fontWeight: 600,
          fontSize: 96,
          color: C.ink,
          letterSpacing: '0.08em',
          opacity: logo,
        }}
      >
        SHOTBLOCK
      </div>
      <div
        style={{
          fontFamily: FONT_MONO,
          fontSize: 36,
          color: C.accent,
          opacity: url,
          transform: `translateY(${(1 - url) * 20}px)`,
        }}
      >
        shanghaicellcenter.github.io/shotblock
      </div>
      <div style={{ display: 'flex', gap: 22, opacity: chips }}>
        {['免费', '无需注册', '纯浏览器运行', '中文界面'].map((t) => (
          <span
            key={t}
            style={{
              fontFamily: FONT_ZH,
              fontSize: 26,
              color: C.inkDim,
              border: `1px solid ${C.line}`,
              borderRadius: 999,
              padding: '10px 28px',
            }}
          >
            {t}
          </span>
        ))}
      </div>
    </AbsoluteFill>
  );
};
