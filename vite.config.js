import { existsSync } from "node:fs";
// An interrupted optional tile build must not advertise incomplete coverage.
function complete(z) {
  for (let x = 0; x < 2 ** z; x++)
    for (let y = 0; y < 2 ** z; y++)
      if (!existsSync(`public/t/${z}/${x}/${y}.webp`)) return false;
  return true;
}
export default {
  base: "./",
  define: { __MAX_TILE__: complete(4) && complete(5) ? 5 : 3 },
};
