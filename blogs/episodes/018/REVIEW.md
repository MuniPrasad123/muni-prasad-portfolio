# Episode 018 integration review — 2 December 2026

Canonical URL: `/blog/java-memory-leak-bounded-cart-cache`. Publication date, episode number, author, feedback component, related links and original comparison lab are preserved. The supplied files remain under `redesign/` for provenance; that folder's synthetic preview is not the published narrator. Earlier article/example versions are saved under `original/`.

The active article, new cart-cache lab and video follow Asha's two-product cart while distinct shoppers' cached copies accumulate. Main teaching counts: 2 → 18 → 30 cached copies; GC preserves the reachable 30; the bounded policy retains 8 copies while the modeled authoritative store retains all 30 originals. A cache miss reloads Asha's saved cart; the store-failure scenario returns a controlled retry message instead of inventing an empty cart. Separate expiry and healthy-cache scenarios make the limits explicit. These counts do not predict latency, heap bytes or production gains.

The Java teaching map uses a different scale (20,000 unique IDs, capacity 100) and a deliberately in-memory mock store. It is not Caffeine and is not an isolated heap benchmark. The supplied Spring/Caffeine integration remains an uncompiled fragment requiring repository and authorization integration. The article explains those boundaries and the maintenance/consistency caveats.

## Verified locally

- Six Node model tests passed: reachable retention after GC, bounded-copy/original separation, controlled store failure, idle expiry/reload, healthy bounded growth, capacity exercise and invalid inputs.
- Java source compiled with `--release 17` and executed on the installed JDK. Capacity, expiry, exact-TTL reload, invalidation, repeated-key cardinality and missing-cart checks passed.
- Browser checks passed for all four scenarios, next/previous/reset/autoplay/pause, separate motion pause, keyboard operation, quiz, component help, sliders and reduced motion.
- Lab accessibility: zero detected WCAG A/AA violations in the tested ruleset. Desktop and phone widths have no horizontal overflow after constraining the native scenario selector.
- Actual new MP4 loaded and played; pause, chapter seek, captions, open-video link, canonical metadata and original lab controls passed. The shared `LessonVideo` and `PracticeFrame` components are reused, matching Episode 009 conventions.
- Narration: Microsoft `en-IN-PrabhatNeural`, same Indian male English voice as earlier blog explainers. MP4 is H.264/AAC, 1080 × 1920 at 30 fps, 85.5 seconds. All seven scenes have non-silent audio; global RMS −17.69 dB and peak −2.17 dB. Twenty-eight exact-script cues derive from speech word boundaries. Representative decoded frames were inspected.
- Typecheck passed. Full lint passed with the two existing image warnings in `GitHubHighlights.tsx` and `Projects.tsx`; no errors.
- Production build passed. A final production-server preview confirmed the full-width article header at desktop/phone widths, preserved feedback form, and native video fullscreen enter/exit.
- Feedback limitation: the unchanged local feedback API returns 503 because the local portfolio database/secret configuration is absent. Form presence was verified; live likes/comment persistence was not. No feedback writes were performed and no database configuration was changed.

Local preview: http://localhost:3002/blog/java-memory-leak-bounded-cart-cache

Media and browser reports/screenshots live in `.cache/episode018/review`. Source commands are `scripts/episode018/synthesize.py`, `render-frames.cjs`, `encode.py`, and `validate.py`; standalone Remotion entry is `video/episode018/CartCacheStory.tsx`. Speech generation sends only the public narration script to the same Microsoft speech service used for previous blog videos.

Owner requested a commit. Push and deployment are not authorized by this task.
