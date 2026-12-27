# Expensio design system

Read this guide before every pen.dev task and all UI work, including code-only changes and reviews. Apply the checks relevant to the task. A review alone does not authorize edits.

## Start with the library

1. Use Pencil MCP to inspect `Expensio.lib.pen`. Read the master, its Context, relevant variants, slot recommendations and resolved variables. Inspect an existing instance in the target layout. Access `.pen` files only through Pencil MCP.
2. Treat the library as the reference for appearance and supported design configurations. Check the matching React component under `src/components/ui/` or the layout source for behavior and accessibility. Context file names are relative to the UI directory unless another location is given.
3. Compare code and canvas before editing. Map code `gold-*` to library `primary-*` by role. Report discrepancies and keep the library appearance. If inspection is unavailable, state what is missing and defer decisions that depend on it.
4. Preserve unrelated work and existing IDs. Check linked screens, nested instances and recommended slot IDs before retiring or renaming parts. Edit only the files in scope.

## Compose before creating

- Search by purpose as well as name. Reuse an instance, then try a supported variant or slot. Extend the shared component only for a reusable need within the approved scope.
- A labeled menu trigger uses `Button`. An icon-only trigger uses `Icon Button` with an accessible name. Compose the commands with `Dropdown Menu` and `Menu Item`. Use `Select` for a stored field choice.
- Search uses `Input` with a leading search icon. Set Content to Empty and Action to Off for an empty query. Set Content to Filled and Action to On with an x glyph to clear a query. Keep a meaningful accessible label.
- On instances, change only text, icon names, slot content, supported variants, documented optional visibility, placement and layout dimensions the component allows. Preserve fixed control heights and square targets. Never detach, duplicate or nest a local imitation to evade these rules.

## Tokens, sizing and typography

- Read current values from the library. Prefer an existing component token for its specific role, then the applicable shared semantic token. Use the established primitive binding only where the system uses it for that role. A matching number alone does not establish a token's meaning.
- Check colors, typography, spacing, radii, dimensions, borders and effects. Use the project's corresponding theme utilities in code. Never paste raw colors, replace a binding with its resolved value or create an alias solely to bypass a constraint.
- For a standard control, match the `Button` or `Input` size family. Medium is the default. Match the size of related icons, actions and adjacent controls. Inspect the actual field inside the label and message wrapper. Where a shared sizing token is absent, reuse the sized component. Do not invent token names or infer new dimensions.
- Use `Badge` for compact status and category labels, `Count Badge` for counts and `Toggle Chip` for interactive filters. Badge sizes belong to the badge family. Keep label height stable with and without icons. Keep interactive targets intact.
- Choose the library typography role for the content hierarchy. Preserve its font family, size, weight and line height. Use sentence case for actions, concise field labels and unambiguous amounts and units.

## Components and states

- Use one variants set per family. Declare the default value first on each applicable axis. Reuse axis names such as Size, State, Style and Tone. Keep interaction, validation and content independent where supported. Include only reachable combinations.
- Give corresponding parts identical names across variants. Use reusable children for repeated items. Declare recommended component IDs on slots and collapse empty slots. Keep nested content when switching variants.
- Keep keyboard focus visible, including during validation. Preserve entered values on error. Use one actionable correction in place of a hint. Pair color with text or another cue. Test disabled, read-only and loading behavior where supported. Preserve accessible names when a spinner replaces a label.
- Check light and dark appearances, contrast, keyboard access, readable labels, target bounds and narrow layouts. Verify runtime behavior in code when in scope. A canvas preview alone cannot establish keyboard or screen-reader behavior.
- Write short Context guidance on each reusable component. Explain the intended use, the nearest alternative when relevant, slot names and accepted children, optional layers, state dependencies and the matching source file when verified. Give individual variants concise guidance about their specific behavior. Identify fixed examples and legacy compositions clearly. Keep global policies here.

## Override approval

**No unapproved overrides.** This applies to design and code, even when the initial request explicitly asks for a conflicting value. Existing deviations and previous approvals provide no permission for new ones.

1. Stop before the conflicting edit. Continue independent work that follows the system.
2. Warn the user. Identify the component, property, current binding or rule, proposed change, affected instances and consequences.
3. Offer the closest compliant alternative. Ask whether the user explicitly approves the exact deviation and scope. The original request, a general plan approval, silence or an unrelated confirmation does not count.
4. Wait for a separate, informed confirmation. If the answer is unclear, leave the conflicting property unchanged. A change to the scope requires fresh confirmation.
5. Apply only the confirmed change. Report its scope and verify unaffected components. Never alter a shared token for one instance or treat a one-off approval as a new convention.

For example, if a requested trigger height falls between two sizes, name the available sizes and recommend the nearest one. Ask whether the user approves the precise out-of-scale height for that trigger alone before changing it.

## Design audit

- [ ] Inspect existing components, applicable tokens, Context and implementation before choosing a solution.
- [ ] Verify reuse, valid variants, token bindings and absence of unauthorized overrides or duplicate components.
- [ ] Test relevant variant switches. Check text, icons, slots, dimensions, empty states and optional parts.
- [ ] Inspect screenshots at intended widths for clipping, spacing, alignment, focus and target size. Check supported themes and relevant accessibility behavior.
- [ ] Verify changed Context against the actual layers and source. Check reusable IDs and affected references. For metadata-only edits, compare all other node properties before and after.
- [ ] Report confirmed deviations, code and design differences, and any unverified checks. Never claim a check passed if it was skipped.
