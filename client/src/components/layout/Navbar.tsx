import { Link } from "react-router-dom";
import { Radio, LogOut } from "lucide-react";
import { useAuthStore } from "../../store/authStore";
import { Button } from "../common";

/**
 * Top bar shared across authenticated app shells. Kept deliberately
 * plain (no route logic beyond a logout call) — page-level guards
 * decide who ever sees this.
 */
export function Navbar() {
  const { user, logout } = useAuthStore();

  return (
    <header className="flex h-14 items-center justify-between border-b border-ink-200 bg-white px-4 sm:px-6">
      <Link to="/" className="flex items-center gap-2 font-display text-lg font-bold text-ink-900">
        <Radio size={20} className="text-critical-600" />
        RESQNET
      </Link>

      <div className="flex items-center gap-3">
        {user && (
          <span className="hidden text-sm text-ink-600 sm:inline">
            {user.name} &middot; {user.role.replace("_", " ")}
          </span>
        )}
        {user && (
          <Button variant="ghost" size="sm" onClick={() => void logout()}>
            <LogOut size={16} />
            Sign out
          </Button>
        )}
      </div>
    </header>
  );
}
