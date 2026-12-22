# LinkedIn post

SARGability: Diagnose a Slow Order History Query

Asha waits for recent orders to load from a large table.

What goes wrong? Applying a function to the indexed timestamp may prevent an ordinary index range search.

The solution: Use half-open timestamp bounds, a matching composite index and inspect actual execution plans.

Customer impact: The database can narrow candidate rows without scanning unrelated history.

Try the interactive lab in Architecture in Motion — Episode 038. Add verified article URL after publication.

#ArchitectureInMotion #SystemDesign #SoftwareEngineering #BackendEngineering
