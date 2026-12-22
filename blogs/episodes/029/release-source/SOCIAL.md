# LinkedIn post

Event-Driven Orders: Reliable State Changes

Asha pays but her order history never updates.

What goes wrong? Order data and event publication are separate writes; a crash between them loses the event.

The solution: Write order and outbox in one transaction; publish asynchronously and deduplicate consumers.

Customer impact: Committed orders are recoverable and downstream projections converge.

Try the interactive lab in Architecture in Motion — Episode 029. Add verified article URL after publication.

#ArchitectureInMotion #SystemDesign #SoftwareEngineering #BackendEngineering
