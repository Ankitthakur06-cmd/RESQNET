import { useMemo, useState } from "react";
import { ExternalLink, HeartPulse, Siren } from "lucide-react";
import { Layout } from "../components/layout/Layout";
import { Badge, Button, Card } from "../components/common";
import { MedicalInfoCard } from "../components/medical";
import { MEDICAL_GUIDE, MEDICAL_SOURCE_LINKS } from "../data/medicalGuideData";
import type { MedicalInformation } from "../types";

type GuideFilter = "ALL" | MedicalInformation["category"];

export function MedicalPage() {
  const [filter, setFilter] = useState<GuideFilter>("ALL");

  const visibleGuidance = useMemo(
    () =>
      filter === "ALL"
        ? MEDICAL_GUIDE
        : MEDICAL_GUIDE.filter((item) => item.category === filter),
    [filter],
  );

  return (
    <Layout withSidebar>
      <div className="mb-6 flex flex-col gap-3 lg:flex-row lg:items-end lg:justify-between">
        <div>
          <h1 className="mb-1 text-2xl font-bold text-ink-900">Medical Guide</h1>
          <p className="text-sm text-ink-600">
            Disaster first aid, emergency actions, and essential medical-kit guidance from verified
            government and medical sources.
          </p>
        </div>
        <Badge tone="safe">Sources verified 18 Aug 2026</Badge>
      </div>

      <Card className="mb-5 border-critical-100 bg-critical-100/40">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <p className="flex items-center gap-2 font-semibold text-ink-900">
              <Siren size={18} className="text-critical-700" />
              Life-threatening emergency?
            </p>
            <p className="mt-1 text-sm text-ink-700">
              Get emergency help immediately. In India, 112 is the pan-India emergency response
              number for urgent police, fire, rescue and health assistance.
            </p>
          </div>
          <a href="tel:112">
            <Button variant="critical" size="sm">
              Call 112
            </Button>
          </a>
        </div>
      </Card>

      <div className="mb-5 flex flex-wrap gap-2">
        {[
          ["ALL", "All guidance"],
          ["FIRST_AID", "First aid"],
          ["EMERGENCY_INSTRUCTIONS", "Emergency actions"],
          ["SUPPLY_INFORMATION", "Kit & medicines"],
        ].map(([value, label]) => (
          <button
            key={value}
            type="button"
            onClick={() => setFilter(value as GuideFilter)}
            className={[
              "rounded-full border px-3 py-1.5 text-xs font-semibold",
              filter === value
                ? "border-ops-700 bg-ops-700 text-white"
                : "border-ink-200 bg-white text-ink-700 hover:bg-ink-100",
            ].join(" ")}
          >
            {label}
          </button>
        ))}
      </div>

      <div className="grid gap-4 lg:grid-cols-2">
        {visibleGuidance.map((info) => (
          <MedicalInfoCard key={info.id} info={info} />
        ))}
      </div>

      <Card className="mt-5">
        <div className="flex items-start gap-2.5">
          <span className="rounded-md bg-ops-100 p-2 text-ops-700">
            <HeartPulse size={18} />
          </span>
          <div>
            <h2 className="font-semibold text-ink-900">Verified source library</h2>
            <p className="mt-1 text-sm text-ink-600">
              This guide is intentionally limited to safety-oriented information supported by
              recognised public-health and emergency-care sources. It does not replace a clinician,
              ambulance team or local disaster authority.
            </p>
          </div>
        </div>

        <div className="mt-4 grid gap-2 sm:grid-cols-2">
          {MEDICAL_SOURCE_LINKS.map((source) => (
            <a
              key={source.url}
              href={source.url}
              target="_blank"
              rel="noreferrer"
              className="flex items-center justify-between rounded-md border border-ink-200 px-3 py-2 text-sm font-medium text-ops-700 hover:bg-ink-50"
            >
              <span>{source.name}</span>
              <ExternalLink size={14} />
            </a>
          ))}
        </div>
      </Card>
    </Layout>
  );
}
