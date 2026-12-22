---
title: "Service Discovery and Graceful Routing"
description: "Asha sees errors while a checkout instance is being replaced."
slug: "episode-023-service-discovery-and-graceful-routing"
date: "2026-12-18"
tags: ["Commerce", "Backend engineering"]
folder: "Systems engineering"
cover: "/blog/thumbnails/episode-023.svg"
coverAlt: "A draining service instance stops receiving new traffic and finishes work already in progress."
draft: false
sample: false
level: "Architecture in Motion · Episode 023"
lab: "/blog/episodes/023/lab.html"
overview: {"problem": "Asha sees errors while a checkout instance is being replaced.", "solution": "Use readiness checks, remove draining endpoints, and allow in-flight requests to finish within a shutdown deadline.", "note": "Illustrative simulator · synthetic teaching scenario"}
updated: "2026-12-18"
video: "/blog/episodes/023/redesign/lesson.mp4"
videoPoster: "/blog/episodes/023/redesign/poster.png"
videoCaptions: "/blog/episodes/023/redesign/captions.vtt"
videoCaption: "Character animation with synthetic Indian male English narration."
videoSummary: "Follow a checkout request during a service replacement and see how routing and draining protect it."
videoChapters: [{"time": 0.0, "label": "One checkout fails on refresh"}, {"time": 15.167, "label": "Take the closing counter off the sign"}, {"time": 31.033, "label": "The endpoint list is behind"}, {"time": 47.333, "label": "Remove, drain, and terminate"}, {"time": 65.8, "label": "Keep checkout available"}]
---

## The customer problem
Asha sees errors while a checkout instance is being replaced.

This is a synthetic teaching scenario, not a disclosed customer incident. The customer needs a correct, understandable outcome, not just a technical success log.

## Why it happens
A router still sends traffic to a draining or unready instance.

Follow the flow: **Customer → Gateway → Service pods**. First reproduce the symptom with a controlled input and verify the suspected cause before modifying production.

## The targeted solution
Use readiness checks, remove draining endpoints, and allow in-flight requests to finish within a shutdown deadline.

### Implementation starting point
The following is an illustrative implementation fragment or command, not a complete deployable application. Adapt the schema, parameters, configuration and permissions to your stack.

```text
management.endpoint.health.probes.enabled=true
server.shutdown=graceful
spring.lifecycle.timeout-per-shutdown-phase=30s
```

## Before versus after
- Before: A router still sends traffic to a draining or unready instance.
- After: Use readiness checks, remove draining endpoints, and allow in-flight requests to finish within a shutdown deadline.
- Customer outcome: New requests reach healthy instances; existing work gets a chance to finish.

## Interactive simulation
Open [the interactive simulation](#interactive-lab), change **Requests during replacement**, and compare the two designs using **Failed requests**. The values are computed from a simple teaching model; they are not production measurements.

## Verification and trade-offs

A local fixture verified that new requests skip starting and draining instances. It also checked the outcome when no eligible instance remains. Endpoint propagation and active connection draining still require a cluster test.

Failed requests are a simplified routing model; readiness propagation is not instantaneous. Coordinate load balancer draining and termination grace periods.

Test the failure path, fix path, boundary case and repeated execution. Record actual metrics separately, confirm data correctness, and monitor regressions before rollout.

## Takeaway
New requests reach healthy instances; existing work gets a chance to finish.

[View the supplied infographic](/blog/episodes/023/highlights.gif).

## References and further reading
- https://kubernetes.io/docs/concepts/workloads/pods/pod-lifecycle/
