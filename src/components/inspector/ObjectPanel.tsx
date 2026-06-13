import { useStore } from "../../state/store";
import { useTranslation } from "../../i18n";
import { clampRig, JOINT_DEFS, POSE_KEYS, resolveRig } from "../../lib/pose";
import type { Actor } from "../../lib/types";

const deg = (rad: number) => Math.round((rad * 180) / Math.PI);
const rad = (d: number) => (d * Math.PI) / 180;

/** Per-joint sliders over the resolved rig (libtv parity: 关节级控制). */
function JointEditor({
	actor,
	onChange,
}: {
	actor: Actor;
	onChange: (rig: Actor["rig"]) => void;
}) {
	const { t } = useTranslation();
	const rig = resolveRig(actor);

	const jointLabel = (key: string): string => {
		const map: Record<string, string> = {
			bodyPitch: t("jointBodyPitch") as string,
			torsoPitch: t("jointTorsoPitch") as string,
			torsoYaw: t("jointTorsoYaw") as string,
			headPitch: t("jointHeadPitch") as string,
			headYaw: t("jointHeadYaw") as string,
			lShoulderPitch: t("jointLShoulderPitch") as string,
			lShoulderSpread: t("jointLShoulderSpread") as string,
			lElbow: t("jointLElbow") as string,
			rShoulderPitch: t("jointRShoulderPitch") as string,
			rShoulderSpread: t("jointRShoulderSpread") as string,
			rElbow: t("jointRElbow") as string,
			lHipPitch: t("jointLHipPitch") as string,
			lKnee: t("jointLKnee") as string,
			rHipPitch: t("jointRHipPitch") as string,
			rKnee: t("jointRKnee") as string,
		};
		return map[key] ?? key;
	};

	const groupMap: Record<string, string> = {
		身体: t("body") as string,
		头部: t("head") as string,
		左臂: t("leftArm") as string,
		右臂: t("rightArm") as string,
		左腿: t("leftLeg") as string,
		右腿: t("rightLeg") as string,
	};

	const groups = [...new Set(JOINT_DEFS.map((j) => j.group))];

	return (
		<details className="joints">
			<summary>{t("jointFineTune") as string}</summary>
			{groups.map((g) => {
				const groupName = groupMap[g] ?? g;
				return (
					<fieldset className="joint-group" key={g}>
						<legend>{groupName}</legend>
						{JOINT_DEFS.filter((j) => j.group === g).map((j) => (
							<div className="field" key={j.key}>
								<label htmlFor={`joint-${j.key}`}>{jointLabel(j.key)}</label>
								<input
									id={`joint-${j.key}`}
									type="range"
									min={j.min}
									max={j.max}
									step={1}
									value={Math.round(rig[j.key])}
									onChange={(e) =>
										onChange(
											clampRig({ ...rig, [j.key]: Number(e.target.value) }),
										)
									}
								/>
								<span className="field-value">{Math.round(rig[j.key])}°</span>
							</div>
						))}
					</fieldset>
				);
			})}
			{actor.rig && (
				<button className="chip" onClick={() => onChange(undefined)}>
					↺ {t("jointReset") as string}
				</button>
			)}
		</details>
	);
}

