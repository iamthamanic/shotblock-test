import { useEffect, useRef, useState } from 'react';
import {
  downloadText,
  openPrintableSheet,
  promptBundleMarkdown,
  shotListJSON,
  storyboardSheetHTML,
} from '../../lib/exporters';
import { ASPECT_PRESETS } from '../../lib/lens';
import { fileToPanoramaDataUrl } from '../../lib/panorama';
import { useStore } from '../../state/store';
import { captureAllCameras } from '../preview/captureAll';
import { exportReferencePack } from '../preview/referencePack';
import { useTranslation } from '../../i18n';
import type { OverlayFlags } from '../../lib/types';

const OVERLAY_KEYS: Array<{ key: keyof OverlayFlags; labelKey: string }> = [
  { key: 'thirds', labelKey: 'overlayThirds' },
  { key: 'safe', labelKey: 'overlaySafe' },
  { key: 'axis', labelKey: 'overlayAxis' },
  { key: 'eyelines', labelKey: 'overlayEyelines' },
  { key: 'paths', labelKey: 'overlayPaths' },
  { key: 'labels', labelKey: 'overlayLabels' },
];

function Menu({
  label,
  items,
}: {
  label: string;
  items: Array<{ label: string; onClick: () => void; disabled?: boolean }>;
}) {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!open) return;
    const close = (e: MouseEvent) => {
      if (!ref.current?.contains(e.target as Node)) setOpen(false);
    };
    window.addEventListener('mousedown', close);
    return () => window.removeEventListener('mousedown', close);
  }, [open]);

  // WAI-ARIA menu keyboard contract: arrows move focus, Escape closes
  // and restores focus to the trigger, Tab closes.
  const moveFocus = (dir: 1 | -1) => {
    const buttons = Array.from(
      ref.current?.querySelectorAll<HTMLButtonElement>('.menu-pop button:not(:disabled)') ?? [],
    );
    if (!buttons.length) return;
    const at = buttons.indexOf(document.activeElement as HTMLButtonElement);
    buttons[(at + dir + buttons.length) % buttons.length].focus();
  };

  const handleMenuKey = (e: React.KeyboardEvent) => {
    if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
      e.preventDefault();
      moveFocus(e.key === 'ArrowDown' ? 1 : -1);
    } else if (e.key === 'Escape') {
      setOpen(false);
      triggerRef.current?.focus();
    } else if (e.key === 'Tab') {
      setOpen(false);
    } else if (e.key === 'Home' || e.key === 'End') {
      e.preventDefault();
      const buttons = ref.current?.querySelectorAll<HTMLButtonElement>('.menu-pop button:not(:disabled)');
      if (buttons?.length) buttons[e.key === 'Home' ? 0 : buttons.length - 1].focus();
    }
  };

  return (
    <div className="menu" ref={ref} onKeyDown={open ? handleMenuKey : undefined}>
      <button
        ref={triggerRef}
        className="btn"
        aria-haspopup="menu"
        aria-expanded={open}
        onClick={() => setOpen(!open)}
        onKeyDown={(e) => {
          if (!open && (e.key === 'ArrowDown' || e.key === 'Enter' || e.key === ' ')) {
            e.preventDefault();
            setOpen(true);
            requestAnimationFrame(() => {
              ref.current?.querySelector<HTMLButtonElement>('.menu-pop button:not(:disabled)')?.focus();
            });
          }
        }}
      >
        {label} ▾
      </button>
      {open && (
        <div className="menu-pop" role="menu">
          {items.map((it) => (
            <button
              key={it.label}
              role="menuitem"
              disabled={it.disabled}
              onClick={() => {
                setOpen(false);
                it.onClick();
              }}
            >
              {it.label}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}

export function TopBar() {
  const { t, lang, setLang } = useTranslation();
  const scene = useStore((s) => s.scene);
  const setScene = useStore((s) => s.setScene);
  const shots = useStore((s) => s.shots);
  const viewMode = useStore((s) => s.viewMode);
  const setViewMode = useStore((s) => s.setViewMode);
  const gizmoMode = useStore((s) => s.gizmoMode);
  const setGizmoMode = useStore((s) => s.setGizmoMode);
  const overlays = useStore((s) => s.overlays);
  const toggleOverlay = useStore((s) => s.toggleOverlay);
  const setPlayerOpen = useStore((s) => s.setPlayerOpen);
  const setExportOpen = useStore((s) => s.setExportOpen);
  const newProject = useStore((s) => s.newProject);
  const loadSample = useStore((s) => s.loadSample);
  const serialize = useStore((s) => s.serialize);
  const loadProject = useStore((s) => s.loadProject);
  const cameraCount = useStore((s) => s.cameras.length);
  const fileRef = useRef<HTMLInputElement>(null);
  const panoRef = useRef<HTMLInputElement>(null);
  const [capturingAll, setCapturingAll] = useState(false);
  const [packing, setPacking] = useState(false);

  const handleCaptureAll = async () => {
    if (capturingAll) return;
    setCapturingAll(true);
    try {
      await captureAllCameras();
    } finally {
      setCapturingAll(false);
    }
  };

  const handleReferencePack = async () => {
    if (packing) return;
    setPacking(true);
    try {
      await exportReferencePack();
    } finally {
      setPacking(false);
    }
  };

  const OVERLAY_LABELS = [
    t('overlayThirds') as string,
    t('overlaySafe') as string,
    t('overlayAxis') as string,
    t('overlayEyelines') as string,
    t('overlayPaths') as string,
    t('overlayLabels') as string,
  ];

  return (
    <header className="topbar">
      <div className="brand">
        <span className="brand-name">SHOTBLOCK</span>
      </div>

      <Menu
        label={t('file') as string}
        items={[
          { label: t('newProject') as string, onClick: newProject },
          { label: t('loadSample') as string, onClick: loadSample },
          {
            label: t('exportProject') as string,
            onClick: () =>
              downloadText(
                `${scene.projectName.replace(/[^\w-]+/g, '_') || 'shotblock'}.json`,
                serialize(),
                'application/json',
              ),
          },
          { label: `${t('importProject') as string}…`, onClick: () => fileRef.current?.click() },
          { label: t('setPanorama') as string, onClick: () => panoRef.current?.click() },
          {
            label: t('clearPanorama') as string,
            disabled: !scene.envPanorama,
            onClick: () => setScene({ envPanorama: '' }),
          },
        ]}
      />
      <Menu
        label={t('exportLabel') as string}
        items={[
          { label: `${t('aiPrompts') as string}…`, onClick: () => setExportOpen(true) },
          {
            label: capturingAll ? (t('captureAllCapturing') as string) : (t('captureAll') as string),
            disabled: capturingAll || cameraCount === 0,
            onClick: handleCaptureAll,
          },
          {
            label: packing ? (t('referencePackPacking') as string) : (t('referencePack') as string),
            disabled: packing || cameraCount === 0,
            onClick: handleReferencePack,
          },
          {
            label: t('printableSheet') as string,
            disabled: shots.length === 0,
            onClick: () =>
              openPrintableSheet(storyboardSheetHTML(shots, scene, scene.targetModel)),
          },
          {
            label: t('promptsMd') as string,
            disabled: shots.length === 0,
            onClick: () =>
              downloadText(
                `shotblock-prompts-${scene.targetModel}.md`,
                promptBundleMarkdown(shots, scene, scene.targetModel),
                'text/markdown',
              ),
          },
          {
            label: t('shotListJSON') as string,
            disabled: shots.length === 0,
            onClick: () =>
              downloadText(
                'shotblock-shotlist.json',
                shotListJSON(shots, scene, scene.targetModel),
                'application/json',
              ),
          },
        ]}
      />
      <input
        ref={fileRef}
        type="file"
        accept="application/json"
        hidden
        onChange={async (e) => {
          const file = e.target.files?.[0];
          if (file) loadProject(await file.text());
          e.target.value = '';
        }}
      />
      <input
        ref={panoRef}
        type="file"
        accept="image/*"
        hidden
        onChange={async (e) => {
          const file = e.target.files?.[0];
          e.target.value = '';
          if (!file) return;
          try {
            setScene({ envPanorama: await fileToPanoramaDataUrl(file) });
          } catch {
            // unreadable image — leave the scene untouched
          }
        }}
      />

      <div className="seg" role="group" aria-label={`${t('viewMode3d') as string} / ${t('viewModeTop') as string}`}>
        <button className={viewMode === '3d' ? 'active' : ''} onClick={() => setViewMode('3d')}>
          3D
        </button>
        <button className={viewMode === 'top' ? 'active' : ''} onClick={() => setViewMode('top')}>
          {t('viewModeTop') as string}
        </button>
      </div>
      <div className="seg" role="group" aria-label={`${t('modeMove') as string} / ${t('modeRotate') as string}`}>
        <button className={gizmoMode === 'move' ? 'active' : ''} onClick={() => setGizmoMode('move')}>
          {t('modeMove') as string}
        </button>
        <button className={gizmoMode === 'rotate' ? 'active' : ''} onClick={() => setGizmoMode('rotate')}>
          {t('modeRotate') as string}
        </button>
      </div>

      <select
        value={scene.aspectId}
        onChange={(e) => setScene({ aspectId: e.target.value })}
        aria-label={t('aspectRatio') as string}
        title={t('aspectRatio') as string}
      >
        {ASPECT_PRESETS.map((a) => (
          <option key={a.id} value={a.id}>
            {a.id}
          </option>
        ))}
      </select>

      <div className="overlay-chips adv">
        {OVERLAY_KEYS.map(({ key }, i) => (
          <button
            key={key}
            className={`chip ${overlays[key] ? 'active' : ''}`}
            onClick={() => toggleOverlay(key)}
          >
            {OVERLAY_LABELS[i]}
          </button>
        ))}
      </div>

      <span className="spacer" />

      <select
        className="lang-select"
        value={lang}
        onChange={(e) => setLang(e.target.value as 'de' | 'en' | 'zh')}
        aria-label={t('langLabel') as string}
        title={t('langLabel') as string}
      >
        <option value="de">{t('langDe') as string}</option>
        <option value="en">{t('langEn') as string}</option>
        <option value="zh">{t('langZh') as string}</option>
      </select>

      <button className="btn" onClick={() => setPlayerOpen(true)} disabled={shots.length === 0}>
        ▶ {t('animaticBtn') as string}
      </button>
      <button className="btn btn-accent" onClick={() => setExportOpen(true)}>
        {t('exportBtn') as string}
      </button>
    </header>
  );
}
