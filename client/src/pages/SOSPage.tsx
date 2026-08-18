import { useEffect, useMemo, useState, type ReactNode } from "react";
import { AlertCircle, ArrowLeft, Check, CheckCircle2, ChevronRight, Image as ImageIcon, LifeBuoy, ListChecks, Loader2, LocateFixed, MapPin, PlusCircle, X } from "lucide-react";
import { Layout } from "../components/layout/Layout";
import { useSOSStore } from "../store/sosStore";
import { sosApi } from "../api/sosApi";
import type { SOSLevel, SOSRequest } from "../types";

const C = {
  bg: "#F6F7FA", panel: "#FFFFFF", border: "#E7EAF0", borderSoft: "#EEF0F4",
  text: "#161C2C", muted: "#6B7280", faint: "#9AA1AE", brand: "#2F6FED",
  brandDim: "#EAF1FE", critical: "#EF4444", criticalDim: "#FDEAEA",
  success: "#16A34A", successDim: "#E8F7EE", warning: "#F5A623", warningDim: "#FDF3E2",
};

const LEVELS: { key: SOSLevel; label: string; description: string; color: string; bg: string }[] = [
  { key: "LEVEL_1", label: "Assistance", description: "You need help, but it isn't an immediate danger to life.", color: C.success, bg: C.successDim },
  { key: "LEVEL_2", label: "Urgent", description: "You need urgent assistance as soon as possible.", color: C.warning, bg: C.warningDim },
  { key: "LEVEL_3", label: "Critical", description: "You are in serious, immediate danger.", color: C.critical, bg: C.criticalDim },
  { key: "LEVEL_4", label: "Life Threatening", description: "Your life is in immediate danger right now.", color: "#B91C1C", bg: C.criticalDim },
];

type Location = { lat: number; lng: number; accuracyMeters?: number };

type FormState = {
  level: SOSLevel | null;
  peopleCount: string;
  medicalRequirement: boolean;
  medicalNotes: string;
  evacuationRequired: boolean;
  location: Location | null;
  image: string | null;
};

const emptyForm: FormState = {
  level: null, peopleCount: "1", medicalRequirement: false, medicalNotes: "",
  evacuationRequired: false, location: null, image: null,
};

function formatTime(iso: string) {
  return new Date(iso).toLocaleString("en-IN", { day: "2-digit", month: "short", hour: "2-digit", minute: "2-digit" });
}

function LevelPicker({ value, onChange }: { value: SOSLevel | null; onChange: (v: SOSLevel) => void }) {
  return (
    <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
      {LEVELS.map((l) => {
        const active = value === l.key;
        return (
          <button key={l.key} type="button" onClick={() => onChange(l.key)}
            className="rounded-2xl p-4 text-left transition-all"
            style={{ background: active ? l.bg : C.panel, border: `1px solid ${active ? l.color : C.border}`, boxShadow: active ? `0 0 0 2px ${l.color}22` : "none" }}>
            <div className="flex items-start justify-between gap-2">
              <div>
                <div className="text-[14px] font-bold" style={{ color: C.text }}>{l.label}</div>
                <div className="mt-1 text-[12px]" style={{ color: C.muted }}>{l.description}</div>
              </div>
              <div className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full" style={{ background: active ? l.color : C.bg }}>
                {active ? <Check size={15} color="#fff" strokeWidth={3} /> : <span className="h-2 w-2 rounded-full" style={{ background: l.color }} />}
              </div>
            </div>
          </button>
        );
      })}
    </div>
  );
}

