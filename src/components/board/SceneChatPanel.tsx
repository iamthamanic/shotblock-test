import { useState } from "react";
import { getSceneChatExamples } from "../../lib/sceneChat";
import {
	KEY_LIGHT_PRESETS,
	LIGHTING_PRESETS,
	STYLE_PRESETS,
	TARGET_MODELS,
	type TargetModel,
} from "../../lib/prompt";
import { useStore } from "../../state/store";
import { useTranslation } from "../../i18n";

/** Scene meta + deterministic text-to-scene builder (no API, fully local). */
export function SceneChatPanel() {
	const { t } = useTranslation();
	const scene = useStore((s) => s.scene);
	const setScene = useStore((s) => s.setScene);
	const buildFromChat = useStore((s) => s.buildFromChat);
	const [text, setText] = useState("");

	const lightingLabels = t("lightingLabels") as Record<string, string>;
	const styleLabels = t("styleLabels") as Record<string, string>;
	const keyLightLabels = t("keyLightLabels") as Record<string, string>;
	const examples = getSceneChatExamples(t);

	return (
		<div className="chat-panel">
			<div className="chat-col">
				<h3 className="panel-h">{t("sceneGenTitle") as string}</h3>
				<textarea
					rows={3}
					value={text}
					placeholder={t("sceneGenPlaceholder") as string}
					aria-label={t("sceneGen") as string}
					onChange={(e) => setText(e.target.value)}
				/>
				<div className="field-row">
					<button
						className="btn btn-accent"
						disabled={!text.trim()}
						onClick={() => buildFromChat(text)}
					>
						⚙ {t("sceneGenButton") as string}
					</button>
				</div>
				<div className="chat-examples">
					{examples.map((ex) => (
						<button
							key={ex.slice(0, 24)}
							className="chat-example"
							onClick={() => setText(ex)}
						>
							{ex}
						</button>
					))}
				</div>
				<p className="inspector-hint">{t("sceneGenHint") as string}</p>
			</div>

			<div className="chat-col">
				<h3 className="panel-h">
					{t("scene") as string} & {t("exportLabel") as string} Settings
				</h3>
				<div className="field">
					<label htmlFor="meta-project">{t("projectName") as string}</label>
					<input
						id="meta-project"
						value={scene.projectName}
						onChange={(e) => setScene({ projectName: e.target.value })}
					/>
				</div>
				<div className="field">
					<label htmlFor="meta-scene">{t("sceneHeader") as string}</label>
					<input
						id="meta-scene"
						value={scene.sceneName}
						onChange={(e) => setScene({ sceneName: e.target.value })}
					/>
				</div>
				<div className="field">
					<label htmlFor="meta-desc">{t("envDesc") as string}</label>
					<input
						id="meta-desc"
						value={scene.description}
						placeholder={t("envDescPlaceholder") as string}
						onChange={(e) => setScene({ description: e.target.value })}
					/>
				</div>
				<div className="field">
					<label htmlFor="meta-light">{t("lightMood") as string}</label>
					<select
						id="meta-light"
						value={scene.lightingKey}
						onChange={(e) => setScene({ lightingKey: e.target.value })}
					>
						{Object.keys(LIGHTING_PRESETS).map((k) => (
							<option key={k} value={k}>
								{lightingLabels[k] ?? k}
							</option>
						))}
					</select>
				</div>
				<div className="field">
					<label htmlFor="meta-keylight">{t("keyLight") as string}</label>
					<select
						id="meta-keylight"
						title={t("keyLight") as string}
						value={scene.keyLightKey}
						onChange={(e) => setScene({ keyLightKey: e.target.value })}
					>
						{Object.entries(KEY_LIGHT_PRESETS).map(([k, p]) => (
							<option key={k} value={k}>
								{keyLightLabels[k] ?? p.label}
							</option>
						))}
					</select>
				</div>
				<div className="field">
					<label htmlFor="meta-style">{t("pictureStyle") as string}</label>
					<select
						id="meta-style"
						value={scene.styleKey}
						onChange={(e) => setScene({ styleKey: e.target.value })}
					>
						{Object.keys(STYLE_PRESETS).map((k) => (
							<option key={k} value={k}>
								{styleLabels[k] ?? k}
							</option>
						))}
					</select>
				</div>
				<div className="field">
					<label htmlFor="meta-target">{t("targetModel") as string}</label>
					<select
						id="meta-target"
						value={scene.targetModel}
						onChange={(e) =>
							setScene({ targetModel: e.target.value as TargetModel })
						}
					>
						{TARGET_MODELS.map((m) => (
							<option key={m.id} value={m.id}>
								{m.name}
							</option>
						))}
					</select>
				</div>
			</div>
		</div>
	);
}
