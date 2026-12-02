# Episode 018 clarity revision — local review

The customer-first explanation now starts with one concrete action: Asha changes a quantity from 1 to 2. She expects a refreshed quantity and total; instead the cart keeps loading. The normal Spring Boot save/read flow is explained before the retention bug. Cache, eviction, reference, Java heap and the deeper diagnostic terms are defined before the discussion relies on them.

The senior reasoning remains explicit: abandoned copies across many shoppers compete for the same Java memory; this can contribute to memory pressure and delayed requests, but a spinner alone does not prove the cause. Identify the retaining owner, apply Caffeine lifecycle policies, preserve the database record, reload missing copies, handle store failure and verify response times/errors alongside memory. The teaching map is distinct from an untested Caffeine integration and from a measured production result.

Article, primary simulator and replacement narration share the same sequence. Main counters are 2 useful copies during the normal-flow explanation, 30 abandoned/reachable copies, then 8 size-limited copies with all 30 original cart records preserved. The healthy scenario responds normally and does not claim a leak. Quantity/price calculations and latency are not simulated by those counters.

The previous verified media under `public/blog/episodes/018/redesign` is preserved. The new media is separate under `public/blog/episodes/018/clarity`: 1080 × 1920, 30 fps, 82.5 seconds, H.264/AAC, `en-IN-PrabhatNeural`, 29 speech-word-timed caption cues. All seven scenes have audible narration; RMS −17.34 dB and peak −1.92 dB. Exact script/caption alignment and decoded representative frames passed inspection.

Six model tests passed, including a normal response in the healthy control. Desktop/mobile browser checks passed all scenarios, navigation, sliders, quiz, motion, reduced motion, keyboard controls, original archived lab, canonical URL and new video play/pause/seek/captions. No lab WCAG A/AA violations were detected by the tested ruleset. Feedback/database configuration is unchanged; the earlier local persistence limitation still applies.

Typecheck, focused lint and the production build passed. The owner approved committing and pushing this reviewed revision after the local preview.
