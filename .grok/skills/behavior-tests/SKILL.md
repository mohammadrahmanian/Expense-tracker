---
name: behavior-tests
description: >-
  Write tests that examine behavior, not implementation. Use before you add,
  change or review any test (unit, hook, component, service or regression
  test), when a task includes tests, when a test fails after a refactor, or
  when the user runs /behavior-tests.
---

# Behavior tests

A test must examine what the code does for its user. A test must not examine how the code does it.

**The refactor rule:** if a person changes the internal code and the behavior stays the same, the test must still pass. If the behavior breaks, the test must fail.

## Procedure

1. **Name the user of the code.** The user is a person at the screen, a component that uses a hook, a caller of a function, the API server, or an external service such as Sentry.
2. **Write the behavior as one sentence** before you write code: "When <situation>, <the user> sees or gets <result>." Do not name a function, a hook, a library or a state variable in the sentence. If you cannot write the sentence, do not write the test.
3. **Select the entry point.** Use the same public entry point as the user: the rendered page, the hook, the exported function or the service.
4. **Replace only the external boundary.** See the table below.
5. **Do the action** as the user does it.
6. **Examine the result** that the user can see. Look at the text, the role, the URL, the returned value, the saved data, or the data that the server receives.
7. **Prove that the test can fail.** Break the behavior in the source code and run the test. The test must fail for the correct reason. Then restore the source code. Do this for each new test.
8. **Do the self-check** at the end of this file.

## What to replace

| Part                                                                  | In the test                                                           |
| --------------------------------------------------------------------- | --------------------------------------------------------------------- |
| Our components, hooks, contexts, services and utilities               | Use the real code                                                     |
| React Router, TanStack Query, React Hook Form, Zod, axios, Sentry SDK | Use the real library                                                  |
| The backend                                                           | Use a local HTTP server that gives the responses                      |
| Sentry server                                                         | Use a transport that collects the data                                |
| Time                                                                  | Use `vi.useFakeTimers()` and `vi.setSystemTime()`                     |
| Browser functions that jsdom does not have                            | Add a small stub. Use `src/test/setup.ts` if many tests need the stub |

Use `startHttpServer` from `src/test/http-server.ts` for the local HTTP server. `src/services/api-client.test.tsx` shows how to use it, and shows the Sentry transport. `src/main.test.tsx` shows a test of the full app.

Do not mock our own code. If a test is not possible without such a mock, stop and tell the user the reason.

Do not make a false version of our own page and then claim that the user sees the page. Render the real page, or claim only what the test proves, for example the new URL.

## What to examine

| Do not examine                                   | Examine                                                   |
| ------------------------------------------------ | --------------------------------------------------------- |
| An internal function was called                  | The result of that call                                   |
| State, refs or the arguments of an internal hook | The text, the role or the enabled state on the screen     |
| CSS classes, ids, `container.querySelector`      | `getByRole`, `getByLabelText`, `getByText`                |
| Fields of a library error or config object       | The message that the user sees, or the data that goes out |
| The number of renders or requests                | The final result, unless the number is the behavior       |
| A large snapshot                                 | The specific values that are important                    |

A callback prop is part of the public contract of a component. Thus, `expect(onDelete).toHaveBeenCalledWith("tx-1")` is correct in a test of that component. The same check on an internal function is not correct.

Use `userEvent`, not `fireEvent`, for the actions of a person. Use `getByTestId` only if no role, label or text is available.

## Example

```typescript
// ❌ Implementation: fails if we replace axios or rename the callback
apiClient.defaults.adapter = rejectWith401;
await apiClient.get("/transactions").catch(() => {});
expect(navigate).toHaveBeenCalledWith("/login");

// ✅ Behavior: the server rejects the session, and the app goes to /login
backend.state.status = 401;
openRouterAt("/dashboard");
await expect(transactionsService.getAll()).rejects.toThrow();
await waitFor(() => expect(window.location.pathname).toBe("/login"));
```

## Test names

Write the situation and the result. Do not write the name of a function.

- ❌ `calls removeItem and navigate on 401`
- ✅ `goes to /login and removes the saved user when the session is expired`

A test of a pure function can use the function name in `describe`. The `it` text must give the behavior.

## Security and negative tests

A test that something is absent can pass for the wrong reason. Always examine two things:

1. The action occurred. For example, the server received the password, and Sentry received the error.
2. The secret data is absent. For example, the data for Sentry does not contain the password.

## Existing tests

If you change an existing test that examines implementation, correct that test. Do not rewrite other tests unless the user asks. Tell the user about them.

If a test fails after a refactor and the behavior is the same, the test is wrong. If the behavior is different, the code is wrong. Find out which one is true before you change the test. Never make a test weaker only to make it pass.

## Self-check

- [ ] Each test name gives a situation and a result.
- [ ] The test stays correct if we replace an internal function or a library.
- [ ] Only external boundaries are replaced.
- [ ] No check looks at internal calls, state, CSS classes or library objects.
- [ ] I saw each new test fail when I broke the behavior.
- [ ] `npm run typecheck:all`, `npm run lint` and `npm run test` pass.

In the final message, tell the user which behaviors the tests examine and which faults you used to prove them.