export function ActorPanel({ id }: { id: string }) {
	const { t } = useTranslation();
	const actor = useStore((s) => s.actors.find((a) => a.id === id));
	const actors = useStore((s) => s.actors);
	const updateActor = useStore((s) => s.updateActor);
	const setAxis = useStore((s) => s.setAxis);
	const axisAId = useStore((s) => s.axisAId);
	const axisBId = useStore((s) => s.axisBId);
	const aimActiveCameraAt = useStore((s) => s.aimActiveCameraAt);
	if (!actor) return null;

	const poseLabels = t("poses") as Record<string, string>;

	return (
		<>
			<div className="field">
				<label htmlFor="actor-name">{t("name") as string}</label>
				<input
					id="actor-name"
					value={actor.name}
					onChange={(e) => updateActor(id, { name: e.target.value })}
				/>
			</div>
			<div className="field">
				<label>{t("pose") as string}</label>
				<div className="field-row pose-grid">
					{POSE_KEYS.map((p) => (
						<button
							key={p}
							className={`chip ${actor.pose === p ? "active" : ""}`}
							title={`${poseLabels[p] ?? p}`}
							onClick={() => updateActor(id, { pose: p, rig: undefined })}
						>
							{poseLabels[p] ?? p}
						</button>
					))}
				</div>
			</div>
			<JointEditor actor={actor} onChange={(rig) => updateActor(id, { rig })} />
			<div className="field">
				<label htmlFor="actor-height">{t("height_m") as string}</label>
				<input
					id="actor-height"
					type="range"
					min={0.9}
					max={2.1}
					step={0.01}
					value={actor.height}
					onChange={(e) => updateActor(id, { height: Number(e.target.value) })}
				/>
				<span className="field-value">{actor.height.toFixed(2)}m</span>
			</div>
			<div className="field">
				<label htmlFor="actor-facing">{t("facing") as string}</label>
				<input
					id="actor-facing"
					type="range"
					min={-180}
					max={180}
					step={1}
					value={deg(actor.rotY)}
					onChange={(e) =>
						updateActor(id, { rotY: rad(Number(e.target.value)) })
					}
				/>
				<span className="field-value">{deg(actor.rotY)}°</span>
			</div>
			<div className="field">
				<label htmlFor="actor-look">{t("lookTarget") as string}</label>
				<select
					id="actor-look"
					value={actor.lookTargetId ?? ""}
					onChange={(e) =>
						updateActor(id, { lookTargetId: e.target.value || undefined })
					}
				>
					<option value="">{t("lookTargetNone") as string}</option>
					{actors
						.filter((a) => a.id !== id)
						.map((a) => (
							<option key={a.id} value={a.id}>
								{a.name}
							</option>
						))}
				</select>
			</div>
			<div className="field">
				<label htmlFor="actor-color">{t("color") as string}</label>
				<input
					id="actor-color"
					type="color"
					value={actor.color}
					onChange={(e) => updateActor(id, { color: e.target.value })}
				/>
			</div>
			<div className="field">
				<label>{t("walkPath") as string}</label>
				<div className="field-row">
					<button
						className={`chip ${actor.walkA ? "active" : ""}`}
						title={t("startPoint") as string}
						onClick={() =>
							updateActor(id, {
								walkA: { x: actor.x, z: actor.z, rotY: actor.rotY },
							})
						}
					>
						● {t("startPoint") as string}
					</button>
					<button
						className={`chip ${actor.walkB ? "active" : ""}`}
						title={t("endPoint") as string}
						onClick={() =>
							updateActor(id, {
								walkB: { x: actor.x, z: actor.z, rotY: actor.rotY },
							})
						}
					>
						■ {t("endPoint") as string}
					</button>
					{(actor.walkA || actor.walkB) && (
						<button
							className="chip"
							onClick={() =>
								updateActor(id, { walkA: undefined, walkB: undefined })
							}
						>
							✕ {t("clear") as string}
						</button>
					)}
				</div>
			</div>
			<div className="field-row" style={{ marginTop: 8 }}>
				<button
					className={`chip ${axisAId === id ? "active" : ""}`}
					onClick={() => setAxis(id, axisBId === id ? null : axisBId)}
				>
					{t("axisA") as string}
				</button>
				<button
					className={`chip ${axisBId === id ? "active" : ""}`}
					onClick={() => setAxis(axisAId === id ? null : axisAId, id)}
				>
					{t("axisB") as string}
				</button>
				<button className="chip" onClick={() => aimActiveCameraAt(id)}>
					{t("aimCamera") as string}
				</button>
			</div>
		</>
	);
}

export function PropPanel({ id }: { id: string }) {
	const { t } = useTranslation();
	const prop = useStore((s) => s.props.find((p) => p.id === id));
	const updateProp = useStore((s) => s.updateProp);
	if (!prop) return null;

	const dim = (key: "w" | "d" | "h", label: string, max = 8) => (
		<div className="field" key={key}>
			<label htmlFor={`prop-${key}`}>{label}</label>
			<input
				id={`prop-${key}`}
				type="range"
				min={0.05}
				max={max}
				step={0.05}
				value={prop[key]}
				onChange={(e) => updateProp(id, { [key]: Number(e.target.value) })}
			/>
			<span className="field-value">{prop[key].toFixed(2)}m</span>
		</div>
	);

	return (
		<>
			<div className="field">
				<label htmlFor="prop-name">{t("name") as string}</label>
				<input
					id="prop-name"
					value={prop.name}
					onChange={(e) => updateProp(id, { name: e.target.value })}
				/>
			</div>
			{dim(
				"w",
				prop.kind === "cylinder"
					? (t("diameter") as string)
					: (t("width") as string),
			)}
			{prop.kind !== "cylinder" && dim("d", t("depth") as string)}
			{dim("h", t("height") as string, 4)}
			{prop.kind === "crowd" &&
				(["rows", "cols"] as const).map((key) => (
					<div className="field" key={key}>
						<label htmlFor={`prop-${key}`}>{t(key) as string}</label>
						<input
							id={`prop-${key}`}
							type="range"
							min={1}
							max={12}
							step={1}
							value={prop[key] ?? 3}
							onChange={(e) =>
								updateProp(id, { [key]: Number(e.target.value) })
							}
						/>
						<span className="field-value">{prop[key] ?? 3}</span>
					</div>
				))}
			<div className="field">
				<label htmlFor="prop-rot">{t("rotation") as string}</label>
				<input
					id="prop-rot"
					type="range"
					min={-180}
					max={180}
					step={1}
					value={deg(prop.rotY)}
					onChange={(e) =>
						updateProp(id, { rotY: rad(Number(e.target.value)) })
					}
				/>
				<span className="field-value">{deg(prop.rotY)}°</span>
			</div>
			<div className="field">
				<label htmlFor="prop-color">{t("color") as string}</label>
				<input
					id="prop-color"
					type="color"
					value={prop.color}
					onChange={(e) => updateProp(id, { color: e.target.value })}
				/>
			</div>
		</>
	);
}
