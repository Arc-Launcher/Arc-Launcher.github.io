import type { APIRoute } from "astro";
import { basePath } from "../lib/paths";

export const GET: APIRoute = ({ site }) =>
	new Response(
		`User-agent: *
Allow: /

Sitemap: ${new URL(`${basePath}sitemap-index.xml`, site).href}
`,
	);
