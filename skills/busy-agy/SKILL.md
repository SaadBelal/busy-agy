---
name: busy-agy
description: >-
  Perch the 1C pixel-art Antigravity mascot ("Busy Agy") inline in chat, open
  the live side-panel stage, switch costumes/accessories, or trigger live
  animations (coding, reading, searching, terminal, subagent swarm, celebration).
  Use when the user asks to show Busy Agy, dress it up, or test its animations.
---

# Busy Agy

Use the `busy-agy_stage` MCP server tools to display and control **Busy Agy**
(the **1C · Pure + Zero-G Stars** pixel-art Antigravity mascot):

1. **Perch inline in chat**: Call `perch_in_chat` to render Busy Agy perched
   right above a compact message-box bar directly inside the conversation.
2. **Open the full side-panel stage**: Call `open_stage` to launch Busy Agy in
   the Antigravity side pane with live hook tracking, costume wardrobe, and
   animation demos.
3. **Trigger an action or swarm demo**: Call `trigger_action` with `act`
   (`idle`, `thinking`, `coding`, `reading`, `searching`, `running`, `swarm`,
   `done`) and optional `subagentCount` (0–5) or `detail`.
4. **Customize costume/accessories**: Call `set_costume` with `hat` (`none`,
   `wizard`, `pirate`, `crown`, `headphones`, `halo`, `orbit`) or `glintEyes`
   (`true`/`false`).
