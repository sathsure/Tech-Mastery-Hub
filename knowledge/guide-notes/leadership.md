## Technical decisions and trade-offs

Describe the problem, options, constraints and failure risks. Choose a reversible approach when the evidence is limited.

> **Example** For a slow API, test a targeted query change before committing the team to a new storage system.

## Planning and delivery risk

Break work into independently testable outcomes. Identify dependencies and renegotiate scope before an important date becomes unrealistic.

> **Example** A payment integration is delayed. Deliver the read-only order view first and communicate which actions remain unavailable.

## Delegation and mentoring

Agree on the outcome and boundaries. Give the engineer ownership and schedule checkpoints around decisions that are hard to reverse.

> **Example** A teammate owns a new API. Review its contract before implementation, then let them lead the rollout and review results.

## Managing a production incident

Assign someone to coordinate, someone to investigate and someone to update affected teams. Restore service and validate recovery before the deeper review.

> **Example** If the new release increases failures, the lead coordinates a rollback while another engineer tracks the error rate.

## Communicating with stakeholders

Explain the user impact, current mitigation and next decision. Separate known facts from hypotheses.

> **Example** Customers can place orders, but emails are delayed. Tell support where receipts can be found and when the next update is due.
