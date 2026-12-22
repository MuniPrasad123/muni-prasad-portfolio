---
title: "Java Flight Recorder: Find the Real Cause of Slow Requests"
description: "Asha waits for her order history while CPU spikes."
slug: "episode-022-java-flight-recorder-find-the-real-cause-of-slow-requests"
date: "2026-12-18"
tags: ["Commerce", "Backend engineering"]
folder: "Systems engineering"
cover: "/blog/thumbnails/episode-022.svg"
coverAlt: "A JFR recording links a slow Java request to an observed allocation or CPU hotspot."
draft: false
sample: false
level: "Architecture in Motion · Episode 022"
lab: "/blog/episodes/022/lab.html"
overview: {"problem": "Asha waits for her order history while CPU spikes.", "solution": "Capture a bounded JFR recording under representative load and inspect allocation stacks, GC and CPU in JDK Mission Control.", "note": "Illustrative simulator · synthetic teaching scenario"}
updated: "2026-12-18"
video: "/blog/episodes/022/redesign/lesson.mp4"
videoPoster: "/blog/episodes/022/redesign/poster.png"
videoCaptions: "/blog/episodes/022/redesign/captions.vtt"
videoCaption: "Character animation with synthetic Indian male English narration."
videoSummary: "Follow an order history slowdown from allocation symptoms through a bounded JFR recording and a measured fix."
videoChapters: [{"time": 0.0, "label": "Order history is slow"}, {"time": 15.433, "label": "Follow the discarded boxes"}, {"time": 32.933, "label": "Record a short sample"}, {"time": 49.767, "label": "Fix the verified hotspot"}, {"time": 68.033, "label": "Measure the customer outcome"}]
---

## The customer problem
Asha waits for her order history while CPU spikes.

This is a synthetic teaching scenario, not a disclosed customer incident. The customer needs a correct, understandable outcome, not just a technical success log.

## Why it happens
Repeated allocation creates garbage collection pressure; latency alone cannot establish the cause.

Follow the flow: **Shopper → Java service → JFR / JMC**. First reproduce the symptom with a controlled input and verify the suspected cause before modifying production.

## The targeted solution
Capture a bounded JFR recording under representative load and inspect allocation stacks, GC and CPU in JDK Mission Control.

### Implementation starting point
The following is an illustrative implementation fragment or command, not a complete deployable application. Adapt the schema, parameters, configuration and permissions to your stack.

```text
jcmd <pid> JFR.start name=checkout settings=profile duration=60s filename=checkout.jfr
jcmd <pid> JFR.check
# Compare same workload before and after using JMC; use JMH for isolated microbenchmarks.
```

## Before versus after
- Before: Repeated allocation creates garbage collection pressure; latency alone cannot establish the cause.
- After: Capture a bounded JFR recording under representative load and inspect allocation stacks, GC and CPU in JDK Mission Control.
- Customer outcome: Remove the verified allocation hotspot and measure again.

## Interactive simulation
Open [the interactive simulation](#interactive-lab), change **Temporary objects per request**, and compare the two designs using **Allocation units**. The values are computed from a simple teaching model; they are not production measurements.

## Verification and trade-offs
On Java 21, the review fixture created a short JFR recording and read it back. It asserted that one synthetic request event was present with an order count of three. Comparing real allocation hotspots and response times requires a representative workload and a separate recording.

Illustrative allocation units, not measured latency. JFR data can expose sensitive details; restrict access. JMH needs warmup, forks and consumed results.

Test the failure path, fix path, boundary case and repeated execution. Record actual metrics separately, confirm data correctness, and monitor regressions before rollout.

## Takeaway
Remove the verified allocation hotspot and measure again.

[View the supplied infographic](/blog/episodes/022/highlights.gif).

## References and further reading
- https://docs.oracle.com/en/java/java-components/jdk-mission-control/9/user-guide/jdk-mission-control.html
