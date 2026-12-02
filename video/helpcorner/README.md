# HelpCorner customer-story walkthrough

Local revision, 2 December 2026. The owner requested the same Indian male English voice as the blog explainers: Microsoft `en-IN-PrabhatNeural`. The story starts with a donor's offer, the distributor's coordination problem and a recipient's need, then follows registration, distribution quotes, acceptance/rejection, matching, transfer coordination, updates and history. IoT work is excluded.

The owner-supplied journal informs the coordination problem. Its hardware proposal, literature-review outcomes, authorship and research claims are not used as implementation evidence. The owner separately supplied the app's current flows and configuration. No journal, secrets or connection settings are included in the media pipeline; narration uses only `scenes.json`.

## Local generation

1. `py scripts/helpcorner/synthesize.py` — sends the narration text to Microsoft's Edge speech service; requires authorization for that disclosure. Produces seven MP3 segments, spoken-word boundaries, exact-script caption cues and a frame timeline. Uses the existing cached Python speech dependencies.
2. `node scripts/helpcorner/render-frames.cjs` — renders scene entries, role transitions, status changes and caption boundaries using the standalone Remotion composition.
3. `py scripts/helpcorner/encode.py` — encodes the frames at 30 fps with moving flow markers, speech-aligned narration, H.264/AAC and fast-start metadata. The markers illustrate a flow; they are not live backend events.
4. `py scripts/helpcorner/validate.py` — checks codecs, dimensions, duration, audio levels for every scene, clipping, exact script/caption alignment and representative decoded frames. Review artifacts remain in `.cache/helpcorner/story-review`.
5. `node tests/helpcorner-browser.cjs` — with the local app on port 3002, checks all three user journeys, mobile sizing, absence of the duplicate image and IoT claims, new player source, playback, seeking and loaded captions.

The MP4 runs 102.27 seconds at 1920 × 1080. The original supplied walkthrough remains preserved at its original path. The replacement is linked only after media verification. The estimated `preview-timeline.json` is for visual drafting; final rendering always reads the speech-derived timeline under `public/demo/helpcorner/story`.
