import React, { useEffect, useState } from "react";
import { Loader2, ShieldAlert, Megaphone, BookOpenCheck } from "lucide-react";
import { C } from "../../theme/colors";
import governmentUpdatesService from "../../services/governmentUpdatesService";
import FiltersBar from "../../components/GovernmentUpdates/FiltersBar";
import AlertCard from "../../components/GovernmentUpdates/AlertCard";
import AdvisoryCard from "../../components/GovernmentUpdates/AdvisoryCard";
import GuidelineCard from "../../components/GovernmentUpdates/GuidelineCard";

// -----------------------------------------------------------------------
// GovernmentUpdates — trusted disaster info from official authorities:
// Alerts & Warnings, Public Advisories, Safety Guidelines.
//
// All three lists are DEMO DATA (see data/mockGovernmentUpdates.js) —
// BhairavX has no live official feed connected yet. Fetched through
// governmentUpdatesService only, same async loading/error pattern used
// by MySOS.jsx and DisasterRegionsCard.jsx elsewhere in the app, so this
// page will keep working unchanged once a real feed is wired in.
// -----------------------------------------------------------------------

function SectionHeading({ icon: Icon, title, count }) {
  return (
    <div className="flex items-center gap-2 mb-3">
      <Icon size={16} color={C.text} strokeWidth={2.25} />
      <span className="text-[15px] font-bold">{title}</span>
      {count != null && (
        <span className="text-[11px] font-semibold" style={{ color: C.textFaint }}>
          {count} {count === 1 ? "item" : "items"}
        </span>
      )}
    </div>
  );
}

function EmptyRow({ text }) {
  return (
    <div className="text-center py-8 rounded-2xl" style={{ background: C.panel, border: `1px solid ${C.border}` }}>
      <p className="text-[12.5px]" style={{ color: C.textFaint }}>{text}</p>
    </div>
  );
}

export default function GovernmentUpdates() {
  const [status, setStatus] = useState("loading"); // loading | ready | error
  const [alerts, setAlerts] = useState([]);
  const [advisories, setAdvisories] = useState([]);
  const [guidelines, setGuidelines] = useState([]);

  const [category, setCategory] = useState("all"); // all | alerts | advisories | guidelines
  const [disasterType, setDisasterType] = useState("");
  const [severity, setSeverity] = useState("");

  useEffect(() => {
    let mounted = true;
    setStatus("loading");
    Promise.all([
      governmentUpdatesService.getAlerts(),
      governmentUpdatesService.getAdvisories(),
      governmentUpdatesService.getGuidelines(),
    ])
      .then(([a, adv, g]) => {
        if (!mounted) return;
        setAlerts(a);
        setAdvisories(adv);
        setGuidelines(g);
        setStatus("ready");
      })
      .catch(() => mounted && setStatus("error"));
    return () => { mounted = false; };
  }, []);

  const filteredAlerts = alerts.filter(
    (a) => (!disasterType || a.disasterType === disasterType) && (!severity || a.severity === severity)
  );
  const filteredAdvisories = advisories.filter((a) => !disasterType || a.hazardType === disasterType);
  const filteredGuidelines = guidelines.filter((g) => !disasterType || g.category === disasterType);

  const showAlerts = category === "all" || category === "alerts";
  const showAdvisories = category === "all" || category === "advisories";
  const showGuidelines = category === "all" || category === "guidelines";

  return (
    <div className="max-w-5xl mx-auto py-6 px-4">
      <div className="mb-6">
        <h1 className="text-[20px] font-extrabold">Government Updates</h1>
        <p className="text-[13px] mt-1" style={{ color: C.textMuted }}>
          Trusted disaster alerts, advisories, and safety guidelines from official authorities (Demo Data)
        </p>
      </div>

      <FiltersBar
        category={category}
        onCategoryChange={setCategory}
        disasterType={disasterType}
        onDisasterTypeChange={setDisasterType}
        severity={severity}
        onSeverityChange={setSeverity}
      />

      {status === "loading" && (
        <div className="flex items-center justify-center gap-2 py-16" style={{ color: C.textFaint }}>
          <Loader2 size={18} className="animate-spin" /> Loading government updates…
        </div>
      )}

      {status === "error" && (
        <div className="text-center py-16 rounded-2xl" style={{ background: C.panel, border: `1px solid ${C.border}` }}>
          <p className="text-[13.5px] font-semibold" style={{ color: C.critical }}>Unable to load government updates.</p>
          <p className="text-[12.5px] mt-1" style={{ color: C.textFaint }}>Please try again.</p>
        </div>
      )}

      {status === "ready" && (
        <div className="space-y-8">
          {showAlerts && (
            <section>
              <SectionHeading icon={ShieldAlert} title="Alerts & Warnings" count={filteredAlerts.length} />
              {filteredAlerts.length === 0 ? (
                <EmptyRow text="No alerts match the current filters." />
              ) : (
                <div className="space-y-3">
                  {filteredAlerts.map((a) => <AlertCard key={a.id} alert={a} />)}
                </div>
              )}
            </section>
          )}

          {showAdvisories && (
            <section>
              <SectionHeading icon={Megaphone} title="Public Advisories" count={filteredAdvisories.length} />
              {filteredAdvisories.length === 0 ? (
                <EmptyRow text="No advisories match the current filters." />
              ) : (
                <div className="space-y-3">
                  {filteredAdvisories.map((a) => <AdvisoryCard key={a.id} advisory={a} />)}
                </div>
              )}
            </section>
          )}

          {showGuidelines && (
            <section>
              <SectionHeading icon={BookOpenCheck} title="Safety Guidelines" count={filteredGuidelines.length} />
              {filteredGuidelines.length === 0 ? (
                <EmptyRow text="No safety guidelines match the current filters." />
              ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                  {filteredGuidelines.map((g) => <GuidelineCard key={g.id} guideline={g} />)}
                </div>
              )}
            </section>
          )}
        </div>
      )}
    </div>
  );
}
