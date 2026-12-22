# LinkedIn post

Kafka Idempotent Consumers: Prevent Duplicate Refunds

Asha receives two refund notifications for one return.

What goes wrong? A consumer commits its effect but crashes before acknowledging the Kafka offset.

The solution: Use a unique event ID in an inbox and update the local ledger transactionally; acknowledge after commit.

Customer impact: Redelivery is safe and the ledger records one refund intent.

Try the interactive lab in Architecture in Motion — Episode 025. Add verified article URL after publication.

#ArchitectureInMotion #SystemDesign #SoftwareEngineering #BackendEngineering
