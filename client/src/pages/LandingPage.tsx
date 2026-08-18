import { Link } from "react-router-dom";
import { ShieldCheck, UserRound } from "lucide-react";
import { Layout } from "../components/layout/Layout";
import { Button, Card } from "../components/common";
import { ROUTES } from "../routes/paths";

export function LandingPage() {
  return (
    <Layout>
      <div className="mx-auto flex max-w-4xl flex-col items-center gap-6 py-12 text-center">
        <h1 className="text-4xl font-bold text-ink-900 sm:text-5xl">RESQNET</h1>
        <p className="max-w-2xl text-lg text-ink-600">
          AI-assisted disaster response and emergency coordination built to help people find safety
          and help reach them faster.
        </p>

        <div className="grid w-full gap-5 sm:grid-cols-2">
          <Card className="flex flex-col gap-5 p-6 text-left">
            <div className="flex items-center gap-3">
              <UserRound size={28} className="text-ops-700" />
              <div>
                <h2 className="text-xl font-semibold text-ink-900">Citizen Login</h2>
                <p className="mt-1 text-sm text-ink-600">
                  Access your account to stay informed, send SOS, and get help.
                </p>
              </div>
            </div>
            <div className="mt-auto flex flex-col gap-3">
              <Link to={ROUTES.citizenLogin}>
                <Button fullWidth>Login as Citizen</Button>
              </Link>
              <Link to={ROUTES.citizenRegister}>
                <Button variant="secondary" fullWidth>
                  Create Citizen Account
                </Button>
              </Link>
            </div>
          </Card>

          <Card className="flex flex-col gap-5 border-critical-200 p-6 text-left">
            <div className="flex items-center gap-3">
              <ShieldCheck size={28} className="text-critical-600" />
              <div>
                <h2 className="text-xl font-semibold text-ink-900">Rescue Team Login</h2>
                <p className="mt-1 text-sm text-ink-600">
                  Access your account to manage incidents and coordinate response.
                </p>
              </div>
            </div>
            <div className="mt-auto flex flex-col gap-3">
              <Link to={ROUTES.rescueLogin}>
                <Button fullWidth>Login as Rescue Team</Button>
              </Link>
              <Link to={ROUTES.rescueRegister}>
                <Button variant="secondary" fullWidth>
                  Create Rescue Team Account
                </Button>
              </Link>
            </div>
          </Card>
        </div>
      </div>
    </Layout>
  );
}
