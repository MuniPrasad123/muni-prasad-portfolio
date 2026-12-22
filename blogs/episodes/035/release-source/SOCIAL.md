# LinkedIn post

SQL Joins and NULL Traps: Prevent Incorrect Reports

A dispatcher loses shipments with no assigned carrier.

What goes wrong? A right-table filter in WHERE eliminates NULL-extended rows from a LEFT JOIN.

The solution: Move the optional right-side filter into ON; validate unmatched rows and deduplicate deliberate keys.

Customer impact: Unassigned shipments remain visible for action.

Try the interactive lab in Architecture in Motion — Episode 035. Add verified article URL after publication.

#ArchitectureInMotion #SystemDesign #SoftwareEngineering #BackendEngineering
