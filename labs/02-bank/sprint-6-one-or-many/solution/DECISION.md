# Decision: one program, and a small gateway for the network

One good answer, not the only one.

**Date and people:** at the end of sprint 6. Nikos (technology), Sofia (payment operations), Markos (accounting), the team.

**What hurts today?** "Today we can't keep the certificates of the payment network on a machine of their own." Nobody could finish the sentence in another way. We deliver once a week and nobody waits. The program needs four percent of the server.

**What have we tried, or what would be cheaper?** For more load: a second copy of the whole program. The program keeps nothing important in memory since sprint 5, so this would take an afternoon. For the certificates there is nothing cheaper: it is a requirement of the network.

| Context | Stay or go? | Why? |
| --- | --- | --- |
| Accounts | stay | Almost every payment needs it. Alone, it would be a second place that has to be up. |
| Payments | stay | The same team, the same rhythm, and it still changes often. |
| Ledger | stay, ready to go | It has its own data, reads on its own and may lag behind. |
| Network | go | The certificates need their own machine. It has no data and no rules, only a translation. |

**What do we give up with this decision?** Accounts, Payments and Ledger can only be delivered together. If one of them uses up the memory, all three stop.

**What must never be separated, and which rule forbids it?** An account and its holds. "Spend only what is available" needs both at the same moment.

**We look at it again if**

- a second team takes over one of the contexts, or
- deliveries have to wait for each other more than twice in a month, or
- the evaluations of the ledger slow down payments, or
- the oldest open payment is regularly older than a minute because of the gateway.
