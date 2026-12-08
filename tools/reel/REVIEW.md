# Review — Eddie showreel (v1)

Output: `public/videos/eddie-showreel.mp4` · 1920×1080 · 30 fps · 30 s · 8.4 MB · silent.

Creative calls
- One storyline (built without stopping, as asked): a real viral short (2.7M views) → a wall of 8 real shorts → four business numbers next to real clips → the Hook/Edit/Test/Scale pipeline → EDDIE end card on the accent orange.
- Only real footage from `public/videos` (trimmed into `assets/clips`) and numbers already published in the portfolio (`src/data`, resume).
- Transitions: whip (hook → wall), scale/fade drift-out (wall → proof), blur swaps between stats, blur dip (proof → pipeline), zoom through the "Scale" pill into the orange end card.

Measured / looked at
- `hyperframes check`: passes. Kept warnings: nested media start basis (times are local to the proof scene on purpose), counter proxies without a DOM baseline (number count-ups), 4 timed clips in proof (one per stat), film_silent (see below).
- Snapshots at every beat and the rendered MP4 frames were looked at; footage plays in every phone.

Not done
- No music or sound effects: there is no music source in this session (HeyGen not signed in). Add one with `npx hyperframes auth login` and the `/media-use` bgm search, or drop your own track into `assets/` as an `<audio>`.

Weakest shot / next
- Wall → proof seam is a plain fade; with more time the first wall phone would carry into the proof phone.
