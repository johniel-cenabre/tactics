// Sprite image loading. Textures are cached per URL and shared by every user.

import * as THREE from 'three';
import { assetUrl } from '../../core/asset-url.js';

const images = new Map();
const textures = new Map();

/** Load an image once; resolves to a decoded HTMLImageElement. */
export function loadImage(file) {
  if (!images.has(file)) {
    const img = new Image();
    img.src = assetUrl(`sprites/${file}`);
    const ready = img.decode().then(() => img);
    ready.catch(() => images.delete(file)); // allow a retry after a network hiccup
    images.set(file, ready);
  }
  return images.get(file);
}

/**
 * Colors stay in sRGB end to end (sprite shaders are unlit), and alpha is
 * premultiplied so filtered edges never pick up a dark fringe.
 */
export function configureSpriteTexture(tex) {
  tex.colorSpace = THREE.NoColorSpace;
  tex.premultiplyAlpha = true;
  tex.magFilter = THREE.LinearFilter;
  tex.minFilter = THREE.LinearMipmapLinearFilter;
  tex.generateMipmaps = true;
  tex.needsUpdate = true;
  return tex;
}

/** Phones draw heroes near half size, so half the resolution looks the same there. */
const SMALL_SCREEN = Math.min(window.screen.width, window.screen.height) * Math.min(window.devicePixelRatio, 1.5) < 700;

function halved(img) {
  const canvas = document.createElement('canvas');
  canvas.width = Math.ceil(img.naturalWidth / 2);
  canvas.height = Math.ceil(img.naturalHeight / 2);
  const ctx = canvas.getContext('2d');
  ctx.imageSmoothingQuality = 'high';
  ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
  return canvas;
}

/**
 * Shared texture for a sprite file. Resolves once it is ready to draw. `adaptive`
 * art is stored at half size on small screens, a quarter of the graphics memory.
 */
export function loadSpriteTexture(file, { adaptive = false } = {}) {
  if (!textures.has(file)) {
    const ready = loadImage(file).then((img) => {
      const tex = configureSpriteTexture(new THREE.Texture(adaptive && SMALL_SCREEN ? halved(img) : img));
      tex.flipY = false; // atlas coordinates count from the top-left corner
      return tex;
    });
    ready.catch(() => textures.delete(file));
    textures.set(file, ready);
  }
  return textures.get(file);
}

/**
 * Free the graphics memory of the art in a folder that is not on the board any more. The
 * picture stays loaded, so the art is back by itself the next time it is drawn.
 * @param {string} folder e.g. 'heroes'
 * @param {Set<string>} inUse file names to leave alone
 */
export function freeTextures(folder, inUse) {
  for (const [file, ready] of textures) {
    if (file.startsWith(`${folder}/`) && !inUse.has(file)) ready.then((tex) => tex.dispose(), () => {});
  }
}
