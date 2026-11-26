# Wheel companion app · test prototype

A clickable prototype of the pressure-sensing wheel cover's companion app, built from the Figma Hi-Fi for final user testing. It is one self-contained HTML page with no network dependencies apart from the Manrope font.

- **On a laptop**, you see the phone (390 × 844), the car screen (800 × 480) and a simulated wheel side by side.
- **On a phone**, the app runs full screen. Add it to the home screen to hide the browser bars.

## Running a session

1. Open the page and press **`** (backtick) or **F** to show the facilitator controls. On a phone, triple-tap the top edge of the screen.
2. Enter the participant ID. **Reset for next participant** clears the app and the log, and moves the ID on by one (P01 → P02).
3. Use **Start of setup** for a first-time participant, or **Skip setup (Figma state)** to start on Home. Skip setup gives drive 2 of 5, wet roads and a connected wearable.
4. During a task, fake the wheel from the panel or the keyboard:

| Key | Action |
|---|---|
| ← / → | Answer left (no) / right (yes) with the gesture set in Configurations |
| D | Start a drive / park |
| 1 · 2 · 3 | Road-conditions, tiredness, tension prompt |
| Q · E | Take the left / right hand off (or put it back) |
| H | Both hands on |
| B (hold) | Firm squeeze on the calibration screen |
| W | Wet / dry roads |

The prototype follows the handoff rules:
- Tiredness and tension prompts stay off until 5 learning drives are done. The panel offers **Fire anyway** if you need one sooner.
- A road prompt fires on its own when it is wet, you are driving and a hand comes off. It clears when both hands are back on.
- An unanswered prompt times out after 10 s and counts as no.
- Parking after a learning drive offers the post-drive check-in.

**Second window**, in the panel, opens the controls in their own tab of the same browser. That lets the participant's screen stay clean.

## Event log

Every screen view, tap, prompt, answer, timeout and setting change is logged with a timestamp. Use **Download CSV** or **Copy CSV** in the panel. The log persists in the browser until you reset, so copy it out after each participant.

## Build and deploy

```sh
node build.mjs   # writes docs/ (the website) and dist/artifact.html (the claude.ai copy)
```

GitHub Pages serves the `docs/` folder on `main` (Settings → Pages → Deploy from a branch → `main` / `/docs`). After a change, run the build, commit `docs/` and push: the site updates within a minute or two.

Source lives in `src/`: `styles.css` (tokens from the Figma design system), `app.js` (screens, prompt engine, facilitator panel) and `page.html` (shell).
