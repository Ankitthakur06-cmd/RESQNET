import { useState, type FormEvent } from "react";
import { Link, useNavigate } from "react-router-dom";
import { ShieldCheck } from "lucide-react";
import { Layout } from "../components/layout/Layout";
import { Button, Card, ErrorMessage } from "../components/common";
import { useAuthStore } from "../store/authStore";
import { ROUTES } from "../routes/paths";
import { isValidEmail, isValidPassword, MIN_PASSWORD_LENGTH } from "../utils/validation";

interface FieldErrors {
  email?: string;
  password?: string;
  teamNumber?: string;
}

export function RescueLoginPage() {
  const navigate = useNavigate();
  const loginRescue = useAuthStore((state) => state.loginRescue);
  const apiError = useAuthStore((state) => state.error);
  const status = useAuthStore((state) => state.status);
  const isSubmitting = status === "checking";

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [teamNumber, setTeamNumber] = useState("");
  const [fieldErrors, setFieldErrors] = useState<FieldErrors>({});

  function validate(): boolean {
    const errors: FieldErrors = {};
    if (!email.trim()) errors.email = "Email is required.";
    else if (!isValidEmail(email)) errors.email = "Enter a valid email address.";
    if (!password) errors.password = "Password is required.";
    else if (!isValidPassword(password)) errors.password = `Password must be at least ${MIN_PASSWORD_LENGTH} characters.`;
    if (!teamNumber.trim()) errors.teamNumber = "Team Number is required.";
    setFieldErrors(errors);
    return Object.keys(errors).length === 0;
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!validate()) return;

    const success = await loginRescue({
      email: email.trim(),
      password,
      teamNumber: teamNumber.trim(),
    });
    if (success) {
      const role = useAuthStore.getState().user?.role;
      if (role === "RESCUE_TEAM") {
        navigate(ROUTES.rescue, { replace: true });
      }
    }
  }

  return (
    <Layout>
      <div className="mx-auto max-w-sm py-12">
        <div className="mb-1 flex items-center gap-2">
          <ShieldCheck size={20} className="text-critical-600" />
          <h1 className="text-2xl font-bold text-ink-900">Rescue Team Login</h1>
        </div>
        <p className="mb-6 text-sm text-ink-600">
          Access your account to manage incidents and coordinate response.
        </p>

        <Card>
          <form className="flex flex-col gap-4" onSubmit={handleSubmit} noValidate>
            {apiError && <ErrorMessage message={apiError} />}

            <div>
              <label htmlFor="rescue-email" className="mb-1 block text-sm font-medium text-ink-900">Email</label>
              <input id="rescue-email" type="email" autoComplete="email" value={email}
                onChange={(event) => setEmail(event.target.value)}
                aria-invalid={Boolean(fieldErrors.email)}
                className="w-full rounded-md border border-ink-200 px-3 py-2 text-sm text-ink-900 focus:border-critical-600" />
              {fieldErrors.email && <p className="mt-1 text-sm text-critical-700">{fieldErrors.email}</p>}
            </div>

            <div>
              <label htmlFor="rescue-password" className="mb-1 block text-sm font-medium text-ink-900">Password</label>
              <input id="rescue-password" type="password" autoComplete="current-password" value={password}
                onChange={(event) => setPassword(event.target.value)}
                aria-invalid={Boolean(fieldErrors.password)}
                className="w-full rounded-md border border-ink-200 px-3 py-2 text-sm text-ink-900 focus:border-critical-600" />
              {fieldErrors.password && <p className="mt-1 text-sm text-critical-700">{fieldErrors.password}</p>}
            </div>

            <div>
              <label htmlFor="rescue-team-number" className="mb-1 block text-sm font-medium text-ink-900">Team Number</label>
              <input id="rescue-team-number" type="text" autoComplete="off" value={teamNumber}
                onChange={(event) => setTeamNumber(event.target.value)}
                placeholder="Your team number"
                aria-invalid={Boolean(fieldErrors.teamNumber)}
                className="w-full rounded-md border border-ink-200 px-3 py-2 text-sm text-ink-900 focus:border-critical-600" />
              {fieldErrors.teamNumber && <p className="mt-1 text-sm text-critical-700">{fieldErrors.teamNumber}</p>}
            </div>

            <Button type="submit" disabled={isSubmitting} fullWidth>
              {isSubmitting ? "Signing in..." : "Login as Rescue Team"}
            </Button>
          </form>
        </Card>

        <p className="mt-4 text-center text-sm text-ink-600">
          Don&apos;t have an account?{" "}
          <Link to={ROUTES.rescueRegister} className="font-semibold text-critical-700">Create Rescue Team Account</Link>
        </p>
        <p className="mt-2 text-center text-sm text-ink-600">
          Citizen?{" "}
          <Link to={ROUTES.citizenLogin} className="font-semibold text-ops-700">Login as Citizen</Link>
        </p>
      </div>
    </Layout>
  );
}
