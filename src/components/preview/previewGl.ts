import type { WebGLRenderer } from 'three';

/** Handle to the preview canvas renderer, used by the capture button. */
export const previewGl: { current: WebGLRenderer | null } = { current: null };
