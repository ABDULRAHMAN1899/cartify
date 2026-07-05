import { useState } from "react";
import { useNavigate, Link } from "react-router";
import { UserPlusIcon } from "lucide-react";
import { apiFetch } from "../lib/api.js";
import { useAuth } from "../hooks/useAuth.js";

function RegisterPage() {
  const navigate = useNavigate();
  const { setSession } = useAuth();
  const [displayName, setDisplayName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState(null);
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e) {
    e.preventDefault();
    setError(null);
    setLoading(true);
    try {
      const { token, user } = await apiFetch("/api/auth/register", {
        method: "POST",
        body: { email, password, displayName: displayName || undefined },
      });
      setSession(token, user);
      navigate("/");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Registration failed");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="mx-auto max-w-sm text-left">
      <h1 className="mb-6 flex items-center gap-2 text-2xl font-bold text-base-content">
        <UserPlusIcon className="size-6 text-primary" aria-hidden />
        Create account
      </h1>

      <form className="flex flex-col gap-3" onSubmit={handleSubmit}>
        <label className="form-control w-full">
          <span className="label-text">Name</span>
          <input
            type="text"
            className="input input-bordered w-full"
            value={displayName}
            onChange={(e) => setDisplayName(e.target.value)}
          />
        </label>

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
            minLength={8}
            required
          />
        </label>

        {error ? (
          <div role="alert" className="alert alert-error text-sm">
            {error}
          </div>
        ) : null}

        <button type="submit" className="btn btn-primary mt-2" disabled={loading}>
          {loading ? <span className="loading loading-spinner loading-sm" /> : "Create account"}
        </button>
      </form>

      <p className="mt-4 text-sm text-base-content/70">
        Already have an account?{" "}
        <Link to="/login" className="link link-primary">
          Sign in
        </Link>
      </p>
    </div>
  );
}

export default RegisterPage;
