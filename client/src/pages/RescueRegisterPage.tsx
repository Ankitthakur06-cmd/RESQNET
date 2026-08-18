import { useState, type FormEvent } from "react";
import { Link, useNavigate } from "react-router-dom";
import { ShieldCheck } from "lucide-react";
import { Layout } from "../components/layout/Layout";
import { Button, Card, ErrorMessage } from "../components/common";
import { useAuthStore } from "../store/authStore";
import { ROUTES } from "../routes/paths";
import { isValidEmail, isValidPassword, MIN_PASSWORD_LENGTH } from "../utils/validation";

interface FieldErrors {
  name?: string;
  email?: string;
  phone?: string;
  password?: string;
  confirmPassword?: string;
  teamNumber?: string;
}

export function RescueRegisterPage() {
  const navigate = useNavigate();
  const registerRescue = useAuthStore((state) => state.registerRescue);
  const apiError = useAuthStore((state) => state.error);
  const status = useAuthStore((state) => state.status);
  const isSubmitting = status === "checking";

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [teamNumber, setTeamNumber] = useState("");
  const [fieldErrors, setFieldErrors] = useState<FieldErrors>({});

  function validate(): boolean {
    const errors: FieldErrors = {};
    if (!name.trim()) errors.name = "Full name is required.";
    if (!email.trim()) errors.email = "Email is required.";
    else if (!isValidEmail(email)) errors.email = "Enter a valid email address.";
    if (!password) errors.password = "Password is required.";
    else if (!isValidPassword(password)) errors.password = `Password must be at least ${MIN_PASSWORD_LENGTH} characters.`;
    if (confirmPassword !== password) errors.confirmPassword = "Passwords do not match.";
    if (!phone.trim()) errors.phone = "Phone Number is required.";
    if (!teamNumber.trim()) errors.teamNumber = "Team Number is required.";
    setFieldErrors(errors);
    return Object.keys(errors).length === 0;
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!validate()) return;

    const success = await registerRescue({
      name: name.trim(),
      email: email.trim(),
      password,
      teamNumber: teamNumber.trim(),
      phone: phone.trim(),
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
          <h1 className="text-2xl font-bold text-ink-900">Create Rescue Team Account</h1>
        </div>
        <p className="mb-6 text-sm text-ink-600">
          Register your rescue-team account with your unique Team Number.
        </p>

        <Card>
          <form className="flex flex-col gap-4" onSubmit={handleSubmit} noValidate>
            {apiError && <ErrorMessage message={apiError} />}

            <div>
              <label htmlFor="rescue-reg-name" className="mb-1 block text-sm font-medium text-ink-900">Full Name</label>
              <input id="rescue-reg-name" type="text" autoComplete="name" value={name}
                onChange={(event) => setName(event.target.value)}
                className="w-full rounded-md border border-ink-200 px-3 py-2 text-sm text-ink-900 focus:border-critical-600" />
              {fieldErrors.name && <p className="mt-1 text-sm text-critical-700">{fieldErrors.name}</p>}
            </div>

            <div>
              <label htmlFor="rescue-reg-email" className="mb-1 block text-sm font-medium text-ink-900">Email</label>
              <input id="rescue-reg-email" type="email" autoComplete="email" value={email}
                onChange={(event) => setEmail(event.target.value)}
                className="w-full rounded-md border border-ink-200 px-3 py-2 text-sm text-ink-900 focus:border-critical-600" />
              {fieldErrors.email && <p className="mt-1 text-sm text-critical-700">{fieldErrors.email}</p>}
            </div>

            <div>
              <label htmlFor="rescue-reg-phone" className="mb-1 block text-sm font-medium text-ink-900">Phone Number</label>
              <input id="rescue-reg-phone" type="tel" autoComplete="tel" value={phone}
                onChange={(event) => setPhone(event.target.value)}
                className="w-full rounded-md border border-ink-200 px-3 py-2 text-sm text-ink-900 focus:border-critical-600" />
              {fieldErrors.phone && <p className="mt-1 text-sm text-critical-700">{fieldErrors.phone}</p>}
            </div>

            <div>
              <label htmlFor="rescue-reg-password" className="mb-1 block text-sm font-medium text-ink-900">Password</label>
              <input id="rescue-reg-password" type="password" autoComplete="new-password" value={password}
                onChange={(event) => setPassword(event.target.value)}
                className="w-full rounded-md border border-ink-200 px-3 py-2 text-sm text-ink-900 focus:border-critical-600" />
              {fieldErrors.password && <p className="mt-1 text-sm text-critical-700">{fieldErrors.password}</p>}
            </div>

            <div>
              <label htmlFor="rescue-reg-confirm-password" className="mb-1 block text-sm font-medium text-ink-900">Confirm Password</label>
              <input id="rescue-reg-confirm-password" type="password" autoComplete="new-password" value={confirmPassword}
                onChange={(event) => setConfirmPassword(event.target.value)}
                className="w-full rounded-md border border-ink-200 px-3 py-2 text-sm text-ink-900 focus:border-critical-600" />
              {fieldErrors.confirmPassword && <p className="mt-1 text-sm text-critical-700">{fieldErrors.confirmPassword}</p>}
            </div>

            <div>
              <label htmlFor="rescue-reg-team-number" className="mb-1 block text-sm font-medium text-ink-900">Team Number</label>
              <input id="rescue-reg-team-number" type="text" autoComplete="off" value={teamNumber}
                onChange={(event) => setTeamNumber(event.target.value)}
                placeholder="Your unique team number"
                className="w-full rounded-md border border-ink-200 px-3 py-2 text-sm text-ink-900 focus:border-critical-600" />
              {fieldErrors.teamNumber && <p className="mt-1 text-sm text-critical-700">{fieldErrors.teamNumber}</p>}
            </div>

            <Button type="submit" disabled={isSubmitting} fullWidth>
              {isSubmitting ? "Creating account..." : "Create Rescue Team Account"}
            </Button>
          </form>
        </Card>

        <p className="mt-4 text-center text-sm text-ink-600">
          Already have an account?{" "}
          <Link to={ROUTES.rescueLogin} className="font-semibold text-critical-700">Login as Rescue Team</Link>
        </p>
        <p className="mt-2 text-center text-sm text-ink-600">
          Citizen?{" "}
          <Link to={ROUTES.citizenRegister} className="font-semibold text-ops-700">Create Citizen Account</Link>
        </p>
      </div>
    </Layout>
  );
}
