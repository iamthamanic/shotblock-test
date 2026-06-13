import { useState } from "react";
import { AssetLibrary } from "./AssetLibrary";
import { useStore } from "../../state/store";
import { useTranslation } from "../../i18n";
import { PROP_LIBRARY } from "../../state/presets";
import type { PropKind, Selection } from "../../lib/types";

const PROP_ICONS: Partial<Record<PropKind, string>> = {
	cube: "▢",
	cylinder: "◍",
	table: "╥",
	chair: "⑁",
	sofa: "⊓",
	bed: "▭",
	counter: "▬",
	sink: "◍",
	desk: "╓",
	shelf: "▤",
	lamp: "⚲",
	light: "✺",
	door: "◫",
	window: "⊞",
	wall: "▮",
	tree: "♠",
	car: "⊏",
	marker: "◎",
};

const CORE_PROPS: PropKind[] = [
	"cube",
	"table",
	"chair",
	"sofa",
	"counter",
	"lamp",
	"light",
	"wall",
];

function OutlinerRow({
	sel,
	name,
	meta,
	active,
	hidden,
}: {
	sel: NonNullable<Selection>;
	name: string;
	meta?: string;
	active?: boolean;
	/** undefined = entity type cannot be hidden (cameras) */
	hidden?: boolean;
}) {
	const { t } = useTranslation();
	const select = useStore((s) => s.select);
	const setActiveCamera = useStore((s) => s.setActiveCamera);
	const duplicateEntity = useStore((s) => s.duplicateEntity);
	const removeEntity = useStore((s) => s.removeEntity);
	const updateActor = useStore((s) => s.updateActor);
	const updateProp = useStore((s) => s.updateProp);
	const updateCamera = useStore((s) => s.updateCamera);
	const selected = useStore(
		(s) => s.selection?.type === sel.type && s.selection.id === sel.id,
	);
	const [editing, setEditing] = useState(false);
	const [draft, setDraft] = useState(name);

	const patchEntity = (patch: { name?: string; hidden?: boolean }) => {
		if (sel.type === "actor") updateActor(sel.id, patch);
		else if (sel.type === "prop") updateProp(sel.id, patch);
		else updateCamera(sel.id, patch);
	};

	const commitRename = () => {
		setEditing(false);
		const v = draft.trim();
		if (v && v !== name) patchEntity({ name: v });
	};

	return (
		<div
			className={`outliner-row ${selected ? "selected" : ""} ${hidden ? "is-hidden" : ""}`}
		>
			{editing ? (
				<input
					className="outliner-rename"
					value={draft}
					autoFocus
					aria-label={`${t("rename") as string} ${name}`}
					onChange={(e) => setDraft(e.target.value)}
					onBlur={commitRename}
					onKeyDown={(e) => {
						if (e.key === "Enter") commitRename();
						if (e.key === "Escape") setEditing(false);
					}}
				/>
			) : (
				<button
					className="outliner-name"
					title={t("renameHint") as string}
					onClick={() => {
						select(sel);
						if (sel.type === "camera") setActiveCamera(sel.id);
					}}
					onDoubleClick={() => {
						setDraft(name);
						setEditing(true);
					}}
				>
					{active && <span className="outliner-active">→</span>}
					{name}
					{meta && <span className="outliner-meta">{meta}</span>}
				</button>
			)}
			{hidden !== undefined && (
				<button
					className="icon-btn"
					title={
						hidden
							? (t("showInViewport") as string)
							: (t("hideInViewport") as string)
					}
					aria-pressed={hidden}
					onClick={() => patchEntity({ hidden: !hidden })}
				>
					{hidden ? "○" : "◉"}
				</button>
			)}
			<button
				className="icon-btn"
				title={t("duplicate") as string}
				onClick={() => duplicateEntity(sel)}
			>
				⧉
			</button>
			<button
				className="icon-btn"
				title={t("delete") as string}
				onClick={() => removeEntity(sel)}
			>
				✕
			</button>
		</div>
	);
}

