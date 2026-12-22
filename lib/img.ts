/* Responsive images: built-in pack and Coming Soon photos have a 480 px copy ("-480.webp") next to the
   900 px original, so phones download about a third of the bytes. Other images (admin uploads) are used as they are. */
const HAS_SMALL = /^\/images\/(packs|soon)\/[\w-]+\.webp$/;

export const srcSetFor = (url?: string) => (url && HAS_SMALL.test(url) && !url.endsWith("-480.webp") ? `${url.replace(/\.webp$/, "-480.webp")} 480w, ${url} 900w` : undefined);

/** Product / Coming Soon cards: 2 per row on phones, 3 on tablets, 4 on desktop. */
export const CARD_SIZES = "(max-width: 700px) 46vw, (max-width: 1080px) 30vw, 290px";
