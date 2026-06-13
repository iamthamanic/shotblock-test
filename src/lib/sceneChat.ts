/**
 * Scene Chat: deterministic text-to-scene builder. Parses a one-line
 * scene description into characters, a furniture kit, poses, blocking
 * and lighting — no API calls, fully client-side.
 */

export interface BuiltEntity {
	kind: "character" | "prop";
	name: string;
	x: number;
	z: number;
	rotY: number;
	color?: string;
	height?: number;
	pose?: "standing" | "sitting";
	propType?: string;
	w?: number;
	d?: number;
	h?: number;
}

export interface BuiltScene {
	sceneName: string;
	description: string;
	lightingKey: string;
	entities: BuiltEntity[];
}

interface LocationKit {
	label: string;
	props: Array<Partial<BuiltEntity> & { propType: string; name: string }>;
}

const CHAR_COLORS = ["#e07a5f", "#3d8bfd", "#7bbf8e", "#b48ec9"];

const KITS: Record<string, LocationKit> = {
	kitchen: {
		label: "INT. KITCHEN",
		props: [
			{
				propType: "table",
				name: "Kitchen Table",
				x: 0,
				z: 0,
				w: 1.2,
				d: 0.8,
				h: 0.75,
			},
			{ propType: "chair", name: "Chair 1", x: -0.85, z: 0, rotY: Math.PI / 2 },
			{
				propType: "chair",
				name: "Chair 2",
				x: 0.85,
				z: 0.1,
				rotY: -Math.PI / 2,
			},
			{
				propType: "counter",
				name: "Counter",
				x: -0.4,
				z: -2.4,
				w: 3,
				d: 0.65,
				h: 0.92,
			},
			{
				propType: "sink",
				name: "Sink",
				x: -1.1,
				z: -2.4,
				w: 0.6,
				d: 0.5,
				h: 0.95,
			},
			{
				propType: "wall",
				name: "Back Wall",
				x: 0,
				z: -2.9,
				w: 7,
				d: 0.12,
				h: 2.6,
			},
			{
				propType: "window",
				name: "Window",
				x: 1.2,
				z: -2.88,
				w: 1.4,
				d: 0.1,
				h: 1.2,
			},
			{ propType: "lamp", name: "Table Lamp", x: 2.2, z: -2.2 },
		],
	},
	bar: {
		label: "INT. BAR",
		props: [
			{
				propType: "counter",
				name: "Bar Counter",
				x: 0,
				z: -1.2,
				w: 3.4,
				d: 0.7,
				h: 1.1,
			},
			{
				propType: "shelf",
				name: "Bottle Rack",
				x: 0,
				z: -2.6,
				w: 3,
				d: 0.4,
				h: 1.9,
			},
			{
				propType: "wall",
				name: "Back Wall",
				x: 0,
				z: -3,
				w: 8,
				d: 0.12,
				h: 2.7,
			},
			{ propType: "lamp", name: "Hanging Lamp", x: 0, z: -0.2 },
			{ propType: "chair", name: "Bar Stool", x: 0.9, z: 0.1 },
		],
	},
	"living room": {
		label: "INT. LIVING ROOM",
		props: [
			{ propType: "sofa", name: "Sofa", x: 0, z: 0.4, w: 2.1, d: 0.95, h: 0.8 },
			{
				propType: "table",
				name: "Coffee Table",
				x: 0,
				z: -0.9,
				w: 1.1,
				d: 0.6,
				h: 0.45,
			},
			{
				propType: "shelf",
				name: "Bookshelf",
				x: -2.4,
				z: -1.8,
				w: 1.4,
				d: 0.35,
				h: 2,
			},
			{ propType: "lamp", name: "Floor Lamp", x: 1.6, z: 0.2 },
			{
				propType: "wall",
				name: "Back Wall",
				x: 0,
				z: -2.6,
				w: 7,
				d: 0.12,
				h: 2.6,
			},
			{
				propType: "window",
				name: "Window",
				x: -1,
				z: -2.58,
				w: 1.6,
				d: 0.1,
				h: 1.3,
			},
		],
	},
	office: {
		label: "INT. OFFICE",
		props: [
			{
				propType: "desk",
				name: "Desk",
				x: 0,
				z: -0.6,
				w: 1.5,
				d: 0.75,
				h: 0.74,
			},
			{ propType: "chair", name: "Office Chair", x: 0, z: -1.4, rotY: Math.PI },
			{ propType: "chair", name: "Guest Chair", x: 0.4, z: 0.6 },
			{
				propType: "shelf",
				name: "File Rack",
				x: -2,
				z: -2,
				w: 1.2,
				d: 0.4,
				h: 1.8,
			},
			{
				propType: "wall",
				name: "Back Wall",
				x: 0,
				z: -2.6,
				w: 7,
				d: 0.12,
				h: 2.6,
			},
			{
				propType: "window",
				name: "Window",
				x: 1.4,
				z: -2.58,
				w: 1.6,
				d: 0.1,
				h: 1.3,
			},
		],
	},
	bedroom: {
		label: "INT. BEDROOM",
		props: [
			{ propType: "bed", name: "Bed", x: 0, z: -1, w: 1.6, d: 2.1, h: 0.55 },
			{
				propType: "table",
				name: "Nightstand",
				x: 1.2,
				z: -1.6,
				w: 0.5,
				d: 0.4,
				h: 0.55,
			},
			{ propType: "lamp", name: "Bedside Lamp", x: 1.2, z: -1.6 },
			{
				propType: "wall",
				name: "Back Wall",
				x: 0,
				z: -2.6,
				w: 6,
				d: 0.12,
				h: 2.6,
			},
			{
				propType: "window",
				name: "Window",
				x: -1.2,
				z: -2.58,
				w: 1.4,
				d: 0.1,
				h: 1.2,
			},
		],
	},
	alley: {
		label: "EXT. ALLEY",
		props: [
			{
				propType: "wall",
				name: "Left Wall",
				x: -2.2,
				z: -1,
				rotY: Math.PI / 2,
				w: 8,
				d: 0.15,
				h: 3.4,
			},
			{
				propType: "wall",
				name: "Right Wall",
				x: 2.2,
				z: -1,
				rotY: Math.PI / 2,
				w: 8,
				d: 0.15,
				h: 3.4,
			},
			{
				propType: "cube",
				name: "Trash Bin",
				x: -1.6,
				z: -2.2,
				w: 1.4,
				d: 0.8,
				h: 1.1,
			},
			{ propType: "lamp", name: "Street Lamp", x: 1.8, z: 0.5 },
		],
	},
};

