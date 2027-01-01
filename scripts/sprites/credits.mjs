// Writes the attribution file required by the art licenses.

import { writeFileSync } from 'node:fs';
import { collectCredits, LPC_SOURCE } from './lpc.mjs';
import { LPC_REVISED_SOURCE, TERRAIN_CREDITS } from './terrain-sources.mjs';

const list = (items) => [...new Set(items)].join(', ');

export async function writeHeroCredits(lib, path) {
  const rows = await collectCredits(lib);
  const heroes = rows.map((r) => [
    `### ${r.item} — \`${r.file}\``,
    `- Authors: ${list(r.authors)}`,
    `- Licenses: ${list(r.licenses)}`,
    ...(r.urls?.length ? [`- Source: ${list(r.urls)}`] : []),
  ].join('\n')).join('\n\n');
  const everyone = [...new Set(rows.flatMap((r) => r.authors))].sort((a, b) => a.localeCompare(b));

  writeFileSync(path, `# Art credits

The sprites in this folder are built from the **Liberated Pixel Cup (LPC)** artwork.
The heroes were composed and recolored for this game, so the hero sheets are
derivative works and are shared under **CC BY-SA 4.0** (https://creativecommons.org/licenses/by-sa/4.0/).
The story map shows some of those heroes, so the same license covers \`story-map.webp\`.
Keep this file next to the sprites when you publish or share the game.
The blowgun, runed greatsword, golden cross, great axe, leaf wreath and all battle effects
were drawn for this game, and so were the bear, the demon and the treant.

LPC heroes: ${everyone.join(', ')}.

Terrain: ${TERRAIN_CREDITS.everyone}.

## Terrain — \`terrain.webp\`, \`props.webp\`, \`story-map.webp\`, \`stages/*.webp\`

Source: ${LPC_REVISED_SOURCE}
License: ${TERRAIN_CREDITS.license}

${TERRAIN_CREDITS.items.map((i) => `- ${i}`).join('\n')}

## Heroes — \`heroes/*.webp\`

Source: ${LPC_SOURCE}

${heroes}
`);
}
