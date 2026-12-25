## Communication

When answering questions, always answer simple, short, concise, and in ASD-STE100 format.

When writing .md files, always use the ASD-STE100 format.

## Workflow

When a prompt asks to add a feature, fix a bug, or add tests:

1. Review the relevant files and ensure full understanding
2. For non-trivial tasks, write a plan in `plan.md` before changing code
3. Break the plan into small, verifiable steps
4. Ask clarifying questions to remove ambiguities
5. Share the plan and wait for user approval before implementation
6. Use git convention naming for branches (e.g., `feat/add-export`, `fix/login-error`)
7. Never commit `plan.md` to the repository
8. Once done with a task implementation, run the typecheck command to ensure no type errors: `npm run typecheck:all`
9. Make sure to clean up the unused imports, variables, and code
10. Always verify the code with the lint command when the task is done: `npm run lint`. Fix all errors and warnings in the files you changed

**Tech Stack:** React 19, TypeScript, Vite, TanStack Query, Tailwind CSS, shadcn/ui

---

## Quick Reference

- **Add API endpoint**: `src/services/api.ts` ([architecture](docs/agents/architecture.md))
- **Add query hook**: `src/hooks/queries/useXxx.ts` ([state-management](docs/agents/state-management.md))
- **Add mutation hook**: `src/hooks/mutations/useXxx.ts` ([state-management](docs/agents/state-management.md))
- **Add query keys**: `src/lib/query-keys.ts` ([architecture](docs/agents/architecture.md))
- **Add type**: `src/types/index.ts` ([coding-conventions](docs/agents/coding-conventions.md))
- **Add page**: `src/pages/Xxx.tsx` + `src/App.tsx` ([adding-features](docs/agents/adding-features.md))
- **Add form**: Use React Hook Form + Zod ([form-handling](docs/agents/form-handling.md))
- **Write tests**: `{file}.test.ts(x)`. Use the `behavior-tests` skill first ([testing](docs/agents/testing.md))

---

## Essential Rules

### Server State (API Data)

**Always use TanStack Query.** Never use `useState` + `useEffect` for API data.

```typescript
// ✅ Correct
const { data, isLoading } = useTransactions();

// ❌ Wrong
const [data, setData] = useState([]);
useEffect(() => {
  fetch().then(setData);
}, []);
```

### Forms

**Always use React Hook Form + Zod.** No exceptions.

```typescript
const form = useForm<FormData>({
  resolver: zodResolver(schema),
});
```

### Styling

**Always include dark mode.** Use Tailwind utility classes.

```typescript
// ✅ Correct
<div className="bg-white dark:bg-gray-800 text-gray-900 dark:text-white">

// ❌ Wrong
<div className="bg-white text-black">
```

**Never use raw hex color codes in class names.** Always use the design system color tokens defined in the `@theme` block of `src/index.css`.

**Always use the reusable `Card` component** from `@/components/ui/card` when implementing a card container. Never recreate card styles with raw `div` elements.

```typescript
// ✅ Correct
import { Card } from "@/components/ui/card";
<Card className="p-5 flex flex-col gap-4">...</Card>

// ❌ Wrong
<div className="rounded-lg border border-neutral-200 bg-surface p-5">...</div>
```

```typescript
// ✅ Correct
<div className="bg-surface text-neutral-900 border-neutral-200">
<div className="bg-gold-50 text-gold-500">

// ❌ Wrong
<div className="bg-[#FFFDF8] text-[#1A1A18] border-[#E8E2D8]">
```

### API Calls

**Always use service layer.** Never call axios directly in components.

```typescript
// ✅ Correct - in src/services/api.ts
export const transactionsService = {
  getAll: () => apiClient.get("/transactions"),
};

// ❌ Wrong - in component
axios.get("/api/transactions");
```

### Comments

**Never write comments in the code.** This includes inline comments, block comments, JSDoc and TODO comments, in source files and in tests.

- Use clear names and small functions to explain the code.
- Put the reason for a change in the commit message or the pull request.
- Put knowledge that stays important in `docs/agents/`.
- Tool directives are not comments. Use them only when they are necessary, for example `/// <reference types="node" />` or `// @ts-expect-error`.
- Do not remove existing comments from code that you do not change.

### Tests

**Always use the `behavior-tests` skill before you add, change or review a test.** If your tool cannot start skills, read `.claude/skills/behavior-tests/SKILL.md` and follow it.

