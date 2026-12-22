import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useState, type SubmitEvent } from "react";

export const Route = createFileRoute("/login")({ component: Login });

function Login() {
  const navigate = useNavigate();
  const [error, setError] = useState("");

  const submit = async (e: SubmitEvent<HTMLFormElement>) => {
    e.preventDefault();
    const form = new FormData(e.currentTarget);
    const res = await fetch("/api/user/login", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ username: form.get("username"), password: form.get("password") }),
    });
    if (res.ok) navigate({ to: "/" });
    else setError("Wrong username or password");
  };

  return (
    <main style={{ maxWidth: 320, margin: "80px auto" }}>
      <h1>Sign in</h1>
      <form onSubmit={submit} style={{ display: "grid", gap: 8 }}>
        <input name="username" placeholder="Username" autoComplete="username" required />
        <input
          name="password"
          type="password"
          placeholder="Password"
          autoComplete="current-password"
          required
        />
        <button type="submit">Sign in</button>
        {error && (
          <p role="alert" style={{ color: "red" }}>
            {error}
          </p>
        )}
      </form>
    </main>
  );
}
