import { useState } from "react";
import { useNavigate, Link } from "react-router";
import { LogInIcon } from "lucide-react";
import { apiFetch } from "../lib/api.js";
import { useAuth } from "../hooks/useAuth.js";

function LoginPage() {
  const navigate = useNavigate();
  const { setSession } = useAuth();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState(null);
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e) {
    e.preventDefault();
    setError(null);
    setLoading(true);
    try {
      const { token, user } = await apiFetch("/api/auth/login", {
        method: "POST",
        body: { email, password },
      });
      setSession(token, user);
      navigate("/");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Login failed");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="mx-auto max-w-sm text-left">
      <h1 className="mb-6 flex items-center gap-2 text-2xl font-bold text-base-content">
        <LogInIcon className="size-6 text-primary" aria-hidden />
        Sign in
      </h1>

      <form className="flex flex-col gap-3" onSubmit={handleSubmit}>
        <label className="form-control w-full">
          <span className="label-text">Email</span>
          <input
            type="email"
            className="input input-bordered w-full"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
          />
        </label>

        <label className="form-control w-full">
          <span className="label-text">Password</span>
          <input
            type="password"
            className="input input-bordered w-full"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
          />
        </label>

        {error ? (
          <div role="alert" className="alert alert-error text-sm">
            {error}
          </div>
        ) : null}

        <button type="submit" className="btn btn-primary mt-2" disabled={loading}>
          {loading ? <span className="loading loading-spinner loading-sm" /> : "Sign in"}
        </button>
      </form>

      <p className="mt-4 text-sm text-base-content/70">
        No account?{" "}
        <Link to="/register" className="link link-primary">
          Register
        </Link>
      </p>
    </div>
  );
}

export default LoginPage;
