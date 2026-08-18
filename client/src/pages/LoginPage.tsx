import { useState, type FormEvent } from "react";
import { Link, useNavigate } from "react-router-dom";
import { UserRound } from "lucide-react";
import { Layout } from "../components/layout/Layout";
import { Button, Card, ErrorMessage } from "../components/common";
import { useAuthStore } from "../store/authStore";
import { ROUTES } from "../routes/paths";
import { isValidEmail, isValidPassword, MIN_PASSWORD_LENGTH } from "../utils/validation";

interface FieldErrors {
  email?: string;
  password?: string;
}

export function LoginPage() {
  const navigate = useNavigate();
  const loginCitizen = useAuthStore((state) => state.loginCitizen);
  const logout = useAuthStore((state) => state.logout);
  const apiError = useAuthStore((state) => state.error);
  const status = useAuthStore((state) => state.status);
  const isSubmitting = status === "checking";

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [fieldErrors, setFieldErrors] = useState<FieldErrors>({});
  const [portalError, setPortalError] = useState<string | null>(null);

  function validate(): boolean {
    const errors: FieldErrors = {};
    if (!email.trim()) {
      errors.email = "Email is required.";
    } else if (!isValidEmail(email)) {
      errors.email = "Enter a valid email address.";
    }
    if (!password) {
      errors.password = "Password is required.";
    } else if (!isValidPassword(password)) {
      errors.password = `Password must be at least ${MIN_PASSWORD_LENGTH} characters.`;
    }
    setFieldErrors(errors);
    return Object.keys(errors).length === 0;
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setPortalError(null);
    if (!validate()) return;

    const success = await loginCitizen({ email: email.trim(), password });
    if (!success) return;

    const role = useAuthStore.getState().user?.role;
    if (role !== "CITIZEN") {
      await logout();
      setPortalError("This account is registered as a Rescue Team account. Please use Rescue Team Login.");
      return;
    }

    navigate(ROUTES.citizen, { replace: true });
  }

  return (
    <Layout>
      <div className="mx-auto max-w-sm py-12">
        <div className="mb-1 flex items-center gap-2">
          <UserRound size={20} className="text-ops-700" />
          <h1 className="text-2xl font-bold text-ink-900">Citizen Login</h1>
        </div>
        <p className="mb-6 text-sm text-ink-600">
          Access your account to stay informed, send SOS, and get help.
        </p>

        <Card>
          <form className="flex flex-col gap-4" onSubmit={handleSubmit} noValidate>
            {(portalError ?? apiError) && <ErrorMessage message={portalError ?? apiError ?? ""} />}

            <div>
              <label htmlFor="email" className="mb-1 block text-sm font-medium text-ink-900">Email</label>
              <input id="email" type="email" autoComplete="email" value={email}
                onChange={(event) => setEmail(event.target.value)}
                aria-invalid={Boolean(fieldErrors.email)}
                className="w-full rounded-md border border-ink-200 px-3 py-2 text-sm text-ink-900 focus:border-ops-600" />
              {fieldErrors.email && <p className="mt-1 text-sm text-critical-700">{fieldErrors.email}</p>}
            </div>

            <div>
              <label htmlFor="password" className="mb-1 block text-sm font-medium text-ink-900">Password</label>
              <input id="password" type="password" autoComplete="current-password" value={password}
                onChange={(event) => setPassword(event.target.value)}
                aria-invalid={Boolean(fieldErrors.password)}
                className="w-full rounded-md border border-ink-200 px-3 py-2 text-sm text-ink-900 focus:border-ops-600" />
              {fieldErrors.password && <p className="mt-1 text-sm text-critical-700">{fieldErrors.password}</p>}
            </div>

            <Button type="submit" disabled={isSubmitting} fullWidth>
              {isSubmitting ? "Signing in..." : "Login as Citizen"}
            </Button>
          </form>
        </Card>

        <p className="mt-4 text-center text-sm text-ink-600">
          Don&apos;t have an account?{" "}
          <Link to={ROUTES.citizenRegister} className="font-semibold text-ops-700">Create Citizen Account</Link>
        </p>
        <p className="mt-2 text-center text-sm text-ink-600">
          Rescue Team member?{" "}
          <Link to={ROUTES.rescueLogin} className="font-semibold text-ops-700">Login as Rescue Team</Link>
        </p>
      </div>
    </Layout>
  );
}
