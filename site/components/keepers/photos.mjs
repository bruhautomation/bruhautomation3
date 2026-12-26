// The eight photos in the overview's working demo, in the order they were
// "taken". The first three are one leap, for comparing; the third is blurry.
// Credits for every picture: https://github.com/bruhautomation/Keepers/blob/main/docs/PHOTOS.md
const files = import.meta.glob('../../../apps/keepers/images/demo/*.webp', { eager: true, import: 'default' });
const pick = (n) => files[`../../../apps/keepers/images/demo/${n}.webp`];

export const PHOTOS = [
	{ src: pick('1'), alt: "A red fox in mid-leap over snow, nose down", name: 'DSC04234.JPG', info: '1/2500 s   f/10   ISO 400' },
	{ src: pick('2'), alt: "The same fox a moment later, coming down", name: 'DSC04235.JPG', info: '1/2500 s   f/10   ISO 400' },
	{ src: pick('3'), alt: "The fox again, blurry", name: 'DSC04236.JPG', info: '1/160 s   f/10   ISO 400', bad: 'Looks blurry' },
	{ src: pick('4'), alt: "A river winding past yellow autumn grass", name: 'DSC04249.JPG', info: '1/250 s   f/5.6   ISO 400' },
	{ src: pick('5'), alt: "Two bison in sagebrush", name: 'DSC04263.JPG', info: '1/500 s   f/11   ISO 200' },
	{ src: pick('6'), alt: "One of the bison, side on", name: 'DSC04264.JPG', info: '1/500 s   f/11   ISO 200' },
	{ src: pick('7'), alt: "A waterfall at the far end of a deep canyon", name: 'DSC04281.JPG', info: '1/400 s   f/8   ISO 125' },
	{ src: pick('8'), alt: "A bison calf looking straight at the camera", name: 'DSC04292.JPG', info: '1/640 s   f/5.6   ISO 400' },
];
