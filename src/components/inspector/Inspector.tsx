import { useStore } from "../../state/store";
import { useTranslation } from "../../i18n";
import { ActorPanel, PropPanel } from "./ObjectPanel";
import { CameraPanel } from "./CameraPanel";
import { ShotPanel } from "./ShotPanel";

export function Inspector() {
	const { t } = useTranslation();
	const selection = useStore((s) => s.selection);
	const tab = useStore((s) => s.inspectorTab);
	const setTab = useStore((s) => s.setInspectorTab);
	const activeCameraId = useStore((s) => s.activeCameraId);
	const removeSelected = useStore((s) => s.removeSelected);

	const TABS = [
		{ id: "object" as const, label: t("actor") as string },
		{ id: "camera" as const, label: t("camera") as string },
		{ id: "shot" as const, label: t("shot") as string },
	];

	return (
		<div className="inspector">
			<div className="insp-tabs" role="tablist">
				{TABS.map((tItem) => (
					<button
						key={tItem.id}
						role="tab"
						aria-selected={tab === tItem.id}
						className={tab === tItem.id ? "active" : ""}
						onClick={() => setTab(tItem.id)}
					>
						{tItem.label}
					</button>
				))}
			</div>

			{tab === "object" && (
				<>
					{!selection && (
						<p className="inspector-empty">
							{t("emptySelection") as string}
							<br />
							<br />· {t("dragToMove") as string}
							<br />· {t("rotateMode") as string}
							<br />· ⏺ {t("captureToBoard") as string}
						</p>
					)}
					{selection?.type === "actor" && <ActorPanel id={selection.id} />}
					{selection?.type === "prop" && <PropPanel id={selection.id} />}
					{selection?.type === "camera" && (
						<p className="inspector-empty">{t("emptyCamera") as string}</p>
					)}
					{selection && selection.type !== "camera" && (
						<button
							className="btn btn-danger"
							style={{ marginTop: 12 }}
							onClick={removeSelected}
						>
							{t("delete") as string}{" "}
							{selection.type === "actor"
								? (t("actor") as string)
								: (t("prop") as string)}
						</button>
					)}
				</>
			)}

			{tab === "camera" &&
				(activeCameraId ? (
					<CameraPanel id={activeCameraId} />
				) : (
					<p className="inspector-empty">{t("emptyCamera") as string}</p>
				))}

			{tab === "shot" && <ShotPanel />}
		</div>
	);
}