const TIME_LIGHTING: Array<[RegExp, string]> = [
	[/night|evening|midnight|晚|夜/i, "nightStreet"],
	[/morning|dawn|sunrise|早|晨/i, "windowSoft"],
	[/sunset|dusk|golden|黄昏|夕阳/i, "goldenHour"],
	[/noon|midday|day\b|白天|中午/i, "midday"],
	[/dim|moody|dark|昏暗/i, "lowKey"],
	[/neon|霓虹/i, "neon"],
];

const GENERIC_ROLES =
	/detective|bartender|friend|woman|man|girl|boy|stranger|cop|doctor|waiter|侦探|酒保|朋友|女人|男人/gi;

function extractNames(text: string): string[] {
	// explicit capitalized names ("Maya and Dan ..."), excluding sentence starts of common words
	const explicit = [...text.matchAll(/\b([A-Z][a-z]{2,12})\b/g)]
		.map((m) => m[1])
		.filter(
			(w) =>
				![
					"The",
					"One",
					"Two",
					"Add",
					"They",
					"INT",
					"EXT",
					"She",
					"He",
				].includes(w),
		);
	if (explicit.length >= 2) return [...new Set(explicit)].slice(0, 3);
	// generic roles ("a detective interviews a bartender")
	const roles = (text.match(GENERIC_ROLES) ?? []).map(
		(r) => r[0].toUpperCase() + r.slice(1).toLowerCase(),
	);
	if (roles.length >= 2) return [...new Set(roles)].slice(0, 3);
	// "two friends", "两个人" — pluralize a single role into a pair
	if (/two|both|pair|两|二/i.test(text)) {
		if (roles.length === 1) return [`${roles[0]} 1`, `${roles[0]} 2`];
		if (explicit.length === 1) return [explicit[0], "Sam"];
		return ["Alex", "Sam"];
	}
	if (explicit.length === 1) return explicit;
	if (roles.length === 1) return roles;
	return ["Alex"];
}

export function buildScene(text: string): BuiltScene {
	const lower = text.toLowerCase();
	const kitKey =
		(Object.keys(KITS) as Array<keyof typeof KITS>).find((k) =>
			lower.includes(k),
		) ??
		(/厨房/.test(text)
			? "kitchen"
			: /酒吧/.test(text)
				? "bar"
				: /客厅/.test(text)
					? "living room"
					: /办公/.test(text)
						? "office"
						: /卧室/.test(text)
							? "bedroom"
							: "living room");
	const kit = KITS[kitKey];

	const lightingKey =
		TIME_LIGHTING.find(([re]) => re.test(text))?.[1] ?? "windowSoft";
	const names = extractNames(text);
	const sitting = /sit|sitting|seated|坐/i.test(text);

	const entities: BuiltEntity[] = kit.props.map((p) => ({
		kind: "prop",
		name: p.name,
		propType: p.propType,
		x: p.x ?? 0,
		z: p.z ?? 0,
		rotY: p.rotY ?? 0,
		w: p.w,
		d: p.d,
		h: p.h,
		color: p.color,
	}));

	// place characters facing each other across the main anchor
	names.forEach((name, i) => {
		const spread = names.length === 1 ? 0 : 0.9;
		const x = (i % 2 === 0 ? -1 : 1) * spread + Math.floor(i / 2) * 0.7;
		entities.push({
			kind: "character",
			name,
			x,
			z: 0.2 * i,
			rotY: i % 2 === 0 ? -Math.PI / 2 : Math.PI / 2,
			color: CHAR_COLORS[i % CHAR_COLORS.length],
			height: 1.72 + (i % 2) * 0.1,
			pose: sitting ? "sitting" : "standing",
		});
	});

	// light hint: "behind the counter" pulls 2nd character behind the counter prop
	if (/behind the counter|柜台后/i.test(text)) {
		const counter = entities.find((e) => e.propType === "counter");
		const second = entities.filter((e) => e.kind === "character")[1];
		if (counter && second) {
			second.x = counter.x;
			second.z = counter.z - 0.8;
			second.rotY = 0;
		}
	}

	const tod = /night|夜|晚/i.test(text)
		? " — NIGHT"
		: /morning|早|晨/i.test(text)
			? " — MORNING"
			: " — DAY";
	return {
		sceneName: kit.label + tod,
		description: text.trim(),
		lightingKey,
		entities,
	};
}

export function getSceneChatExamples(t: (k: string) => unknown): string[] {
	return (t("sceneChatExamples") as string[]) ?? SCENE_CHAT_EXAMPLES;
}

export const SCENE_CHAT_EXAMPLES = [
	"Two friends arguing in a kitchen at night, one standing by the sink, one sitting at the table",
	"In a dim bar a detective interrogates a bartender, the detective stands, the bartender behind the counter",
	"Maya and Dan sit on a sofa in a living room in the morning, talking quietly.",
];
