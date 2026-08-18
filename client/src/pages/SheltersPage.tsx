import { Home, Navigation } from "lucide-react";
import { Link } from "react-router-dom";
import { Layout } from "../components/layout/Layout";
import { Card, Button } from "../components/common";
import { ALL_SHELTERS, REGIONS } from "../components/map/teammateMapData";
import { ROUTES } from "../routes/paths";

export function SheltersPage() {
  return (
    <Layout withSidebar>
      <h1 className="mb-1 text-2xl font-bold text-ink-900">Shelters</h1>
      <p className="mb-6 text-sm text-ink-600">Find nearby shelters and relief bases from the live map.</p>

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
        {ALL_SHELTERS.map((shelter) => (
          <Card key={shelter.id}>
            <div className="flex items-start justify-between gap-3">
              <div className="flex min-w-0 items-start gap-2">
                <span className="mt-0.5 rounded-md bg-safe-100 p-2 text-safe-600">
                  <Home size={18} />
                </span>
                <div className="min-w-0">
                  <h2 className="font-semibold text-ink-900">{shelter.name}</h2>
                  <p className="mt-0.5 text-xs text-ink-600">
                    {REGIONS[shelter.region].name}
                  </p>
                </div>
              </div>
              <span className="shrink-0 rounded-full bg-safe-100 px-2 py-1 text-[11px] font-semibold text-safe-600">
                Operational
              </span>
            </div>

            <div className="mt-4 grid grid-cols-2 gap-2 text-xs">
              <div className="rounded-md bg-ink-50 px-3 py-2">
                <p className="text-ink-600">Available slots</p>
                <p className="mt-0.5 font-semibold text-ink-900">{shelter.slots}</p>
              </div>
              <div className="rounded-md bg-ink-50 px-3 py-2">
                <p className="text-ink-600">Occupancy</p>
                <p className="mt-0.5 font-semibold text-ink-900">{shelter.capacity}</p>
              </div>
            </div>

            <Link to={ROUTES.citizen} className="mt-3 block">
              <Button variant="secondary" size="sm" fullWidth>
                <Navigation size={16} />
                View route on map
              </Button>
            </Link>
          </Card>
        ))}
      </div>
    </Layout>
  );
}