Test the behavior, not the implementation. If the internal code changes and the behavior stays the same, the test must still pass.

```typescript
// ✅ Correct: examines what the user sees
expect(await screen.findByText("Login page")).toBeInTheDocument();

// ❌ Wrong: examines an internal call
expect(navigate).toHaveBeenCalledWith("/login");
```

- Use our real code and the real libraries. Replace only external boundaries, such as the backend and the time.
- Break the behavior in the source code to prove that each new test can fail. Then restore the code.

### Component Folders

| Folder                               | Content                                         |
| ------------------------------------ | ----------------------------------------------- |
| `src/components/ui/`                 | Building blocks, no domain knowledge            |
| `src/components/shared/`             | Components for 2+ features, can know the domain |
| `src/components/features/{feature}/` | Components for one feature                      |
| `src/components/layouts/`            | Page shells                                     |
| `src/components/routing/`            | Routes and route guards                         |
| `src/components/errors/`             | Error boundaries and fallbacks                  |

The import direction is `features` → `shared` → `ui`. A feature must not import from a different feature. ESLint applies this rule. See [architecture](docs/agents/architecture.md).

### Component Size & Structure

**Max 100 lines per component `.tsx` file.** Applies to new components and existing ones when modified. If a component exceeds 100 lines, decompose it.

**Decomposition pattern:** Split into a **smart component** (business logic, hooks, state) and **UI component(s)** (presentation only).

**Folder structure:** Each component lives in a folder named after itself, with an `index.ts` barrel file using **named exports**.

**React imports:** Always import `FC` type explicitly when using it. Never use `React.FC` without importing React.

```typescript
// ✅ Correct
import { type FC } from "react";
export const MyComponent: FC<MyComponentProps> = ({ ... }) => { ... };

// ❌ Wrong
export const MyComponent: React.FC<MyComponentProps> = ({ ... }) => { ... };
```

```
TransactionForm/
├── index.ts                        # barrel file: export { TransactionForm } from './TransactionForm'
├── TransactionForm.tsx             # smart component (logic + composition)
├── TransactionForm.types.ts        # types/interfaces
├── TransactionForm.utils.ts        # helper functions
├── TransactionForm.styles.tsx      # styled sub-components or style helpers
├── TransactionForm.test.tsx        # tests
└── AmountField/                    # sub-component in its own nested folder
    ├── index.ts
    ├── AmountField.tsx
    └── AmountField.types.ts
```

**Rules:**

- The 100-line limit applies to `.tsx` component files only (types, utils, styles can be longer)
- Sub-components follow the same folder structure recursively
- Use named exports everywhere (no default exports)
- Companion files (`*.types.ts`, `*.utils.ts`, `*.styles.tsx`, `*.test.tsx`) are optional — create only when needed
- **Props types live in the component file**, not in a shared `*.types.ts`. Use `type` (not `interface`) for props. Shared types (schemas, data types used across files) stay in `*.types.ts`.

```text
// ✅ Correct
TransactionForm/
  TransactionForm.tsx    // 85 lines — smart component
  TransactionFormUI.tsx  // 90 lines — presentational
  index.ts               // named exports

// ❌ Wrong
TransactionForm.tsx      // 250 lines — everything in one file
```

### Prop Drilling

**When a component receives 10+ props, group related props into typed "prop bag" objects.** Define shared bag types in the relevant `*.utils.ts` file and have the owning hook return pre-built, memoized bags.

```typescript
// ✅ Correct — shared bag types in utils, hook returns bags
// src/lib/transactions.utils.ts
export type DateFilterProps = {
  datePreset: DatePreset;
  startDate: Date | undefined;
  endDate: Date | undefined;
  onDatePresetChange: (preset: DatePreset) => void;
  onCustomDateSelect: (date: Date) => void;
  onCustomRangeSelect: (from: Date, to: Date) => void;
};

// Hook returns memoized bag
const dateFilterProps: DateFilterProps = useMemo(() => ({ ... }), [deps]);

// Page passes bag as single prop
<TransactionsList dateFilter={dateFilterProps} />

// Intermediate components forward the bag without destructuring
<TransactionTabFilterControls dateFilter={props.dateFilter} />

// ❌ Wrong — 30 flat props drilled through 3+ levels
<TransactionsList datePreset={state.datePreset} startDate={state.startDate}
  endDate={state.endDate} onDatePresetChange={(v) => dispatch({...})}
  onCustomDateSelect={(d) => dispatch({...})} ... />
```

