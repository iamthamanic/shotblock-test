/**
 * Built-in starter model library (libtv parity: 云端资产库 — same UX, no
 * backend): curated CC0 GLBs shipped with the app under public/library/.
 * Props reference them as `builtin:<id>` asset ids, so shared project JSON
 * resolves the same models on any machine. Credits: public/library/CREDITS.md.
 */

export const BUILTIN_PREFIX = "builtin:";

export interface BuiltinModel {
	id: string;
	label: string;
	category: "Character" | "Building" | "Vehicle" | "Street";
	file: string;
	sizeKB: number;
}

export const BUILTIN_MODELS: BuiltinModel[] = [
	{
		id: "character",
		label: "Character Base",
		category: "Character",
		file: "character.glb",
		sizeKB: 86,
	},
	{
		id: "building-a",
		label: "Building A",
		category: "Building",
		file: "building-a.glb",
		sizeKB: 39,
	},
	{
		id: "building-b",
		label: "Building B",
		category: "Building",
		file: "building-b.glb",
		sizeKB: 49,
	},
	{
		id: "garage",
		label: "Garage",
		category: "Building",
		file: "garage.glb",
		sizeKB: 19,
	},
	{
		id: "tents",
		label: "Tent Market",
		category: "Building",
		file: "tents.glb",
		sizeKB: 164,
	},
	{
		id: "truck-red",
		label: "Pickup Truck",
		category: "Vehicle",
		file: "truck-red.glb",
		sizeKB: 90,
	},
	{
		id: "motorcycle",
		label: "Motorcycle",
		category: "Vehicle",
		file: "motorcycle.glb",
		sizeKB: 95,
	},
	{
		id: "trees",
		label: "Trees",
		category: "Street",
		file: "trees.glb",
		sizeKB: 37,
	},
	{
		id: "fountain",
		label: "Fountain Plaza",
		category: "Street",
		file: "fountain.glb",
		sizeKB: 14,
	},
	{
		id: "street-lightposts",
		label: "Street Lights",
		category: "Street",
		file: "street-lightposts.glb",
		sizeKB: 18,
	},
];

export const BUILTIN_CATEGORIES = [
	"Character",
	"Building",
	"Vehicle",
	"Street",
] as const;

export function isBuiltinAssetId(assetId: string): boolean {
	return assetId.startsWith(BUILTIN_PREFIX);
}

export function builtinModelFor(assetId: string): BuiltinModel | undefined {
	if (!isBuiltinAssetId(assetId)) return undefined;
	const id = assetId.slice(BUILTIN_PREFIX.length);
	return BUILTIN_MODELS.find((m) => m.id === id);
}

/** Same-origin URL for a built-in model file (vite base-aware). */
export function builtinModelUrl(model: BuiltinModel): string {
	return `${import.meta.env.BASE_URL}library/models/${model.file}`;
}
