import {
  setupMockBackend,
  waitForAppReady,
} from "../../../hermes-agent/apps/desktop/e2e/fixtures.ts";
import { test } from "../../../hermes-agent/apps/desktop/e2e/test.ts";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import assert from "node:assert/strict";
const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const prompt = "What makes a reef glow?";
const reply =
  "Corals absorb blue light and emit some of that energy as green, orange or red light. Fluorescent proteins in their tissues make this possible. Under a blue dive lamp, even a small patch of coral can look like a field of stars.";
const followup = "How could I show that in a photograph?";
const tips =
  "Use a blue light to excite the coral and a yellow filter on the lens to block reflected blue light. Start with one small patch of reef, keep the camera steady, and let the glowing edges stand out against the water.";
const id = "aquarium";
for (const mode of ["dark", "light"])
  test("Aquarium in Hermes Desktop | " + mode, async () => {
    const f = await setupMockBackend({
      mockServer: {
        replyForPrompt: (text) => (text.includes(followup) ? tips : reply),
        holdFirstStreamForPrompt: prompt,
      },
      extraConfig: "security:\n  allow_lazy_installs: false\n",
    });
    try {
      const p = f.page;
      const dest = path.join(f.sandbox.hermesHome, "desktop-plugins", id);
      fs.mkdirSync(dest, { recursive: true });
      fs.copyFileSync(
        path.join(root, "desktop/plugin.js"),
        path.join(dest, "plugin.js"),
      );
      const errors: string[] = [];
      p.on("pageerror", (e) => {
        errors.push(e.message);
        console.log("PAGE ERROR", e.message.slice(0, 280));
      });
      p.on("console", (e) => {
        if (/aquarium|plugin|failed to fetch/i.test(e.text()))
          console.log(e.text().slice(0, 210));
      });
      await waitForAppReady(f, 90000);
      const cdp = await p.context().newCDPSession(p);
      const resize = async (width: number, height: number, dpr = 2) =>
        cdp.send("Emulation.setDeviceMetricsOverride", {
          width,
          height,
          deviceScaleFactor: dpr,
          mobile: false,
        });
      await resize(1440, 900);
      const idle = (ms: number) => p.waitForTimeout(ms);
      await p.evaluate(
        async ({ id, mode }) => {
          const values = {
            "hermes-desktop-theme-v2": id,
            "hermes-desktop-mode-v1": mode,
            "hermes-desktop-profile-themes-v1": JSON.stringify({ default: id }),
            "hermes-desktop-profile-modes-v1": JSON.stringify({
              default: mode,
            }),
          };
          await window.hermesDesktop.uiPreferences.write({ values });
          for (const [k, v] of Object.entries(values))
            localStorage.setItem(k, v);
          location.hash = "#/";
        },
        { id, mode },
      );
      if (mode === "dark")
        for (const name of [
          "atlas",
          "luna",
          "nova",
          ...Array.from({ length: 16 }, (_, i) => "studio-" + (i + 1)),
        ]) {
          const dir = path.join(f.sandbox.hermesHome, "profiles", name);
          fs.mkdirSync(dir, { recursive: true });
          fs.writeFileSync(path.join(dir, "config.yaml"), "{}\n");
        }
      await p.reload();
      await waitForAppReady(f, 30000);
      await p.emulateMedia({ reducedMotion: "no-preference" });
      await idle(1000);
      await p.keyboard.press("ControlOrMeta+b");
      await idle(400);
      await p.keyboard.press("ControlOrMeta+Shift+s");
      await idle(900);
      const save = async (name: string) => {
        const { data } = await cdp.send("Page.captureScreenshot", {
          format: "png",
        });
        fs.writeFileSync(
          path.join(root, ".test", mode + "-" + name + ".png"),
          Buffer.from(data, "base64"),
        );
      };
      const tank = p.locator(".aq-tank canvas").first();
      const editor = p
        .locator('[data-slot="composer-surface"] [contenteditable=true]')
        .first();
      async function geometry() {
        const box = await tank.boundingBox({ timeout: 3000 }),
          g = await p
            .locator(".discovery-landing-greeting")
            .first()
            .boundingBox();
        const composer = await p
          .locator('[data-slot="composer-surface"]')
          .first()
          .boundingBox();
        console.log(
          mode,
          await p.locator("html").getAttribute("data-hermes-theme"),
          {
            box,
            g,
            composer,
          },
        );
        return { box, g, composer };
      }
      await p.mouse.move(10, 800);
      await save("desktop");
      const { box } = await geometry();
      assert(box && box.height > 110);
      const state = () => tank.getAttribute("aria-label");
      console.log("Agents", await state());
      assert.match((await state()) || "", /idle/);
      const hash = () =>
        tank.evaluate((el: HTMLCanvasElement) => el.toDataURL());
      // Measure the actual fish canvas, independently of the display refresh rate.
      const fps = await tank.evaluate(async (el: HTMLCanvasElement) => {
        const ctx = el.getContext("2d")!,
          clear = ctx.clearRect;
        let count = 0;
        ctx.clearRect = function (...args) {
          count++;
          clear.apply(this, args);
        };
        const start = performance.now();
        try {
          await new Promise((resolve) => setTimeout(resolve, 2000));
        } finally {
          ctx.clearRect = clear;
        }
        return (count * 1000) / (performance.now() - start);
      });
      console.log(mode, "aquarium FPS", fps.toFixed(1));
      const water = p.locator(".aq-ocean canvas");
      assert.equal(await water.count(), 1);
      const waterFrame = () =>
        water.evaluate((el: HTMLCanvasElement) => {
          if (el.width * el.height > 785000)
            throw Error("Water pixel budget exceeded");
          return el.toDataURL();
        });
      const movingWater = await waterFrame();
      const start = await hash();
      await idle(320);
      assert(start !== (await hash()));
      assert(movingWater !== (await waterFrame()));
      await p.emulateMedia({ reducedMotion: "reduce" });
      await idle(300);
      const still = await hash();
      const stillWater = await waterFrame();
      await idle(350);
      assert(still === (await hash()));
      assert(stillWater === (await waterFrame()));
      await p.emulateMedia({ reducedMotion: "no-preference" });
      if (mode === "dark") assert.match((await state()) || "", /atlas idle/);
      const watch = async () => {
        await p.locator(".aq-open").first().click({ timeout: 4000 });
        await p
          .locator(".aq-reef")
          .waitFor({ state: "visible", timeout: 3000 });
        await p.getByRole("button", { name: "Edit fish", exact: true }).click();
      };
      const choose = async (name: string) =>
        p
          .locator(".aq-dialog")
          .getByRole("button", { name, exact: true })
          .click({ timeout: 4000 });
      if (mode === "dark") {
        assert.equal(await tank.getAttribute("data-hidden"), "16");
        await p.locator(".aq-open").first().click();
        await p.locator(".aq-reef").waitFor({ state: "visible" });
        await p.getByLabel("Quality", { exact: true }).selectOption("Eco");
        await idle(400);
        assert.equal(
          await p.locator(".aq-reef").getAttribute("data-quality"),
          "Eco",
        );
        await save("reef");
        await choose("Pause motion");
        await choose("Resume motion");
        await choose("All agents");
        await choose("Next");
        assert.equal(await p.locator(".aq-list button").count(), 8);
        await p.getByLabel("Search agents").fill("studio-16");
        await p.locator(".aq-list button").click();
        await p.getByLabel("Pin to foreground").check();
        await p.getByLabel("Fins", { exact: true }).selectOption("Flowing");
        await p.getByLabel("Markings", { exact: true }).selectOption("Spots");
        await p.getByLabel("Swimming", { exact: true }).selectOption("Playful");
        await p.locator("#aq-size").press("End");
        await choose("Done");
        await p.locator(".aq-open").first().click();
        await p.getByLabel("Quality", { exact: true }).selectOption("Auto");
        await choose("All agents");
        await save("agents");
        await p.getByLabel("Search agents").fill("studio-16");
        await p.locator(".aq-list button").click();
        assert.equal(
          await p.getByLabel("Fins", { exact: true }).inputValue(),
          "Flowing",
        );
        assert.equal(
          await p.getByLabel("Markings", { exact: true }).inputValue(),
          "Spots",
        );
        assert.equal(
          await p.getByLabel("Swimming", { exact: true }).inputValue(),
          "Playful",
        );
        assert(await p.getByLabel("Pin to foreground").isChecked());
        await choose("Done");
      }
      await watch();
      await choose("Clownfish");
      await choose("Peony");
      await p.locator("#aq-size").press("End");
      await idle(400);
      await save("studio");
      if (mode === "dark") {
        await p.locator("#aq-profile").selectOption("atlas");
        assert.equal(await p.locator("#aq-size").inputValue(), "100");
        await p.locator("#aq-profile").selectOption("default");
      }
      await choose("Done");
      await watch();
      assert.equal(await p.locator("#aq-size").inputValue(), "140");
      assert.equal(
        await p
          .locator(".aq-swatches [aria-pressed=true]")
          .getAttribute("aria-label"),
        "Peony",
      );
      assert.equal(
        await p.locator(".aq-shapes [aria-pressed=true]").textContent(),
        "Clownfish",
      );
      await choose("Reset fish");
      assert.equal(await p.locator("#aq-size").inputValue(), "100");
      await choose("Done");
      for (const [width, height, name] of [
        [525, 782, "narrow"],
        [1110, 590, "short"],
      ] as const) {
        await resize(width, height);
        await idle(550);
        await save(name);
        const { box, g } = await geometry();
        assert(
          box &&
            g &&
            box.x >= 0 &&
            box.x + box.width <= width + 1 &&
            box.y + box.height <= g.y + 1,
        );
        assert(await editor.isVisible());
      }
      await resize(1440, 900);
      await idle(450);
      await editor.click();
      await p.keyboard.type(prompt);
      const crossing = p.locator(".aq-crossing").first();
      const arrival = crossing.waitFor({ state: "attached", timeout: 6000 });
      await p.keyboard.press("Enter");
      await arrival;
      await crossing.waitFor({ state: "detached", timeout: 5000 });
      assert.equal(await water.count(), 1);
      await idle(350);
      await save("reply");
      console.log("Reply", await state(), await tank.boundingBox());
      assert.match((await state()) || "", /working/);
      const lane = await tank.boundingBox();
      const card = await p
        .locator('[data-slot="composer-surface"]')
        .first()
        .boundingBox();
      assert(lane && card && lane.height > 300 && lane.x > card.x + card.width);
      assert(lane.x + lane.width <= 1440 && lane.y >= 0);
      if (mode === "dark") {
        assert.equal((await state())?.split(", ").length, 20);
        await p
          .locator(".portal-composer-stop")
          .first()
          .click({ timeout: 5000 });
        await p
          .locator(".portal-composer-stop")
          .first()
          .waitFor({ state: "hidden", timeout: 15000 });
      } else {
        f.mock.releaseHeldStream();
        await p
          .getByText(reply, { exact: true })
          .first()
          .waitFor({ timeout: 20000 });
      }
      await idle(700);
      await save("done");
      assert.doesNotMatch((await state()) || "", /working/);
      if (mode === "light") {
        await editor.click();
        await p.keyboard.type(followup);
        await p.keyboard.press("Enter");
        await p
          .getByText(tips, { exact: true })
          .first()
          .waitFor({ timeout: 20000 });
        await p
          .locator(".portal-composer-stop")
          .first()
          .waitFor({ state: "hidden", timeout: 20000 });
        await save("conversation");
      }
      await resize(960, 760);
      await idle(500);
      assert.equal((await tank.boundingBox())?.height, 48);
      await save("compact");
      await watch();
      await choose("Done");
      await resize(1440, 900);
      await idle(500);
      assert((await tank.boundingBox())!.height > 300);
      await watch();
      await choose("Done");
      assert.deepEqual(errors, []);
    } finally {
      f.mock.releaseHeldStream();
      await f.cleanup();
    }
  });
