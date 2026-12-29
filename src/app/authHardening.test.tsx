import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter, Route, Routes } from "react-router-dom";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { AppProviders, useAuth } from "./providers";
import { ProtectedRoute } from "./router";

function RoleProbe() {
  const { role, signUp } = useAuth();
  return (
    <>
      <output aria-label="role">{role}</output>
      <button type="button" onClick={() => void signUp("new@example.com", "password123", "New Learner")}>
        Sign up
      </button>
    </>
  );
}

describe("auth hardening", () => {
  beforeEach(() => {
    vi.stubEnv("VITE_CLERK_PUBLISHABLE_KEY", "");
    localStorage.clear();
  });

  it("public signup creates learner only", async () => {
    render(
      <MemoryRouter>
        <AppProviders>
          <RoleProbe />
        </AppProviders>
      </MemoryRouter>,
    );

    await userEvent.click(screen.getByRole("button", { name: "Sign up" }));

    await waitFor(() => expect(screen.getByLabelText("role")).toHaveTextContent("learner"));
    expect(JSON.parse(localStorage.getItem("opened.mockProfile") ?? "{}")).toMatchObject({ role: "learner" });
  });

  it("redirects unauthenticated visitors on the FME course route to /login", async () => {
    render(
      <MemoryRouter initialEntries={["/learn/courses/fme"]}>
        <AppProviders>
          <Routes>
            <Route element={<ProtectedRoute />}>
              <Route path="/learn/courses/fme" element={<div>FME Course</div>} />
            </Route>
            <Route path="/login" element={<div>Login Page</div>} />
          </Routes>
        </AppProviders>
      </MemoryRouter>,
    );

    await waitFor(() => expect(screen.getByText("Login Page")).toBeInTheDocument());
    expect(screen.queryByText("FME Course")).not.toBeInTheDocument();
  });

  it("persists multiple local users in localStorage and resolves them on sign in", async () => {
    function AuthTestComponent() {
      const { signUp, signIn, profile, signOut } = useAuth();
      return (
        <div>
          <output aria-label="name">{profile?.full_name ?? "No Name"}</output>
          <output aria-label="role">{profile?.role ?? "No Role"}</output>
          <button type="button" onClick={() => void signUp("jane@example.com", "password", "Jane Doe")}>
            Sign up Jane
          </button>
          <button type="button" onClick={() => void signIn("jane@example.com", "password")}>
            Sign in Jane
          </button>
          <button type="button" onClick={() => void signIn("john@example.com", "password")}>
            Sign in John
          </button>
          <button type="button" onClick={() => void signOut()}>
            Sign out
          </button>
        </div>
      );
    }

    render(
      <MemoryRouter>
        <AppProviders>
          <AuthTestComponent />
        </AppProviders>
      </MemoryRouter>,
    );

    expect(screen.getByLabelText("name")).toHaveTextContent("No Name");

    await userEvent.click(screen.getByRole("button", { name: "Sign up Jane" }));
    await waitFor(() => expect(screen.getByLabelText("name")).toHaveTextContent("Jane Doe"));
    expect(screen.getByLabelText("role")).toHaveTextContent("learner");

    const usersList = JSON.parse(localStorage.getItem("opened.mockUsers") ?? "[]");
    expect(usersList).toContainEqual(
      expect.objectContaining({
        email: "jane@example.com",
        full_name: "Jane Doe",
        role: "learner",
      }),
    );

    await userEvent.click(screen.getByRole("button", { name: "Sign out" }));
    await waitFor(() => expect(screen.getByLabelText("name")).toHaveTextContent("No Name"));

    await userEvent.click(screen.getByRole("button", { name: "Sign in John" }));
    await waitFor(() => expect(screen.getByLabelText("name")).toHaveTextContent("john"));
    expect(screen.getByLabelText("role")).toHaveTextContent("learner");

    await userEvent.click(screen.getByRole("button", { name: "Sign out" }));
    await waitFor(() => expect(screen.getByLabelText("name")).toHaveTextContent("No Name"));

    await userEvent.click(screen.getByRole("button", { name: "Sign in Jane" }));
    await waitFor(() => expect(screen.getByLabelText("name")).toHaveTextContent("Jane Doe"));
  });
});
