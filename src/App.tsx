import { useState, useSyncExternalStore } from "react";
import { AnimaticPlayer } from "./components/board/AnimaticPlayer";
import { BottomTabs } from "./components/board/BottomTabs";
import { ExportDialog } from "./components/export/ExportDialog";
import { Inspector } from "./components/inspector/Inspector";
import { LeftPanel } from "./components/outliner/LeftPanel";
import { CameraPreview } from "./components/preview/CameraPreview";
import {
	isCaptureBusy,
	subscribeCaptureBusy,
} from "./components/preview/captureBusy";
import { TopBar } from "./components/topbar/TopBar";
import { Viewport } from "./components/viewport/Viewport";
import { useViewportHotkeys } from "./hooks/useViewportHotkeys";
import { useStore } from "./state/store";
import { useTranslation } from "./i18n";

export default function App() {
	const { t } = useTranslation();
	const playerOpen = useStore((s) => s.playerOpen);
	const exportOpen = useStore((s) => s.exportOpen);
	const [noteDismissed, setNoteDismissed] = useState(false);
	const captureBusy = useSyncExternalStore(subscribeCaptureBusy, isCaptureBusy);
	useViewportHotkeys();

	return (
		<div className="app">
			<TopBar />
			<div className="app-mid">
				<LeftPanel />
				<Viewport />
				<aside className="side">
					<CameraPreview />
					<Inspector />
				</aside>
			</div>
			<BottomTabs />
			{playerOpen && <AnimaticPlayer />}
			{exportOpen && <ExportDialog />}
			{captureBusy && (
				<div className="busy-overlay" role="status" aria-live="polite">
					⏳ {t("busyOverlay") as string}
				</div>
			)}
			{!noteDismissed && (
				<div className="mobile-note">
					{t("mobileNote") as string}{" "}
					<button className="btn" onClick={() => setNoteDismissed(true)}>
						{t("mobileDismiss") as string}
					</button>
				</div>
			)}
		</div>
	);
}
