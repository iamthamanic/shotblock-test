import { describe, expect, test } from 'vitest';
import { NEGATIVE_PROMPT, buildPrompt, dofWords, focalWords, type PromptInput } from './prompt';

const base: PromptInput = {
  shotSize: 'MCU',
  angle: 'low',
  focal: 85,
  totalDofM: 0.5,
  movement: 'dollyIn',
  subjects: 'a weathered detective lights a cigarette, facing camera left',
  scene: 'in a neon-lit alley at night, wet asphalt reflecting signage',
  lighting: 'Hard neon key from camera right, cool rim light',
  style: 'Moody neo-noir, desaturated shadows',
};

describe('flat template (generic)', () => {
  const { prompt, negativePrompt } = buildPrompt(base, 'generic');

  test('follows {size}, {angle}: {subjects}, {scene}. {movement}. {lens}, {dof}. ordering', () => {
    expect(prompt).toBe(
      'Medium close-up, low-angle shot looking up: a weathered detective lights a cigarette, ' +
        'facing camera left, in a neon-lit alley at night, wet asphalt reflecting signage. ' +
        'Slow dolly in toward the subject. 85mm portrait lens, shallow depth of field with soft bokeh. ' +
        'Hard neon key from camera right, cool rim light. Moody neo-noir, desaturated shadows.',
    );
  });

  test('generic target emits no negative prompt', () => {
    expect(negativePrompt).toBeUndefined();
  });

  test('sentence-initial slots are capitalized, mid-sentence slots lowercase', () => {
    expect(prompt.startsWith('Medium close-up')).toBe(true);
    expect(prompt).toContain('. Slow dolly in');
    expect(prompt).toContain('85mm portrait lens, shallow');
  });

  test('optional lighting/style drop cleanly', () => {
    const p = buildPrompt({ ...base, lighting: '', style: '' }, 'generic').prompt;
    expect(p.endsWith('shallow depth of field with soft bokeh.')).toBe(true);
    expect(p).not.toContain('..');
  });
});

describe('per-model variants', () => {
  test('runwayGen4 emits motion only — no size/angle/lens/lighting/style', () => {
    const { prompt } = buildPrompt(base, 'runwayGen4');
    expect(prompt).toContain('Slow dolly in toward the subject');
    expect(prompt).toContain('detective');
    expect(prompt).not.toContain('85mm');
    expect(prompt).not.toContain('Medium close-up');
    expect(prompt).not.toContain('neo-noir');
  });

  test('kling2x and veo3 carry the canonical negative string', () => {
    expect(buildPrompt(base, 'kling2x').negativePrompt).toBe(NEGATIVE_PROMPT);
    expect(buildPrompt(base, 'veo3').negativePrompt).toBe(NEGATIVE_PROMPT);
    expect(NEGATIVE_PROMPT).toContain('morphing faces');
  });

  test('lumaRay2 drops the millimeter number, keeps the DoF effect', () => {
    const { prompt } = buildPrompt(base, 'lumaRay2');
    expect(prompt).not.toContain('85mm');
    expect(prompt).toContain('Shallow depth of field');
  });

  test('sora2 uses the labeled block format', () => {
    const { prompt } = buildPrompt(base, 'sora2');
    expect(prompt).toContain('Cinematography: medium close-up, low-angle shot looking up');
    expect(prompt).toContain('Camera motion: Slow dolly in toward the subject.');
    expect(prompt).toContain('Lighting: Hard neon key');
    expect(prompt).toContain('Mood: Moody neo-noir');
  });
});

describe('vocabulary helpers', () => {
  test('named focal lengths get descriptive phrases', () => {
    expect(focalWords(85)).toBe('85mm portrait lens');
    expect(focalWords(16)).toContain('ultra-wide');
  });

  test('unnamed focal lengths fall back to plain mm', () => {
    expect(focalWords(40)).toBe('40mm lens');
  });

  test('dof wording: shallow under 1.2m, deep above 8m, moderate between', () => {
    expect(dofWords(0.4)).toContain('shallow');
    expect(dofWords(Infinity)).toContain('deep focus');
    expect(dofWords(20)).toContain('deep focus');
    expect(dofWords(3)).toContain('moderate');
  });
});