export function LeftPanel() {
	const { t } = useTranslation();
	const addActor = useStore((s) => s.addActor);
	const addCamera = useStore((s) => s.addCamera);
	const addProp = useStore((s) => s.addProp);
	const actors = useStore((s) => s.actors);
	const props = useStore((s) => s.props);
	const cameras = useStore((s) => s.cameras);
	const activeCameraId = useStore((s) => s.activeCameraId);
	const axisAId = useStore((s) => s.axisAId);
	const axisBId = useStore((s) => s.axisBId);
	const setAxis = useStore((s) => s.setAxis);
	const sideLocked = useStore((s) => s.sideLocked);
	const toggleSideLock = useStore((s) => s.toggleSideLock);
	const reestablishSide = useStore((s) => s.reestablishSide);
	const generateCoverageCams = useStore((s) => s.generateCoverageCams);
	const [moreProps, setMoreProps] = useState(false);

	const propList = moreProps ? PROP_LIBRARY : CORE_PROPS;
	const propLabels = t("propLabels") as Record<string, string>;

	return (
		<aside className="left-panel">
			<h3 className="panel-h">{t("add") as string}</h3>
			<div className="add-row">
				<button className="btn add-main" onClick={addActor}>
					＋ {t("actor") as string}
				</button>
				<button className="btn add-main" onClick={addCamera}>
					＋ {t("camera") as string}
				</button>
			</div>
			<div className="add-grid">
				{propList.map((kind) => (
					<button
						key={kind}
						className="add-prop"
						title={propLabels[kind] ?? kind}
						onClick={() => addProp(kind)}
					>
						<span>{PROP_ICONS[kind] ?? "▢"}</span>
						{propLabels[kind] ?? kind}
					</button>
				))}
				<button
					className="add-prop add-more"
					onClick={() => setMoreProps(!moreProps)}
				>
					<span>{moreProps ? "−" : "…"}</span>
					{moreProps ? (t("shrinkPreview") as string) : (t("add") as string)}
				</button>
			</div>

			<h3 className="panel-h">{t("scene") as string}</h3>
			<div className="outliner">
				<p className="outliner-group">{t("actors") as string}</p>
				{actors.map((a) => (
					<OutlinerRow
						key={a.id}
						sel={{ type: "actor", id: a.id }}
						name={a.name}
						hidden={a.hidden ?? false}
					/>
				))}
				<p className="outliner-group">{t("props") as string}</p>
				{props.map((p) => (
					<OutlinerRow
						key={p.id}
						sel={{ type: "prop", id: p.id }}
						name={p.name}
						hidden={p.hidden ?? false}
					/>
				))}
				<p className="outliner-group">{t("cameras") as string}</p>
				{cameras.map((c) => (
					<OutlinerRow
						key={c.id}
						sel={{ type: "camera", id: c.id }}
						name={c.name}
						meta={`${c.focal}mm`}
						active={c.id === activeCameraId}
					/>
				))}
			</div>

			<h3 className="panel-h">{t("myModels") as string}</h3>
			<AssetLibrary />

			<h3 className="panel-h">{t("axis") as string} (180°)</h3>
			<div className="axis-tools">
				<select
					value={axisAId ?? ""}
					onChange={(e) => setAxis(e.target.value || null, axisBId)}
					aria-label={t("axisA") as string}
				>
					<option value="">{t("actor") as string} A…</option>
					{actors.map((a) => (
						<option key={a.id} value={a.id}>
							{a.name}
						</option>
					))}
				</select>
				<select
					value={axisBId ?? ""}
					onChange={(e) => setAxis(axisAId, e.target.value || null)}
					aria-label={t("axisB") as string}
				>
					<option value="">{t("actor") as string} B…</option>
					{actors.map((a) => (
						<option key={a.id} value={a.id}>
							{a.name}
						</option>
					))}
				</select>
				<div className="axis-btns">
					<button
						className={`chip ${sideLocked ? "active" : ""}`}
						title={t("lockSide") as string}
						onClick={toggleSideLock}
					>
						{sideLocked
							? "🔒 " + (t("locked") as string)
							: (t("lockSide") as string)}
					</button>
					<button
						className="chip"
						title={t("reestablishSide") as string}
						onClick={reestablishSide}
					>
						↻ {t("reestablishSide") as string}
					</button>
					<button
						className="chip chip-accent"
						title={t("coverageCams") as string}
						onClick={generateCoverageCams}
						disabled={!axisAId || !axisBId}
					>
						✚ {t("coverageCams") as string}
					</button>
				</div>
				{sideLocked && (
					<p className="axis-note">{t("sideLockedNote") as string}</p>
				)}
			</div>
		</aside>
	);
}
