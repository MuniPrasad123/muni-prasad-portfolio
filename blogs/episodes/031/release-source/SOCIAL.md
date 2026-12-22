# LinkedIn post

SQL Ranking: Top Products per Category

A merchandiser wants the three leading products in each category.

What goes wrong? Global LIMIT returns top products across all categories and may omit smaller categories.

The solution: Use ROW_NUMBER partitioned by category with stable tie-breaking; choose RANK for tied places.

Customer impact: Each category has a predictable top list.

Try the interactive lab in Architecture in Motion — Episode 031. Add verified article URL after publication.

#ArchitectureInMotion #SystemDesign #SoftwareEngineering #BackendEngineering
