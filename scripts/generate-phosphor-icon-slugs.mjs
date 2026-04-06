import { readFile, writeFile } from "node:fs/promises";

const sourcePath =
  new URL("../node_modules/@phosphor-icons/web/src/regular/selection.json", import.meta.url);
const targetPath =
  new URL("../src/lib/phosphorIconSlugs.json", import.meta.url);

const source = JSON.parse(await readFile(sourcePath, "utf8"));
const slugs = source.icons
  .map(({ properties }) => properties.name)
  .sort((left, right) => left.localeCompare(right, "en"));

await writeFile(targetPath, `${JSON.stringify(slugs, null, 2)}\n`);
