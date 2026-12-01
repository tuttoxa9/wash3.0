import { useAuth } from "@/lib/context/AuthContext";
import { Droplets } from "lucide-react";
import { useEffect, useState, type FormEvent } from "react";
import { useNavigate } from "react-router-dom";

export default function LoginPage() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const { user, login } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    if (user) navigate("/", { replace: true });
  }, [user, navigate]);

  async function handleLogin(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setLoading(true);
    setError("");

    try {
      const { error } = await login({ email, password });
      if (error) throw error;
      navigate("/", { replace: true });
    } catch {
      setError("Неверный email или пароль");
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="workspace-entry">
      <section className="surface-panel workspace-entry-card" aria-labelledby="login-title">
        <div className="workspace-brand">
          <span className="workspace-brand-mark"><Droplets size={18} aria-hidden="true" /></span>
          Detail Lab
        </div>
        <h1 className="surface-heading" id="login-title">Вход в систему</h1>
        <form className="workspace-entry-form" onSubmit={handleLogin}>
          <label>
            Email
            <input type="email" autoComplete="username" value={email} onChange={(event) => setEmail(event.target.value)} required />
          </label>
          <label>
            Пароль
            <input type="password" autoComplete="current-password" value={password} onChange={(event) => setPassword(event.target.value)} required />
          </label>
          {error && <p className="text-sm text-destructive" role="alert">{error}</p>}
          <button type="submit" className="surface-button surface-button-primary" disabled={loading}>
            {loading ? "Входим…" : "Войти"}
          </button>
        </form>
      </section>
    </main>
  );
}
