import { toBlob } from 'html-to-image';

/** Covers from these hosts go through our own server, so they can be drawn into a picture */
const PROXY = ['books.google.com', 'covers.openlibrary.org'];

/** Wait until every image in the story has loaded (a cover still loading would come out blank) */
async function readyImages(node: HTMLElement) {
  const imgs = [...node.querySelectorAll('img')];
  for (const img of imgs) {
    // (off screen, a lazy image would never load)
    img.loading = 'eager';
    try {
      const u = new URL(img.currentSrc || img.src, location.href);
      if (u.origin !== location.origin && (PROXY.includes(u.hostname) || u.hostname.endsWith('.googleusercontent.com')))
        img.src = `/api/img?url=${encodeURIComponent(u.href)}`;
    } catch {
      /* not a url */
    }
  }
  await Promise.all(
    imgs.map((img) =>
      img.complete && img.naturalWidth
        ? undefined
        : new Promise<void>((resolve) => {
            img.addEventListener('load', () => resolve(), { once: true });
            img.addEventListener('error', () => resolve(), { once: true });
            setTimeout(resolve, 4000);
          }),
    ),
  );
}

/** One story as a story-sized picture (1080 wide), as she sees it on screen */
export async function storyToFile(node: HTMLElement, name: string): Promise<File> {
  await readyImages(node);
  const options = {
    pixelRatio: 1080 / node.offsetWidth,
    cacheBust: false,
    // a cover that didn't load is left out (the drawn cover behind it shows) instead of spoiling the picture
    filter: (n: HTMLElement) => !(n instanceof HTMLImageElement && (!n.complete || n.naturalWidth <= 2)),
    imagePlaceholder: 'data:image/gif;base64,R0lGODlhAQABAAAAACH5BAEKAAEALAAAAAABAAEAAAICTAEAOw==',
  };
  // (Safari sometimes leaves images out of the first drawing: draw once to warm up, then for real)
  await toBlob(node, options).catch(() => undefined);
  const blob = await toBlob(node, options);
  if (!blob) throw new Error('no image');
  return new File([blob], name, { type: 'image/png' });
}

/** Share the pictures (Instagram, WhatsApp, save to Photos…) or, where that isn't possible, download them */
export async function shareFiles(files: File[], title: string) {
  if (navigator.canShare?.({ files })) {
    try {
      await navigator.share({ files, title });
    } catch {
      /* she closed the share sheet */
    }
    return;
  }
  for (const f of files) {
    const a = document.createElement('a');
    a.href = URL.createObjectURL(f);
    a.download = f.name;
    a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 5000);
    await new Promise((r) => setTimeout(r, 250)); // one after the other, so the browser lets them all through
  }
}
