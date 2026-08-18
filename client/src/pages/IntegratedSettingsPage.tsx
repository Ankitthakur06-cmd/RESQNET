import { useMemo, useState } from "react";
import { Mail, Phone, User } from "lucide-react";
import { Layout } from "../components/layout/Layout";
import { Card, Button } from "../components/common";
import { useAuthStore } from "../store/authStore";

export function IntegratedSettingsPage() {
  const user = useAuthStore((state) => state.user);
  const logout = useAuthStore((state) => state.logout);
  const [message, setMessage] = useState<string | null>(null);

  const profile = useMemo(() => ({
    name: user?.name ?? "—",
    email: user?.email ?? "—",
    phone: user?.phone ?? "—",
    role: user?.role === "RESCUE_TEAM" ? "Rescue Team" : "Citizen",
  }), [user]);

  return (
    <Layout withSidebar>
      <div className="mx-auto max-w-xl py-2">
        <h1 className="mb-1 text-[20px] font-extrabold text-ink-900">Settings</h1>
        <p className="mb-6 text-[13px] text-ink-600">
          Your RESQNET profile and account settings.
        </p>
        <Card>
          <h2 className="mb-3 text-sm font-bold text-ink-900">Profile</h2>
          {[
            [User, "Name", profile.name],
            [Mail, "Email Address", profile.email],
            [Phone, "Mobile Number", profile.phone],
          ].map(([Icon, label, value]) => {
            const ProfileIcon = Icon as typeof User;
            return (
              <div key={label as string} className="flex items-center gap-3 border-b border-ink-100 py-3 last:border-b-0">
                <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-ops-100">
                  <ProfileIcon size={15} className="text-ops-600" />
                </div>
                <div>
                  <div className="text-[11.5px] text-ink-400">{label as string}</div>
                  <div className="text-[13.5px] font-semibold text-ink-900">{value as string}</div>
                </div>
              </div>
            );
          })}
          <div className="mt-4 rounded-lg bg-ink-50 px-3 py-2 text-xs text-ink-600">
            Account type: <span className="font-semibold text-ink-900">{profile.role}</span>
          </div>
        </Card>
        <div className="mt-4">
          <Button
            variant="secondary"
            onClick={() => {
              logout();
              setMessage("You have been signed out.");
            }}
          >
            Sign out
          </Button>
          {message && <p className="mt-2 text-xs text-ink-600">{message}</p>}
        </div>
      </div>
    </Layout>
  );
}
