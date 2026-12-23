import type { CSSProperties } from "react";

/**
 * The ticker ticket silhouette: a rounded strip with scalloped perforations
 * along the top and bottom edges and a deeper tear notch at the stub split.
 * It is authored once as an SVG alpha mask and stretched over each card so a
 * real cutout shows the band (or any backdrop) underneath.
 */
function buildTicketMaskSvg() {
	const width = 448;
	const height = 124;
	const split = 340;
	const cutouts: string[] = [];

	for (let x = 15; x <= width - 15; x += 22) {
		if (Math.abs(x - split) < 14) continue;
		cutouts.push(
			`<circle cx="${x}" cy="0" r="4.6"/>`,
			`<circle cx="${x}" cy="${height}" r="4.6"/>`,
		);
	}
	cutouts.push(
		`<circle cx="${split}" cy="0" r="8.2"/>`,
		`<circle cx="${split}" cy="${height}" r="8.2"/>`,
	);

	return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${width} ${height}" preserveAspectRatio="none"><defs><mask id="m" maskUnits="userSpaceOnUse" x="0" y="0" width="${width}" height="${height}"><rect x="0" y="0" width="${width}" height="${height}" rx="11" fill="#fff"/><g fill="#000">${cutouts.join("")}</g></mask></defs><rect x="0" y="0" width="${width}" height="${height}" rx="11" fill="#000" mask="url(#m)"/></svg>`;
}

const TICKET_MASK_URL = `url("data:image/svg+xml,${encodeURIComponent(buildTicketMaskSvg())}")`;

export const ticketMaskStyle: CSSProperties = {
	maskImage: TICKET_MASK_URL,
	WebkitMaskImage: TICKET_MASK_URL,
	maskSize: "100% 100%",
	WebkitMaskSize: "100% 100%",
	maskRepeat: "no-repeat",
	WebkitMaskRepeat: "no-repeat",
	maskPosition: "center",
	WebkitMaskPosition: "center",
};