**Rules:**

- Bag types live in the shared utils file (e.g., `transactions.utils.ts`), not in component files
- Hooks encapsulate `dispatch` — never expose `dispatch` to page components
- Use `useMemo` for bag objects to maintain referential stability
- Leaf components destructure from the bag; intermediate components forward the bag object

---

## Component Lookup Table

Before reading a component's source, check this table. Each entry points to a short context file (`docs/agents/components/*.md`) that summarizes purpose, folder layout, state/data flow, schema, and common edit recipes — enough to work on the component **without** loading its full implementation into context.

**How to use this table:**

1. When a task mentions one of the components below (by name, folder, or file), **read the linked context file first** instead of opening the component's `.tsx` files.
2. If the context file answers your question, proceed with the change. Only open the actual source files for details the context file doesn't cover (e.g. exact JSX, styling tweaks).
3. If you edit a component's behavior, schema, folder layout, or submit/data flow, **update the matching context file in the same change** so it stays accurate. If a listed file becomes stale or wrong, fix it before continuing.
4. When adding a new non-trivial component, create a new entry here and a matching `docs/agents/components/<name>.md` following the same shape (Purpose, Entry point, Folder layout, State & data flow, Schema if any, Submit/flow, UI notes, Common edit recipes).
5. Never cite or rely on this table for information it doesn't contain — fall back to reading source.

| Component              | Path                                                                | Context file                                                                  |
| ---------------------- | ------------------------------------------------------------------- | ----------------------------------------------------------------------------- |
| `QuickExpenseModal`    | `src/components/features/transactions/QuickExpenseModal/`           | [quick-expense-modal.md](docs/agents/components/quick-expense-modal.md)       |
| `DateRangeDropdown`    | `src/components/features/transactions/DateRangeDropdown/`           | [date-range-dropdown.md](docs/agents/components/date-range-dropdown.md)       |
| `MobileTransactionRow` | `src/components/features/transactions/mobile/MobileTransactionRow/` | [mobile-transaction-row.md](docs/agents/components/mobile-transaction-row.md) |

---

## Documentation Index

- **App overview & tech stack**: [overview.md](docs/agents/overview.md) - Understanding the project
- **Project structure**: [architecture.md](docs/agents/architecture.md) - Finding where code belongs
- **Error / Exception Tracking**: [error-exception-tracking.md](docs/agents/error-exception-tracking.md) - Handling errors and exceptions
- **Adding features workflow**: [adding-features.md](docs/agents/adding-features.md) - Implementing new features
- **Code style & naming**: [coding-conventions.md](docs/agents/coding-conventions.md) - Writing consistent code
- **What NOT to do**: [anti-patterns.md](docs/agents/anti-patterns.md) - Avoiding common mistakes
- **Domain entities**: [business-knowledge.md](docs/agents/business-knowledge.md) - Understanding business logic
- **State management**: [state-management.md](docs/agents/state-management.md) - Managing data and UI state
- **Form handling**: [form-handling.md](docs/agents/form-handling.md) - Building forms
- **Testing**: [testing.md](docs/agents/testing.md) - Writing tests
- **Performance**: [performance.md](docs/agents/performance.md) - Optimizing code
- **Deployment**: [deployment.md](docs/agents/deployment.md) - Building and deploying

---

## Page Starting Points

- **Dashboard**: `src/pages/Dashboard.tsx`
- **Transactions**: `src/pages/Transactions.tsx`
- **Categories**: `src/pages/Categories.tsx`
- **Recurring transactions**: `src/pages/RecurringTransactions.tsx`
- **Reports**: `src/pages/Reports.tsx`
- **Navigation menu**: `src/pages/More.tsx`

---

## Commands

```bash
npm run dev        # Start dev server
npm run build      # Production build
npm run typecheck  # Check TypeScript
npm run test       # Run tests
npm run format.fix # Format code
npm run lint       # ESLint and Prettier; both must pass
npm run lint.fix   # Auto-fix lint and Prettier issues
```

---

## Pre-Commit Checklist

- [ ] `npm run typecheck` - no errors
- [ ] `npm run lint` - no errors or warnings
- [ ] `npm run test` - all pass
- [ ] No new comments in the code
- [ ] New tests examine behavior (`behavior-tests` skill)