function LocationPicker({ value, onChange }: { value: Location | null; onChange: (v: Location) => void }) {
  const [status, setStatus] = useState<"idle" | "loading" | "error">("idle");

  const currentLocation = () => {
    if (!navigator.geolocation) { setStatus("error"); return; }
    setStatus("loading");
    navigator.geolocation.getCurrentPosition(
      p => { setStatus("idle"); onChange({ lat: p.coords.latitude, lng: p.coords.longitude, accuracyMeters: p.coords.accuracy }); },
      () => setStatus("error"),
      { enableHighAccuracy: true, timeout: 8000 },
    );
  };

  const pickOnMap = (e: React.MouseEvent<HTMLDivElement>) => {
    const r = e.currentTarget.getBoundingClientRect();
    const x = (e.clientX - r.left) / r.width, y = (e.clientY - r.top) / r.height;
    onChange({ lat: +(22.8046 + (0.5 - y) * 0.05).toFixed(5), lng: +(86.2029 + (x - 0.5) * 0.05).toFixed(5) });
  };

  const pinX = value ? 50 : 50, pinY = value ? 50 : 50;

  return (
    <div>
      <div onClick={pickOnMap} className="relative h-[220px] cursor-crosshair overflow-hidden rounded-xl"
        style={{ background: "linear-gradient(135deg,#E9EEF7 0%,#DCE6F5 100%)", border: `1px solid ${C.border}` }}>
        <svg width="100%" height="100%" viewBox="0 0 600 220" preserveAspectRatio="xMidYMid slice">
          <rect width="600" height="220" fill="#E7EDF7" />
          {[...Array(8)].map((_, i) => <path key={i} d={`M0 ${27*i} Q150 ${27*i+(i%2===0?20:-20)} 300 ${27*i} T600 ${27*i}`} stroke="#D3DEF0" strokeWidth="1" fill="none" />)}
        </svg>
        {value && <div className="absolute flex flex-col items-center" style={{ left: `${pinX}%`, top: `${pinY}%`, transform: "translate(-50%,-100%)" }}><MapPin size={28} color={C.critical} fill={C.criticalDim} /></div>}
        <div className="absolute bottom-2 left-2 right-2 rounded-md px-2 py-1 text-center text-[11px] font-medium"
          style={{ background: "rgba(255,255,255,.92)", color: C.muted, border: `1px solid ${C.border}` }}>
          Tap anywhere on the map to drop a pin
        </div>
      </div>
      <button type="button" onClick={currentLocation} disabled={status === "loading"}
        className="mt-3 flex w-full items-center justify-center gap-2 rounded-xl py-2.5 text-[13px] font-semibold"
        style={{ background: C.brandDim, color: C.brand }}>
        {status === "loading" ? <><Loader2 size={15} className="animate-spin" /> Getting your location…</> : <><LocateFixed size={15} /> Use Current Location</>}
      </button>
      {status === "error" && <p className="mt-2 text-[12px]" style={{ color: C.critical }}>Couldn't access your location. You can still select a point on the map.</p>}
      {value && (
        <div className="mt-3 flex items-start gap-2 rounded-xl p-3 text-[12.5px]" style={{ background: C.bg, border: `1px solid ${C.border}` }}>
          <MapPin size={14} color={C.muted} className="mt-0.5 shrink-0" />
          <div><div className="font-semibold" style={{ color: C.text }}>Selected location</div><div style={{ color: C.faint }}>{value.lat.toFixed(5)}, {value.lng.toFixed(5)}{value.accuracyMeters ? ` · ±${Math.round(value.accuracyMeters)}m` : ""}</div></div>
        </div>
      )}
    </div>
  );
}

function Section({ title, children }: { title: string; children: ReactNode }) {
  return <section className="rounded-2xl p-5" style={{ background: C.panel, border: `1px solid ${C.border}` }}><h3 className="mb-4 text-[14px] font-bold" style={{ color: C.text }}>{title}</h3>{children}</section>;
}

function Review({ form, onEdit, onSubmit, submitting }: { form: FormState; onEdit: () => void; onSubmit: () => void; submitting: boolean }) {
  const level = LEVELS.find(l => l.key === form.level)!;
  const row = (label: string, value: ReactNode) => <div className="flex items-center justify-between gap-4 border-b py-2" style={{ borderColor: C.borderSoft }}><span className="text-[12.5px]" style={{ color: C.faint }}>{label}</span><span className="text-right text-[13px] font-semibold" style={{ color: C.text }}>{value}</span></div>;
  return <div className="space-y-5">
    <Section title="Review Your SOS">
      <div className="mb-3 flex items-center justify-between"><span className="text-[13px] font-bold">Severity</span><span className="rounded-full px-2.5 py-1 text-[11px] font-bold" style={{ background: level.bg, color: level.color }}>{level.label}</span></div>
      {row("People Affected", form.peopleCount)}
      {row("Medical Assistance", form.medicalRequirement ? "Required" : "Not required")}
      {form.medicalRequirement && form.medicalNotes && row("Medical Notes", form.medicalNotes)}
      {row("Evacuation", form.evacuationRequired ? "Required" : "Not required")}
    </Section>
    <Section title="Location">
      {form.location ? <><div className="text-[13px]" style={{ color: C.text }}>Selected location</div><div className="mt-1 text-[11.5px]" style={{ color: C.faint }}>{form.location.lat}, {form.location.lng}</div></> : <div className="text-[13px]" style={{ color: C.critical }}>No location selected</div>}
    </Section>
    {form.image && <Section title="Photo"><img src={form.image} alt="SOS attachment" className="max-h-[180px] rounded-xl" style={{ border: `1px solid ${C.border}` }} /></Section>}
    <div className="flex gap-3">
      <button type="button" onClick={onEdit} disabled={submitting} className="flex-1 rounded-xl py-3.5 text-[14px] font-bold" style={{ background: C.bg, color: C.text, border: `1px solid ${C.border}` }}>Edit</button>
      <button type="button" onClick={onSubmit} disabled={submitting} className="flex flex-1 items-center justify-center gap-2 rounded-xl py-3.5 text-[14px] font-bold" style={{ background: C.brand, color: "#fff", opacity: submitting ? .75 : 1 }}>{submitting && <Loader2 size={16} className="animate-spin" />}{submitting ? "Creating SOS…" : "Submit SOS"}</button>
    </div>
  </div>;
}

function Details({ sos, onBack }: { sos: SOSRequest; onBack: () => void }) {
  const level = LEVELS.find(l => l.key === sos.level)!;
  return <div className="space-y-5">
    <button onClick={onBack} className="flex items-center gap-1.5 text-[13px] font-semibold" style={{ color: C.muted }}><ArrowLeft size={15}/> Back to My SOS</button>
    <Section title={`SOS #${sos.id}`}>
      <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
        <div className="text-[20px] font-extrabold">{level.label}</div>
        <div className="flex gap-2"><span className="rounded-full px-2.5 py-1 text-[11px] font-bold" style={{ background: level.bg, color: level.color }}>{level.label}</span><span className="rounded-full px-2.5 py-1 text-[11px] font-bold" style={{ background: C.brandDim, color: C.brand }}>{sos.status}</span></div>
      </div>
      <div className="text-[12.5px]" style={{ color: C.faint }}>{formatTime(sos.createdAt)}</div>
    </Section>
    <Section title="Incident Information">
      <div className="space-y-2 text-[13px]" style={{ color: C.text }}>
        <div className="flex justify-between"><span style={{color:C.faint}}>People affected</span><b>{sos.peopleCount}</b></div>
        <div className="flex justify-between"><span style={{color:C.faint}}>Medical assistance</span><b>{sos.medicalRequirement ? "Required" : "Not required"}</b></div>
        <div className="flex justify-between"><span style={{color:C.faint}}>Evacuation</span><b>{sos.evacuationRequired ? "Required" : "Not required"}</b></div>
        {sos.medicalNotes && <div className="border-t pt-2" style={{borderColor:C.borderSoft}}><span style={{color:C.faint}}>Medical notes</span><div className="mt-1">{sos.medicalNotes}</div></div>}
      </div>
    </Section>
    <Section title="Response Update">
      <div className="rounded-xl p-4" style={{background:C.brandDim,border:`1px solid ${C.border}`}}>
        <div className="text-[13px] font-bold" style={{color:C.text}}>
          {{
            PENDING: "SOS received — waiting for a rescue team to accept the request.",
            ASSIGNED: "A rescue team has accepted your SOS.",
            EN_ROUTE: "Your assigned rescue team is on the way.",
            ON_SCENE: "Your rescue team has arrived at the incident.",
            RESOLVED: "Assistance completed — the rescue team marked this SOS as resolved.",
          }[sos.status]}
        </div>
        {sos.assignedRescueTeamName && (
          <div className="mt-2 text-[12px]" style={{color:C.muted}}>
            Responder: <span className="font-semibold" style={{color:C.text}}>{sos.assignedRescueTeamName}</span>
            {sos.assignedTeamNumber ? ` · Team ${sos.assignedTeamNumber}` : ""}
          </div>
        )}
        <div className="mt-2 text-[11px]" style={{color:C.faint}}>
          Last updated {formatTime(sos.updatedAt)}
        </div>
      </div>
    </Section>
    <Section title="Response Timeline">
      <div className="space-y-3">
        {["PENDING","ASSIGNED","EN_ROUTE","ON_SCENE","RESOLVED"].map((s, i) => {
          const order = ["PENDING","ASSIGNED","EN_ROUTE","ON_SCENE","RESOLVED"];
          const done = order.indexOf(sos.status) >= i;
          return <div key={s} className="flex items-center gap-3"><div className="flex h-6 w-6 items-center justify-center rounded-full" style={{background:done?C.brand:C.borderSoft}}>{done && <Check size={13} color="#fff" strokeWidth={3}/>}</div><span className="text-[13px] font-semibold" style={{color:done?C.text:C.faint}}>{s.replace("_"," ")}</span></div>;
        })}
      </div>
    </Section>
  </div>;
}

function MySOS({ items, loading, error, onRefresh, onOpen, onNew }: { items: SOSRequest[]; loading: boolean; error: string | null; onRefresh: () => void; onOpen: (s: SOSRequest) => void; onNew: () => void }) {
  return <div>
    <div className="mb-6 flex items-center justify-between gap-3"><div><h1 className="text-[20px] font-extrabold">My SOS</h1><p className="mt-1 text-[13px]" style={{color:C.muted}}>Incidents you've reported</p></div><button onClick={onNew} className="flex items-center gap-1.5 rounded-xl px-3.5 py-2.5 text-[12.5px] font-bold" style={{background:C.brand,color:"#fff"}}><PlusCircle size={15}/> New SOS</button></div>
    {loading && <div className="flex justify-center gap-2 py-16 text-[13px]" style={{color:C.faint}}><Loader2 size={18} className="animate-spin"/> Loading your SOS…</div>}
    {!loading && error && <div className="rounded-2xl p-8 text-center" style={{background:C.panel,border:`1px solid ${C.border}`}}><p className="text-[13px] font-semibold" style={{color:C.critical}}>{error}</p><button onClick={onRefresh} className="mt-2 text-[12.5px] font-semibold" style={{color:C.brand}}>Try again</button></div>}
    {!loading && !error && items.length===0 && <div className="rounded-2xl p-12 text-center" style={{background:C.panel,border:`1px solid ${C.border}`}}><LifeBuoy size={28} color={C.faint} className="mx-auto mb-3"/><p className="text-[13.5px] font-semibold">You haven't created any SOS yet.</p><p className="mt-1 text-[12.5px]" style={{color:C.faint}}>If you need help, tap "New SOS" above.</p></div>}
    {!loading && !error && items.length>0 && <div className="space-y-3">{items.map(s => {const l=LEVELS.find(x=>x.key===s.level)!; return <button key={s.id} onClick={()=>onOpen(s)} className="flex w-full items-center gap-3 rounded-2xl p-4 text-left" style={{background:C.panel,border:`1px solid ${C.border}`}}><div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl" style={{background:l.bg}}><LifeBuoy size={17} color={l.color}/></div><div className="min-w-0 flex-1"><div className="flex flex-wrap items-center gap-2"><span className="text-[13.5px] font-bold">{s.id}</span><span className="rounded-md px-1.5 py-0.5 text-[10.5px] font-bold" style={{background:l.bg,color:l.color}}>{l.label}</span></div><div className="mt-0.5 text-[12.5px]" style={{color:C.muted}}>{s.peopleCount} {s.peopleCount===1?"person":"people"} · {s.medicalRequirement?"Medical assistance":"General assistance"}</div><div className="mt-0.5 text-[11px]" style={{color:C.faint}}>{formatTime(s.createdAt)}</div></div><div className="flex shrink-0 items-center gap-1 text-right"><span className="text-[11px] font-semibold" style={{color:C.brand}}>{s.status}</span><ChevronRight size={15} color={C.faint}/></div></button>})}</div>}
  </div>;
}

export function SOSPage() {
  const [tab, setTab] = useState<"create"|"my">("create");
  const [step, setStep] = useState<"form"|"review"|"success">("form");
  const [form, setForm] = useState<FormState>(emptyForm);
  const [created, setCreated] = useState<SOSRequest | null>(null);
  const [items, setItems] = useState<SOSRequest[]>([]);
  const [loadingMine, setLoadingMine] = useState(false);
  const [mineError, setMineError] = useState<string | null>(null);
  const [detail, setDetail] = useState<SOSRequest | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState("");

  const { submitSOS, resetDelivery, selectLevel } = useSOSStore();

  const loadMine = async () => {
    setLoadingMine(true); setMineError(null);
    const r = await sosApi.getMySOSRequests();
    if (r.success && r.data) setItems(r.data); else setMineError(r.error?.message ?? "Unable to load your SOS records.");
    setLoadingMine(false);
  };

  useEffect(() => {
    if (tab !== "my") return;
    void loadMine();
    const timer = window.setInterval(() => void loadMine(), 10000);
    return () => window.clearInterval(timer);
  }, [tab]);
  useEffect(() => {
    if (!detail) return;
    let active = true;
    const refreshDetail = async () => {
      const response = await sosApi.getMySOSRequests();
      if (!active || !response.success || !response.data) return;
      const current = response.data.find((item) => item.id === detail.id);
      if (current) {
        setDetail(current);
        setItems(response.data);
      }
    };
    const timer = window.setInterval(() => void refreshDetail(), 10000);
    return () => {
      active = false;
      window.clearInterval(timer);
    };
  }, [detail?.id]);

  const level = useMemo(() => LEVELS.find(l => l.key === form.level) ?? null, [form.level]);

  const continueToReview = () => {
    if (!form.level || Number(form.peopleCount) < 1) { setSubmitError("Select a severity level and enter at least 1 affected person."); return; }
    setSubmitError(""); setStep("review");
  };

  const submit = async () => {
    if (!form.level) return;
    setSubmitting(true); setSubmitError("");
    selectLevel(form.level);
    await submitSOS({
      peopleCount: Number(form.peopleCount),
      medicalRequirement: form.medicalRequirement,
      medicalNotes: form.medicalRequirement ? form.medicalNotes.trim() || undefined : undefined,
      evacuationRequired: form.evacuationRequired,
      ...(form.location ? {lat:form.location.lat,lng:form.location.lng,locationAccuracyMeters:form.location.accuracyMeters,locationCapturedAt:new Date().toISOString()} : {}),
    });
    setSubmitting(false);
    const state = useSOSStore.getState();
    if (state.deliveryStatus === "SENT" && state.acknowledgedRequest) {
      setCreated(state.acknowledgedRequest); setStep("success");
      setItems(prev => [state.acknowledgedRequest!, ...prev]);
    } else setSubmitError(state.deliveryError ?? "Unable to create SOS. Please try again.");
  };

  const startNew = () => { setForm(emptyForm); setCreated(null); setSubmitError(""); resetDelivery(); setStep("form"); setDetail(null); setTab("create"); };

  if (detail) return <Layout withSidebar><div className="mx-auto max-w-2xl px-4 py-6"><Details sos={detail} onBack={()=>setDetail(null)} /></div></Layout>;

  return <Layout withSidebar>
    <div className="min-h-[700px]" style={{background:C.bg}}>
      <div className="mx-auto max-w-2xl px-4 pt-6">
        <div className="flex items-center gap-2">
          <button onClick={()=>{setTab("create");setStep("form")}} className="flex items-center gap-1.5 rounded-full px-4 py-2.5 text-[13px] font-semibold" style={{background:tab==="create"?C.brand:C.panel,color:tab==="create"?"#fff":C.muted,border:`1px solid ${tab==="create"?C.brand:C.border}`}}><PlusCircle size={14}/> Create SOS</button>
          <button onClick={()=>{setTab("my");setStep("form")}} className="flex items-center gap-1.5 rounded-full px-4 py-2.5 text-[13px] font-semibold" style={{background:tab==="my"?C.brand:C.panel,color:tab==="my"?"#fff":C.muted,border:`1px solid ${tab==="my"?C.brand:C.border}`}}><ListChecks size={14}/> My SOS</button>
        </div>

        {tab === "my" ? <MySOS items={items} loading={loadingMine} error={mineError} onRefresh={()=>void loadMine()} onOpen={setDetail} onNew={startNew}/> : (
          <>
            <div className="mb-6 mt-6">
              <h1 className="text-[20px] font-extrabold">{step==="success"?"SOS Submitted":"Create SOS"}</h1>
              {step!=="success" && <p className="mt-1 text-[13px]" style={{color:C.muted}}>Fill in the details below so responders can prioritize your request.</p>}
            </div>

            {submitError && <div className="mb-4 flex items-center gap-2 rounded-xl px-4 py-3 text-[12.5px] font-medium" style={{background:C.criticalDim,color:C.critical}}><AlertCircle size={15}/>{submitError}</div>}

            {step==="form" && <div className="space-y-6">
              <Section title="Emergency Severity"><LevelPicker value={form.level} onChange={v=>setForm({...form,level:v})}/></Section>
              <Section title="People Information">
                <label className="block text-[12px] font-semibold" style={{color:C.muted}}>People Affected</label>
                <input type="number" min="1" value={form.peopleCount} onChange={e=>setForm({...form,peopleCount:e.target.value})} className="mt-1 w-full rounded-xl px-3 py-2.5 text-[13px] outline-none" style={{border:`1px solid ${C.border}`,color:C.text,background:C.bg}}/>
              </Section>
              <Section title="Location">
                <p className="mb-3 text-[12px]" style={{color:C.faint}}>Optional — responders can still receive your SOS without location.</p>
                <LocationPicker value={form.location} onChange={location=>setForm({...form,location})}/>
              </Section>
              <Section title="Immediate Requirements">
                <div className="flex flex-wrap gap-2">
                  <button type="button" onClick={()=>setForm({...form,medicalRequirement:!form.medicalRequirement})} className="rounded-full px-3.5 py-2 text-[12.5px] font-semibold" style={{background:form.medicalRequirement?C.brand:C.bg,color:form.medicalRequirement?"#fff":C.muted,border:`1px solid ${form.medicalRequirement?C.brand:C.border}`}}>Medical Assistance</button>
                  <button type="button" onClick={()=>setForm({...form,evacuationRequired:!form.evacuationRequired})} className="rounded-full px-3.5 py-2 text-[12.5px] font-semibold" style={{background:form.evacuationRequired?C.brand:C.bg,color:form.evacuationRequired?"#fff":C.muted,border:`1px solid ${form.evacuationRequired?C.brand:C.border}`}}>Rescue / Evacuation</button>
                </div>
                {form.medicalRequirement && <textarea value={form.medicalNotes} onChange={e=>setForm({...form,medicalNotes:e.target.value})} placeholder="Anything responders should know…" className="mt-4 min-h-[80px] w-full rounded-xl p-3 text-[13px] outline-none" style={{border:`1px solid ${C.border}`,background:C.bg}}/>}
              </Section>
              <Section title="Photo (optional)">
                {form.image ? <div className="relative inline-block"><img src={form.image} alt="SOS attachment preview" className="max-h-[160px] rounded-xl" style={{border:`1px solid ${C.border}`}}/><button onClick={()=>setForm({...form,image:null})} className="absolute -right-2 -top-2 flex h-7 w-7 items-center justify-center rounded-full" style={{background:C.critical}}><X size={14} color="#fff"/></button></div> :
                <label className="flex cursor-pointer flex-col items-center justify-center gap-2 rounded-xl py-8" style={{background:C.bg,border:`1px dashed ${C.border}`}}><ImageIcon size={20} color={C.faint}/><span className="text-[12.5px]" style={{color:C.muted}}>Tap to add a photo</span><input type="file" accept="image/*" className="hidden" onChange={e=>{const f=e.target.files?.[0];if(f){const r=new FileReader();r.onload=()=>setForm({...form,image:String(r.result)});r.readAsDataURL(f)}}}/></label>}
              </Section>
              <button onClick={continueToReview} className="w-full rounded-xl py-3.5 text-[14px] font-bold" style={{background:C.brand,color:"#fff"}}>Continue to Review</button>
            </div>}

            {step==="review" && <Review form={form} onEdit={()=>setStep("form")} onSubmit={()=>void submit()} submitting={submitting}/>}
            {step==="success" && created && <div className="rounded-2xl p-8 text-center" style={{background:C.panel,border:`1px solid ${C.border}`}}>
              <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-full" style={{background:C.successDim}}><CheckCircle2 size={30} color={C.success}/></div>
              <h2 className="mb-1 text-[18px] font-extrabold">SOS Created</h2>
              <p className="mb-5 text-[13px]" style={{color:C.muted}}>Your emergency request has been recorded. Help will be dispatched based on priority.</p>
              <div className="mb-2 text-[20px] font-extrabold">SOS #{created.id}</div>
              <span className="mb-2 inline-block rounded-full px-3 py-1.5 text-[12px] font-bold" style={{background:level?.bg,color:level?.color}}>{level?.label}</span>
              <div className="mb-6 text-[12.5px]" style={{color:C.faint}}>Status: <span className="font-semibold" style={{color:C.text}}>{created.status}</span></div>
              <div className="flex gap-3"><button onClick={()=>setDetail(created)} className="flex-1 rounded-xl py-3.5 text-[14px] font-bold" style={{background:C.brand,color:"#fff"}}>View SOS Details</button><button onClick={startNew} className="flex-1 rounded-xl py-3.5 text-[14px] font-bold" style={{background:C.bg,color:C.text,border:`1px solid ${C.border}`}}>New SOS</button></div>
            </div>}
          </>
        )}
      </div>
    </div>
  </Layout>;
}
