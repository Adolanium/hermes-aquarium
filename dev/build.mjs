import { readFileSync, writeFileSync } from "node:fs";
const file = (path) => new URL("../" + path, import.meta.url);
const source = readFileSync(file("dev/theme.js"), "utf8");
writeFileSync(
  file("desktop/plugin.js"),
  source
    .replace("/* ocean */", readFileSync(file("dev/ocean.js"), "utf8"))
    .replace(
      'import { fish } from "./fish.js";',
      "const fish=(()=>{" +
        readFileSync(file("dev/fish.js"), "utf8").replace(
          "export function",
          "function",
        ) +
        "\nreturn fish;})();",
    )
    .replace(
      'import { school } from "./school.js";',
      readFileSync(file("dev/school.js"), "utf8").replace(
        "export function",
        "function",
      ),
    )
    .replace(
      'import { capacity, cast, qualityFor, adapt } from "./layout.js";',
      readFileSync(file("dev/layout.js"), "utf8").replaceAll(
        "export function",
        "function",
      ),
    )
    .replace("__REEF__", readFileSync(file("art/reef.jpg")).toString("base64")),
);
