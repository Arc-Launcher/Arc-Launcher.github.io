import { withBase } from "../lib/paths";

const VERSION = "v1.0.5";

export const PLATFORMS = [
	{
		name: "Windows",
		path: withBase("/download/windows"),
		key: "windows",
		icon: "simple-icons:windows",
		badge: "Available",
	},
	{
		name: "macOS",
		path: withBase("/download/macos"),
		key: "macos",
		icon: "simple-icons:apple",
		badge: "Coming Soon",
	},
	{
		name: "Linux",
		path: withBase("/download/linux"),
		key: "linux",
		icon: "simple-icons:linux",
		badge: "Coming Soon",
	},
] as const;

export const DOWNLOADS = {
	windows: [
		{
			title: `Windows 64-bit (${VERSION})`,
			downloads: [
				{
					title: "Installer (.exe) — Recommended",
					href: `https://github.com/Arc-Launcher/ArcLauncher/releases/download/${VERSION}/ArcLauncher-Windows-Setup-${VERSION}.exe`,
					type: "primary" as const,
					icon: "simple-icons:windows",
					secondaryIcon: "lucide:download",
				},
				{
					title: "Portable (.zip)",
					href: `https://github.com/Arc-Launcher/ArcLauncher/releases/download/${VERSION}/ArcLauncher-Windows-Portable-${VERSION}.zip`,
					type: "secondary" as const,
					icon: "simple-icons:windows",
					secondaryIcon: "lucide:download",
				},
			],
		},
	],

	macos: [],
	linux: [],
};
