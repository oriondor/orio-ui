import { readFileSync, readdirSync } from "node:fs";
import { join, relative } from "node:path";
import { describe, expect, it } from "vitest";

// Read as text: importing the barrel pulls in useUrlSync's Nuxt-only `#imports`.
const runtimeDir = join(__dirname, "../src/runtime");
const componentsDir = join(runtimeDir, "components");

/** Rendered only by their parent component, never placed by consumers. */
const internal = [
  "Canvas/tools/",
  "Toast/components/Host.vue",
  "date/components/CalendarGrid.vue",
];

const barrelSources = ["index.ts", "canvas.ts"]
  .map((file) => readFileSync(join(runtimeDir, file), "utf8"))
  .join("\n");

const exportedPaths = new Set(
  [...barrelSources.matchAll(/from "\.\/components\/([^"]+\.vue)"/g)].map(
    (match) => match[1],
  ),
);

const publicComponents = readdirSync(componentsDir, { recursive: true })
  .map(String)
  .filter((path) => path.endsWith(".vue"))
  .map((path) => relative(componentsDir, join(componentsDir, path)))
  .filter((path) => !internal.some((fragment) => path.startsWith(fragment)));

describe("runtime barrel (orio-ui/runtime)", () => {
  it("exports every public component", () => {
    const missing = publicComponents.filter((path) => !exportedPaths.has(path));
    expect(missing).toEqual([]);
  });
});
