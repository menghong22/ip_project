## M1 — Frontend Prototype

### Explain your design: What state lives in the store and what stays inside a component? Why?
- **In the Pinia store (`labStore`):** Shared domain data and async request status (`equipment`, `loans`, `loading`, `error`) plus role-aware actions (`submitLoanRequest`, `approveLoan`, `rejectLoan`, `markLoanReturned`, `addEquipment`). Multiple routes must stay synchronized when inventory or loan statuses change.
- **Inside components:** Ephemeral UI state—category filter selection, search query, form input drafts (`borrowDate`, `returnDate`, new equipment fields), inline validation errors, and rejection-reason inputs—stays local. Unsubmitted drafts do not need to be shared across routes.