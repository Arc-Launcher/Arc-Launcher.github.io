// @ts-check
import fs from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { defineConfig } from "astro/config";
import tailwindcss from "@tailwindcss/vite";
import icon from "astro-icon";
import sitemap from "@astrojs/sitemap";
import mdx from "@astrojs/mdx";

import starlight from "@astrojs/starlight";

const base = process.env.BASE_PATH || "/";

/**
 * Astro only prefixes URLs it generates itself. Prefix hardcoded root-relative
 * href/src values (including those coming from Markdown/MDX content and
 * Starlight pages) so the site works when deployed under a base path.
 */
function rewriteBasePaths(prefix) {
	const normalized = prefix.replace(/\/+$/, "");

	const rewriteUrl = (value) => {
		if (!value.startsWith("/") || value.startsWith("//")) {
			return value;
		}
		if (value === normalized || value.startsWith(`${normalized}/`)) {
			return value;
		}
		return `${normalized}${value}`;
	};

	const rewriteSrcset = (value) =>
		value
			.split(",")
			.map((candidate) => {
				const match = candidate.match(/^(\s*)(\S+)([\s\S]*)$/);
				if (!match) {
					return candidate;
				}
				return `${match[1]}${rewriteUrl(match[2])}${match[3]}`;
			})
			.join(",");

	const rewriteHtml = (html) =>
		html
			.replace(
				/\b(href|src|poster|action)=(["'])(\/(?!\/)[^"']*)\2/g,
				(match, attr, quote, url) => {
					const next = rewriteUrl(url);
					return next === url
						? match
						: `${attr}=${quote}${next}${quote}`;
				},
			)
			.replace(
				/\b(srcset|imagesrcset)=(["'])([^"']*)\2/g,
				(match, attr, quote, value) => {
					const next = rewriteSrcset(value);
					return next === value
						? match
						: `${attr}=${quote}${next}${quote}`;
				},
			);

	return {
		name: "arc-rewrite-base-paths",
		hooks: {
			"astro:build:done": async ({ dir, logger }) => {
				if (!normalized) {
					return;
				}
				const root = fileURLToPath(dir);
				let count = 0;

				const walk = async (current) => {
					const entries = await fs.readdir(current, {
						withFileTypes: true,
					});
					for (const entry of entries) {
						const fullPath = path.join(current, entry.name);
						if (entry.isDirectory()) {
							await walk(fullPath);
							continue;
						}
						if (!entry.name.endsWith(".html")) {
							continue;
						}
						const html = await fs.readFile(fullPath, "utf8");
						const rewritten = rewriteHtml(html);
						if (rewritten !== html) {
							await fs.writeFile(fullPath, rewritten);
							count++;
						}
					}
				};

				await walk(root);
				logger.info(
					`Prefixed root-relative URLs in ${count} HTML file(s) with ${normalized}`,
				);
			},
		},
	};
}

export default defineConfig({
	site: process.env.SITE || "https://arc-launcher.github.io",
	base,
	output: "static",

	vite: {
		plugins: [tailwindcss()],
	},

	redirects: {
		"/github": "https://github.com/Arc-Launcher/ArcLauncher",
	},

	integrations: [
		rewriteBasePaths(base),
		starlight({
			title: "Arc Launcher",

			customCss: ["./src/styles/starlight.css"],

			expressiveCode: {
				themes: ["github-light", "github-dark"],
				styleOverrides: { borderRadius: "0.5rem" },
			},

			logo: {
				light: "./public/img/logo-textLight.svg",
				dark: "./public/img/logo-textDark.svg",
				replacesTitle: true,
			},

			// NOTE(@getchoo): required-ish to avoid our categories all being in one "Wiki" category
			//
			// Usually Starlight would handle this nicely, but since we want everything under a
			// nice `/wiki` endpoint, this will do
			//
			// TODO(@ZekeZ)
			// There is a better way to do this if I remember correctly and I will need to investigate further.
			sidebar: [
				{
					label: "Overview",
					autogenerate: {
						directory: "wiki/overview",
					},
				},
				{
					label: "Getting Started",
					autogenerate: {
						directory: "wiki/getting-started",
					},
				},
				{
					label: "Help pages",
					autogenerate: {
						collapsed: true,
						directory: "wiki/help-pages",
					},
				},
				"wiki/branding",
				{
					label: "Development",
					autogenerate: {
						directory: "wiki/development",
					},
				},
			],

			social: [
				{
					icon: "mastodon",
					label: "Mastodon",
					href: "https://floss.social/@PrismLauncher",
				},
				{
					icon: "blueSky",
					label: "Bluesky",
					href: "https://bsky.app/profile/prismlauncher.org",
				},
				{
					icon: "discord",
					label: "Discord",
					href: "https://discord.gg/ArX2nafFz2",
				},
				{
					icon: "matrix",
					label: "Matrix",
					href: "https://matrix.to/#/#prismlauncher:matrix.org",
				},
				{
					icon: "reddit",
					label: "Reddit",
					href: "https://www.reddit.com/r/PrismLauncher/",
				},
				{
					icon: "github",
					label: "GitHub",
					href: "https://github.com/PrismLauncher/PrismLauncher",
				},
				{
					icon: "email",
					label: "E-mail",
					href: "mailto:contact@prismlauncher.org",
				},
			],

			// NOTE: This would conflict with our own 404
			disable404Route: true,
		}),
		icon(),
		sitemap(),
		mdx(),
	],
});
