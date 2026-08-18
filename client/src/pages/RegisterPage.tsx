import { useState, type FormEvent } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Layout } from "../components/layout/Layout";
import { Button, Card, ErrorMessage } from "../components/common";
import { useAuthStore } from "../store/authStore";
import { ROUTES } from "../routes/paths";
import { isValidEmail, isValidPassword, MIN_PASSWORD_LENGTH } from "../utils/validation";

interface FieldErrors {
  name?: string;
  email?: string;
  password?: string;
  confirmPassword?: string;
  phone?: string;
}

/**
 * Public citizen registration. Creates CITIZEN accounts only — there
 * is intentionally no role selector/dropdown. Rescue-team
 * registration is a separate, visually distinct flow with its own
 * code-gated form — see RescueRegisterPage, linked below.
 */
export function RegisterPage() {
  const navigate = useNavigate();
  const register = useAuthStore((state) => state.register);
  const apiError = useAuthStore((state) => state.error);
  const status = useAuthStore((state) => state.status);
  const isSubmitting = status === "checking";

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [phone, setPhone] = useState("");
  const [fieldErrors, setFieldErrors] = useState<FieldErrors>({});

  function validate(): boolean {
    const errors: FieldErrors = {};
    if (!name.trim()) {
      errors.name = "Full name is required.";
    }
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
    if (confirmPassword !== password) {
      errors.confirmPassword = "Passwords do not match.";
    }
    setFieldErrors(errors);
    return Object.keys(errors).length === 0;
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!validate()) {
      return;
    }

    const success = await register({
      name: name.trim(),
      email: email.trim(),
      password,
      ...(phone.trim() ? { phone: phone.trim() } : {}),
    });

    if (success) {
      // Current contract returns an AuthResponse (user + token) on
      // successful registration, i.e. the backend logs the user in
      // immediately — authStore.register() already reflects that.
      const role = useAuthStore.getState().user?.role;
      navigate(role === "RESCUE_TEAM" ? ROUTES.rescue : ROUTES.citizen, { replace: true });
    }
  }

  return (
    <Layout>
      <div className="mx-auto max-w-sm py-12">
        <h1 className="mb-1 text-2xl font-bold text-ink-900">Create Citizen Account</h1>
        <p className="mb-6 text-sm text-ink-600">
          Create a citizen account to access RESQNET emergency services.
        </p>

        <Card>
          <form className="flex flex-col gap-4" onSubmit={handleSubmit} noValidate>
            {apiError && <ErrorMessage message={apiError} />}

            <div>
              <label htmlFor="name" className="mb-1 block text-sm font-medium text-ink-900">
                Full name
              </label>
              <input
                id="name"
                type="text"
                autoComplete="name"
                value={name}
                onChange={(event) => setName(event.target.value)}
                aria-invalid={Boolean(fieldErrors.name)}
                aria-describedby={fieldErrors.name ? "name-error" : undefined}
                className="w-full rounded-md border border-ink-200 px-3 py-2 text-sm text-ink-900 focus:border-ops-600"
              />
              {fieldErrors.name && (
                <p id="name-error" className="mt-1 text-sm text-critical-700">
                  {fieldErrors.name}
                </p>
              )}
            </div>

            <div>
              <label htmlFor="reg-email" className="mb-1 block text-sm font-medium text-ink-900">
                Email
              </label>
              <input
                id="reg-email"
                type="email"
                autoComplete="email"
                value={email}
                onChange={(event) => setEmail(event.target.value)}
                aria-invalid={Boolean(fieldErrors.email)}
                aria-describedby={fieldErrors.email ? "reg-email-error" : undefined}
                className="w-full rounded-md border border-ink-200 px-3 py-2 text-sm text-ink-900 focus:border-ops-600"
              />
              {fieldErrors.email && (
                <p id="reg-email-error" className="mt-1 text-sm text-critical-700">
                  {fieldErrors.email}
                </p>
              )}
            </div>

            <div>
              <label htmlFor="reg-phone" className="mb-1 block text-sm font-medium text-ink-900">
                Phone <span className="font-normal text-ink-600">(optional)</span>
              </label>
              <input
                id="reg-phone"
                type="tel"
                autoComplete="tel"
                value={phone}
                onChange={(event) => setPhone(event.target.value)}
                className="w-full rounded-md border border-ink-200 px-3 py-2 text-sm text-ink-900 focus:border-ops-600"
              />
            </div>

            <div>
              <label htmlFor="reg-password" className="mb-1 block text-sm font-medium text-ink-900">
                Password
              </label>
              <input
                id="reg-password"
                type="password"
                autoComplete="new-password"
                value={password}
                onChange={(event) => setPassword(event.target.value)}
                aria-invalid={Boolean(fieldErrors.password)}
                aria-describedby={fieldErrors.password ? "reg-password-error" : undefined}
                className="w-full rounded-md border border-ink-200 px-3 py-2 text-sm text-ink-900 focus:border-ops-600"
              />
              {fieldErrors.password && (
                <p id="reg-password-error" className="mt-1 text-sm text-critical-700">
                  {fieldErrors.password}
                </p>
              )}
            </div>

            <div>
              <label htmlFor="reg-confirm-password" className="mb-1 block text-sm font-medium text-ink-900">
                Confirm password
              </label>
              <input
                id="reg-confirm-password"
                type="password"
                autoComplete="new-password"
                value={confirmPassword}
                onChange={(event) => setConfirmPassword(event.target.value)}
                aria-invalid={Boolean(fieldErrors.confirmPassword)}
                aria-describedby={fieldErrors.confirmPassword ? "reg-confirm-password-error" : undefined}
                className="w-full rounded-md border border-ink-200 px-3 py-2 text-sm text-ink-900 focus:border-ops-600"
              />
              {fieldErrors.confirmPassword && (
                <p id="reg-confirm-password-error" className="mt-1 text-sm text-critical-700">
                  {fieldErrors.confirmPassword}
                </p>
              )}
            </div>

            <Button type="submit" disabled={isSubmitting} fullWidth>
              {isSubmitting ? "Creating account..." : "Create account"}
            </Button>
          </form>
        </Card>

        <p className="mt-4 text-center text-sm text-ink-600">
          Already have an account?{" "}
          <Link to={ROUTES.citizenLogin} className="font-semibold text-ops-700">
            Sign in
          </Link>
        </p>
        <p className="mt-2 text-center text-sm text-ink-600">
          Rescue team member?{" "}
          <Link to={ROUTES.rescueRegister} className="font-semibold text-ops-700">
            Register here
          </Link>
        </p>
      </div>
    </Layout>
  );
}
