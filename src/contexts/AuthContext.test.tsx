import { render, screen } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";

import { authService } from "@/services/api";

import { AuthProvider, useAuth } from "./AuthContext";

vi.mock("@/services/api", () => ({
  authService: { getCurrentUser: vi.fn() },
}));

const UserEmail = () => <p>{useAuth().user?.email ?? "no user"}</p>;

describe("AuthProvider", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("restores the user from the /users/me response on app start", async () => {
    vi.mocked(authService.getCurrentUser).mockResolvedValue({
      user: { id: "1", email: "test@example.com" },
    });

    render(
      <AuthProvider>
        <UserEmail />
      </AuthProvider>,
    );

    expect(await screen.findByText("test@example.com")).toBeTruthy();
  });
});
