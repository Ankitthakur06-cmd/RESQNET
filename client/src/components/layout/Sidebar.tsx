import { NavLink } from "react-router-dom";
import { LayoutDashboard, Siren, HeartPulse, Home, Megaphone, Settings } from "lucide-react";

interface SidebarLink {
  to: string;
  label: string;
  icon: typeof LayoutDashboard;
}

const CITIZEN_LINKS: SidebarLink[] = [
  { to: "/citizen", label: "Dashboard", icon: LayoutDashboard },
  { to: "/citizen/sos", label: "SOS", icon: Siren },
  { to: "/citizen/medical", label: "Medical Guide", icon: HeartPulse },
  { to: "/citizen/shelters", label: "Shelters", icon: Home },
  { to: "/citizen/government-updates", label: "Government Updates", icon: Megaphone },
  { to: "/citizen/settings", label: "Settings", icon: Settings },
];

/**
 * Static citizen navigation for now. When RESCUE_TEAM-specific nav
 * is implemented, branch this on the authenticated role rather than
 * duplicating the Sidebar component.
 */
export function Sidebar() {
  return (
    <nav className="hidden w-56 shrink-0 border-r border-ink-200 bg-white py-4 md:block">
      <ul className="flex flex-col gap-1 px-3">
        {CITIZEN_LINKS.map(({ to, label, icon: Icon }) => (
          <li key={to}>
            <NavLink
              to={to}
              end={to === "/citizen"}
              className={({ isActive }) =>
                [
                  "flex items-center gap-2.5 rounded-md px-3 py-2 text-sm font-medium",
                  isActive ? "bg-ops-100 text-ops-700" : "text-ink-600 hover:bg-ink-100",
                ].join(" ")
              }
            >
              <Icon size={18} />
              {label}
            </NavLink>
          </li>
        ))}
      </ul>
    </nav>
  );
}
