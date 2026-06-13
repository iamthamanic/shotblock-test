import { useStore } from "../../state/store";
import { useTranslation } from "../../i18n";
import { AnimaticPlayer } from "./AnimaticPlayer";
import { SceneChatPanel } from "./SceneChatPanel";
import { StoryboardStrip, useBoardMeta } from "./StoryboardStrip";
import type { BottomTab } from "../../lib/types";

const TABS: Array<{ id: BottomTab; labelKey: string }> = [
	{ id: "shots", labelKey: "shot" },
	{ id: "board", labelKey: "storyboard" },
	{ id: "animatic", labelKey: "animatic" },
	{ id: "chat", labelKey: "sceneGen" },
];

export function BottomTabs() {
	const { t } = useTranslation();
	const tab = useStore((s) => s.bottomTab);
	const setTab = useStore((s) => s.setBottomTab);
	const meta = useBoardMeta();

	const shotLabel = `${t("shot") as string}${meta.count ? ` (${meta.count})` : ""}`;
	const labels: Record<BottomTab, string> = {
		shots: shotLabel,
		board: t("storyboard") as string,
		animatic: t("animatic") as string,
		chat: "✨ " + (t("sceneGen") as string),
	};

	return (
		<section
			className={`board ${tab === "board" || tab === "animatic" ? "board-tall" : ""}`}
			aria-label="Storyboard"
		>
			<div className="board-head">
				<div className="board-tabs" role="tablist">
					{TABS.map((tItem) => (
						<button
							key={tItem.id}
							role="tab"
							aria-selected={tab === tItem.id}
							className={tab === tItem.id ? "active" : ""}
							onClick={() => setTab(tItem.id)}
						>
							{labels[tItem.id]}
						</button>
					))}
				</div>
				<span className="board-meta">
					{meta.count} {t("shotCount") as string} · {meta.timecode} @24fps
					{meta.flagged > 0
						? ` · ${meta.flagged} ${t("continuityWarnings") as string}`
						: ""}
				</span>
			</div>

			<div className="board-content">
				{tab === "shots" && <StoryboardStrip layout="strip" />}
				{tab === "board" && <StoryboardStrip layout="grid" />}
				{tab === "animatic" &&
					(meta.count > 0 ? (
						<AnimaticPlayer embedded />
					) : (
						<p className="board-empty">{t("emptyAnimatic") as string}</p>
					))}
				{tab === "chat" && <SceneChatPanel />}
			</div>
		</section>
	);
}
