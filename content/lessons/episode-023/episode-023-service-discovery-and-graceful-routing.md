---
title: "Service Discovery and Graceful Routing"
description: "Asha sees errors while a checkout instance is being replaced."
slug: "episode-023-service-discovery-and-graceful-routing"
date: "2026-12-18"
tags: ["Commerce", "Backend engineering"]
folder: "Systems engineering"
cover: "/blog/episodes/023/cover.svg"
coverAlt: "Architecture in Motion, episode 023"
draft: true
sample: false
level: "Architecture in Motion · Episode 023"
lab: "/blog/episodes/023/lab.html"
overview: {"problem": "Asha sees errors while a checkout instance is being replaced.", "solution": "Use readiness checks, remove draining endpoints, and allow in-flight requests to finish within a shutdown deadline.", "note": "Local review draft · illustrative simulator"}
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
Failed requests are a simplified routing model; readiness propagation is not instantaneous. Coordinate load balancer draining and termination grace periods.

Test the failure path, fix path, boundary case and repeated execution. Record actual metrics separately, confirm data correctness, and monitor regressions before rollout.

## Takeaway
New requests reach healthy instances; existing work gets a chance to finish.

[View the supplied infographic](/blog/episodes/023/highlights.gif).

## References and further reading
- https://kubernetes.io/docs/concepts/workloads/pods/pod-lifecycle/
