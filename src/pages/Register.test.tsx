import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { beforeEach, describe, expect, it, vi } from "vitest";

import Register from "./Register";

const registerUser = vi.fn();

vi.mock("@/contexts/AuthContext", () => ({
  useAuth: () => ({ user: null, isLoading: false, register: registerUser }),
}));

const submitWithName = (name: string) => {
  const { container } = render(
    <MemoryRouter>
      <Register />
    </MemoryRouter>,
  );
  const fill = (id: string, value: string) =>
    fireEvent.change(container.querySelector(`#${id}`)!, { target: { value } });

  fill("name", name);
  fill("email", "jane@example.com");
  fill("password", "test-password");
  fill("confirmPassword", "test-password");
  fireEvent.submit(container.querySelector("form")!);
};

describe("Register name", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("sends the name without spaces at the start and end", async () => {
    submitWithName("  Jane Doe ");

    await waitFor(() =>
      expect(registerUser).toHaveBeenCalledWith(
        "jane@example.com",
        "test-password",
        "Jane Doe",
      ),
    );
  });

  it.each([
    ["only spaces", "   ", "Name must be at least 2 characters"],
    ["too long", "a".repeat(101), "Name must be at most 100 characters"],
  ])("shows an error when the name is %s", async (_, name, message) => {
    submitWithName(name);

    expect(await screen.findByText(message)).toBeTruthy();
    expect(registerUser).not.toHaveBeenCalled();
  });
});
