<div align="center">

  <a href="https://github.com/NousResearch/hermes-agent">
    <img src="https://github.com/user-attachments/assets/ac2f5702-c842-4b2e-9340-737481fa0ece" width="88" height="88" alt="Hermes" />
  </a>

  # Aquarium

  **Every agent gets a fish. When your agent goes to work, its fish lights up.**

  Open a new chat to find a sunlit reef. Send your first message and the fish swim alongside the conversation. The water dims behind your words, with a little light still dancing across the sidebar.

  <sub>FOR <a href="https://github.com/NousResearch/hermes-agent">HERMES DESKTOP</a> &nbsp;·&nbsp; COMMUNITY THEME &nbsp;·&nbsp; VERSION 0.1.0</sub>

  <br /><br />

  [Install](#install) &nbsp;·&nbsp; [On the reef](#on-the-reef) &nbsp;·&nbsp; [Fish studio](#fish-studio) &nbsp;·&nbsp; [Motion and quality](#motion-and-quality)

</div>

![A gold veiltail, neon tetra, angelfish and pink clownfish swimming above the coral around the Aquarium title](media/banner.png)

## Install

Use **Hermes Desktop 1.0.0 or later** with the redesigned interface. Aquarium runs entirely in Desktop.

**1. Open Hermes Market → Plugins → Install from Git.** Paste the address below, choose **Review repository**, then install.

```text
https://github.com/Adolanium/hermes-aquarium
```

<details>
<summary>Prefer the terminal?</summary>

```sh
hermes plugins install Adolanium/hermes-aquarium
```

You can decline the prompt to enable the plugin for the agent. Continue with step 2 to enable the theme in Desktop.

To install from a local Git checkout instead, run `python3 install.py` in the repository root and restart Desktop.

</details>

**2. Enable Aquarium** in **Hermes Market → Plugins**. Check the Desktop switch even if you installed from the terminal.

**3. Open a new chat** and enter this in the message box.

```text
/skin aquarium
```

You can also open the command palette with <kbd>⌘</kbd> <kbd>K</kbd> on macOS or <kbd>Ctrl</kbd> <kbd>K</kbd> on Windows and Linux, choose **Change theme**, and pick **Aquarium**.

## On the reef

![Four fish swim beside six agents and recent conversations in the Chats sidebar](media/aquarium.jpg)

- **Hover over a fish** to see its agent’s name. To keep names visible, run **Aquarium: Toggle agent names** in the command palette.
- **Send a message.** The working fish glows, swims faster and leaves a wake. It settles back down when the reply finishes or you stop it.
- **Keep an eye on the school.** Up to three fish [swim beside a wide chat](media/conversation.jpg). Open the Chats sidebar or narrow the window and the fish [move below the composer](media/compact.jpg) when space gets tight.

| [![A working fish beside a dark conversation](media/working.jpg)](media/working.jpg) | [![Finn answers a question about reef photography in light mode with recent chats visible](media/light.jpg)](media/light.jpg) |
|:---:|:---:|
| **Dark** · A glow beside the chat | **Light** · Sunlight through the water |

<details>
<summary><strong>Where are the rest of my agents?</strong></summary>

The reef brings up to four fish into the foreground. Your focused agent gets first choice, followed by working agents and then pinned fish. **+N** counts the others. A dot beside the count means someone out of view is working.

Open **Aquarium → All agents** to search by name or profile ID. Pick a result to edit its fish. If Desktop exposes multiple connections, you can browse their reefs without switching chats.

![Six searchable profiles with activity labels and pinned fish](media/agents.jpg)

</details>

## Fish studio

Click a fish or run **Aquarium: Edit fish** in the command palette. The default profile starts as a gold veiltail. Try an angelfish, a clownfish or a neon tetra, then give it your own colours, markings and fins.

[![Fish studio with a live preview of Pearl as a pink clownfish, colour swatches and controls for size and movement](media/studio.jpg)](media/studio.jpg)

Choose how it swims, adjust its size or **Pin to foreground**. Fish scale to fit the available space. Desktop saves changes as you go, separately for each profile and connection. **Reset fish** restores just the selected fish.

## Motion and quality

Open [**Aquarium → Quality**](media/reef.jpg) to change how the reef moves.

| Mode | How it runs |
| --- | --- |
| **Auto** | Starts at Balanced and adjusts to frame times on your device. |
| **Eco** | Targets 15 fps for lighter graphics use. |
| **Balanced** | Targets 24 fps. |
| **Cinematic** | Targets 30 fps with up to 2× resolution. |

The fish beside a chat use a lower frame rate. Choose **Pause motion** or run **Aquarium: Toggle motion** to keep the reef still. The **Working** labels stay live. Your system’s **Reduce Motion** setting takes precedence. The theme is silent.

<details>
<summary><strong>What the theme can see</strong></summary>

Aquarium asks Hermes Desktop for the selected connection’s profile list and follows session activity. It can track background sessions whose owners Desktop has identified. Individual subtasks and sessions with unknown owners don’t get separate fish. The tiny monochrome fish in the distance are scenery.

The artwork is bundled with the theme and drawn locally with Canvas 2D. Aquarium saves fish designs and display preferences in Desktop. It doesn’t read messages, send prompts or contact an external image service.

</details>

<details>
<summary><strong>Switch, update or remove</strong></summary>

Use `/skin list` to see your themes or `/skin nous` to return to the default. Disable or remove Aquarium in **Hermes Market → Plugins**.

For a terminal installation, update with `hermes plugins update hermes-aquarium` or uninstall with `hermes plugins remove hermes-aquarium`.

</details>

<details>
<summary><strong>Build and test</strong></summary>

Edit the source in [dev](dev). The build bundles the reef illustration and JavaScript into [desktop/plugin.js](desktop/plugin.js). Commit the rebuilt plugin with source changes so Desktop can load it directly.

```sh
node dev/build.mjs
node --test dev/*.test.js
hermes plugins validate .
```

With a built Hermes Desktop checkout at `../../hermes-agent`, run `sh dev/test.sh` for isolated Electron tests using a mock backend. Screenshots go to `.test/`. Recheck chat and composer selectors after Desktop layout changes.

</details>

<br />

<div align="center">
  <em>Two knocks on the glass at midnight.</em><br />
  <sub>Who knocks back?</sub>
  <br /><br />
  <sub>On dry land, try <a href="https://github.com/Adolanium/hermes-arbor-vitae">Arbor Vitae</a> or <a href="https://github.com/Adolanium/hermes-snowdrift">Snowdrift</a>.</sub>
</div>

## License

[MIT](LICENSE) © Adolanium

> **Community project**
>
> Aquarium is an independent community theme with no affiliation with or endorsement from [Nous Research](https://github.com/NousResearch) or the [Hermes Agent project](https://github.com/NousResearch/hermes-agent). All names and marks belong to their respective owners.
