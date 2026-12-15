const base = import.meta.env.BASE_URL.replace(/\/$/, "");

/**
 * Prefix a root-relative path with the deployed base path (e.g. `/arcwebsite`).
 * External URLs, protocol-relative URLs, and already-prefixed paths are returned as-is.
 */
export function withBase(path: string): string {
	if (!path.startsWith("/") || path.startsWith("//")) {
		return path;
	}
	return `${base}${path}`;
}

export const basePath = `${base}/`;
