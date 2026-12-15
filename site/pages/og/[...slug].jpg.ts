// One link-preview card per page, at /og/<page id>.jpg. See site/og.mjs for
// what is on a card, and site/routeData.ts for where a page points at its own.
import type { APIRoute, GetStaticPaths } from 'astro';
import { getCollection } from 'astro:content';
import { ogName, renderOgImage } from '../../og.mjs';

export const getStaticPaths: GetStaticPaths = async () => {
	const docs = await getCollection('docs');
	const pages = docs
		.filter((doc) => doc.id !== '404')
		.map((doc) => ({
			params: { slug: ogName(doc.id) },
			props: { id: doc.id, title: doc.data.title, description: doc.data.description },
		}));
	// The landing page is not in the collection (site/pages/index.astro).
	pages.push({
		params: { slug: 'home' },
		props: {
			id: 'home',
			title: 'Home Automation for Everyone',
			description:
				'DIY smart home devices, Home Assistant apps, 3D prints, workshop builds and biotech lab tools. Open-source designs and honest build guides.',
		},
	});
	return pages;
};

export const GET: APIRoute = async ({ props }) => {
	const image = await renderOgImage(props as { id: string; title: string; description?: string });
	return new Response(new Uint8Array(image), { headers: { 'Content-Type': 'image/jpeg' } });
};
