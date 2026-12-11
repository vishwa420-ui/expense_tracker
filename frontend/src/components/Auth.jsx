import React, { useState } from "react";
import { ArrowRight, LoaderCircle } from "lucide-react";
import api from "../api";
import { apiError } from "../lib/format";

export default function Auth({ onLogin }) {
  const [mode, setMode] = useState("login");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  const isRegister = mode === "register";

  const submit = async (event) => {
    event.preventDefault();
    setBusy(true);
    setError("");
    try {
      if (isRegister) {
        await api.post("/auth/register", { name, email, password });
      }
      const { data } = await api.post("/auth/login", { email, password });
      if (!data?.access_token) {
        throw new Error("The API did not return an access token.");
      }
      onLogin(data.access_token);
    } catch (err) {
      setError(apiError(err));
    } finally {
      setBusy(false);
    }
  };

  const switchMode = (next) => {
    setMode(next);
    setError("");
  };

  return (
    <div className="auth">
      <section className="auth-art" aria-label="Moneta">
        <div className="auth-brand">
          <span className="brand-mark" aria-hidden="true">M</span>
          <span>Moneta</span>
        </div>

        <div className="auth-copy">
          <h1>A clearer record of your money.</h1>
          <p>
            Track what comes in, what goes out, and what you keep.
            One running statement, without the spreadsheet.
          </p>

          <div className="auth-ledger" aria-hidden="true">
            <div className="ledger-line">
              <span>Money in</span>
              <i />
            </div>
            <div className="ledger-line">
              <span>Money out</span>
              <i />
            </div>
            <div className="ledger-line ledger-total">
              <span>What you keep</span>
              <i />
            </div>
          </div>
        </div>

        <p className="auth-footer">Monthly statements, budgets, and categories in one place.</p>
      </section>

      <section className="auth-panel">
        <div className="auth-form">
          <span className="mobile-brand">Moneta</span>
          <h2>{isRegister ? "Create your account" : "Sign in"}</h2>
          <p className="muted">
            {isRegister
              ? "Start your personal ledger in under a minute."
              : "Pick up where your statement left off."}
          </p>

          <form onSubmit={submit} className="form">
            {isRegister ? (
              <label className="field">
                <span>Full name</span>
                <input
                  className="input"
                  value={name}
                  onChange={(event) => setName(event.target.value)}
                  placeholder="Your name"
                  autoComplete="name"
                  minLength={2}
                  maxLength={100}
                  required
                />
              </label>
            ) : null}

            <label className="field">
              <span>Email address</span>
              <input
                className="input"
                type="email"
                value={email}
                onChange={(event) => setEmail(event.target.value)}
                placeholder="you@example.com"
                autoComplete="email"
                autoFocus
                required
              />
            </label>

            <label className="field">
              <span>Password</span>
              <input
                className="input"
                type="password"
                value={password}
                onChange={(event) => setPassword(event.target.value)}
                placeholder={isRegister ? "At least 8 characters" : "Your password"}
                autoComplete={isRegister ? "new-password" : "current-password"}
                minLength={8}
                maxLength={128}
                required
              />
              {isRegister ? <small className="field-hint">Use 8 characters or more.</small> : null}
            </label>

            {error ? <div className="form-error" role="alert">{error}</div> : null}

            <button className="button primary auth-submit" type="submit" disabled={busy}>
              {busy ? <LoaderCircle className="spin" size={17} /> : null}
              {isRegister ? "Create account" : "Sign in"}
              {!busy ? <ArrowRight size={16} /> : null}
            </button>
          </form>

          <p className="auth-switch">
            {isRegister ? "Already have an account?" : "New to Moneta?"}{" "}
            <button type="button" onClick={() => switchMode(isRegister ? "login" : "register")}>
              {isRegister ? "Sign in" : "Create an account"}
            </button>
          </p>

          <p className="secure-note">
            <span aria-hidden="true" />
            Your records are stored in your own database.
          </p>
        </div>
      </section>
    </div>
  );
}
