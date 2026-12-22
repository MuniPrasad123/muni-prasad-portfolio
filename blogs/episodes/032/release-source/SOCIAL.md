# LinkedIn post

SQL Windows: Running Totals and LAG/LEAD

Ravi cannot reconcile the daily movement in his account.

What goes wrong? Grouping by account collapses individual transactions; previous balance is lost.

The solution: Use SUM with an explicit ROWS frame and deterministic sequence; LAG compares previous rows.

Customer impact: Transaction-level audit retains both amounts and the running balance.

Try the interactive lab in Architecture in Motion — Episode 032. Add verified article URL after publication.

#ArchitectureInMotion #SystemDesign #SoftwareEngineering #BackendEngineering
