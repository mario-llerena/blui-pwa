/**
 * blui. · Portal del paciente — Prototipo PWA Mobile-First
 * TechSinergy · Piloto Medical Care Solutions
 *
 * Archivo único React + Tailwind + lucide-react.
 * - Todos los datos están en `mockData` (reemplazables por la API real).
 * - Estado global con useReducer + Context: citas, deudas, boletas, recordatorios.
 * - La instalación (PWA) y el modo offline están SIMULADOS (no hay service worker aquí).
 * - Sin localStorage ni fetch: todo vive en memoria.
 */
import React, { createContext, useContext, useEffect, useMemo, useReducer, useRef, useState } from "react";
import {
  Home, Stethoscope, HeartPulse, CreditCard, User, Bell, MapPin, ChevronDown, ChevronRight, ChevronLeft,
  Calendar, CalendarCheck, Clock, Video, QrCode, ScanLine, FlaskConical, Pill, FileText, Wallet, Landmark,
  Check, CheckCircle2, X, Download, Smartphone, WifiOff, Camera, Mic, Activity, Receipt, MessageSquare,
  HelpCircle, LogOut, ShieldCheck, Plus, AlarmClock, Loader2, Share, MoreVertical, PlusSquare, AlertCircle,
  Building2, ClipboardList, Wifi, Info, Search,
} from "lucide-react";

/* ------------------------------------------------------------------ */
/* 1. DATOS SIMULADOS (todo lo del PDF + valores de ejemplo marcados)  */
/* ------------------------------------------------------------------ */
export const mockData = {
  today: { label: "Martes, 8 de diciembre de 2026", day: 8 },
  sedes: ["Independencia", "San Miguel"],
  patient: {
    name: "Ana Ramos", initials: "AR", age: 34, hc: "HC-DEMO-001", doc: "DEMO-001",
    birth: "18/05/1992", email: "ana@example.test", sede: "Independencia",
    diagnosis: { name: "Hipertensión arterial", status: "En seguimiento", date: "01 dic. 2026" },
    allergies: "Sin alergias registradas", coverage: "Particular",
  },
  specialties: [
    { id: "mg", name: "Medicina general", desc: "Consulta y seguimiento", price: 80 },
    { id: "card", name: "Cardiología", desc: "Evaluación cardiovascular", price: 120 },
    { id: "neumo", name: "Neumología", desc: "Evaluación respiratoria", price: 110, example: true },
  ],
  doctors: [
    { id: "d1", name: "Dr. Diego Salazar", spec: "mg", sede: "Independencia", modes: ["Presencial", "Virtual"] },
    { id: "d4", name: "Dra. Carmen Ríos", spec: "mg", sede: "San Miguel", modes: ["Presencial"], example: true },
    { id: "d2", name: "Dra. Lucía Torres", spec: "card", sede: "San Miguel", modes: ["Virtual", "Presencial"] },
    { id: "d5", name: "Dr. Andrés Quispe", spec: "card", sede: "Independencia", modes: ["Presencial"], example: true },
    { id: "d3", name: "Dr. Martín Vega", spec: "neumo", sede: "Independencia", modes: ["Presencial", "Virtual"], example: true },
  ],
  // Diciembre 2026 empieza en martes. Días con agenda disponible (ejemplo):
  availableDays: [9, 10, 11, 15, 16, 17, 22, 23, 29, 30],
  slots: ["08:00", "08:30", "09:00", "09:30", "10:00", "10:30", "11:00", "11:30", "14:00", "14:30", "15:00", "15:30"],
  takenSlots: { 9: ["08:00", "09:30"], 10: ["08:30", "11:00", "14:30"], 11: ["10:00"], 15: ["08:00", "15:00"], 16: ["09:00"] },
  appointments: [
    { id: "a1", spec: "Medicina general", doctor: "Dr. Diego Salazar", day: 10, dateLabel: "10 dic.", time: "10:00", mode: "Presencial", sede: "Independencia", status: "Confirmada", price: 80, paid: false },
    { id: "a2", spec: "Cardiología", doctor: "Dra. Lucía Torres", day: 15, dateLabel: "15 dic.", time: "16:00", mode: "Virtual", sede: "San Miguel", status: "Solicitada", price: 120, paid: true, note: "Pago cubierto (ejemplo)" },
  ],
  pastAppointments: [
    { id: "p1", spec: "Medicina general", doctor: "Dr. Diego Salazar", dateLabel: "01 dic. 2026", status: "Completada", reason: "Control de presión arterial" },
  ],
  receipts: [
    { id: "B001-000011", concept: "Consulta general", date: "01 dic. 2026", amount: 80 },
  ],
  nextReceiptNumber: 12,
  labs: {
    name: "Hemograma completo", date: "02 dic. 2026", requestedBy: "Dr. Diego Salazar", sede: "Independencia",
    params: [
      { key: "hb", name: "Hemoglobina", unit: "g/dL", value: 13.8, display: "13.8", ref: "12.0–16.0", min: 12, max: 16,
        history: [{ d: "15 oct.", v: 12.9 }, { d: "10 nov.", v: 13.2 }, { d: "01 dic.", v: 13.5 }, { d: "02 dic.", v: 13.8 }] },
      { key: "leu", name: "Leucocitos", unit: "/µL", value: 7200, display: "7,200", ref: "4,000–11,000", min: 4000, max: 11000,
        history: [{ d: "15 oct.", v: 6800 }, { d: "10 nov.", v: 7500 }, { d: "01 dic.", v: 7000 }, { d: "02 dic.", v: 7200 }] },
      { key: "plq", name: "Plaquetas", unit: "/µL", value: 282000, display: "282,000", ref: "150,000–450,000", min: 150000, max: 450000,
        history: [{ d: "15 oct.", v: 265000 }, { d: "10 nov.", v: 270000 }, { d: "01 dic.", v: 276000 }, { d: "02 dic.", v: 282000 }] },
    ],
  },
  imaging: [{ name: "Radiografía de tórax", date: "03 dic. 2026", status: "Publicado" }],
  prescriptions: [
    { id: "rx1", drug: "Losartán", dose: "50 mg", freq: "Cada 24 h", duration: "Según receta", doctor: "Dr. Diego Salazar", date: "01 dic. 2026", time: "08:00" },
  ],
  followUp: { name: "Control de presión arterial", next: "22 dic. 2026", doctor: "Dr. Diego Salazar" },
  documents: [
    { name: "Informe de consulta", date: "01 dic. 2026", type: "Informe médico" },
    { name: "Hemograma completo", date: "02 dic. 2026", type: "Laboratorio" },
    { name: "Radiografía de tórax", date: "03 dic. 2026", type: "Imagenología" },
    { name: "Receta médica", date: "01 dic. 2026", type: "Prescripción" },
  ],
  notifications: [
    { id: "n1", title: "Confirmación de cita", sub: "8 dic. 2026 · Medicina general", unread: true },
    { id: "n2", title: "Nuevo resultado disponible", sub: "2 dic. 2026 · Hemograma completo", unread: true },
    { id: "n3", title: "Próximo control", sub: "22 dic. 2026 · Plan de seguimiento", unread: false },
  ],
  messages: [
    { from: "Medical Care", text: "Hola, Ana. Tu cita con el Dr. Diego Salazar del 10 de diciembre a las 10:00 ha sido confirmada.", time: "8 dic. · 09:24" },
  ],
};

const DOW = ["Lun", "Mar", "Mié", "Jue", "Vie", "Sáb", "Dom"];
const DEC_OFFSET = 1; // 1 dic 2026 = martes → 1 celda vacía (semana inicia lunes)
const DAY_NAMES = ["lunes", "martes", "miércoles", "jueves", "viernes", "sábado", "domingo"];
const money = (n) => `S/ ${Number(n).toFixed(2)}`;
const dayName = (d) => DAY_NAMES[(d - 1 + DEC_OFFSET) % 7];

/* ------------------------------------------------------------------ */
/* 2. ESTADO GLOBAL                                                    */
/* ------------------------------------------------------------------ */
const initialState = {
  online: true,
  installed: false,
  sede: mockData.patient.sede,
  appointments: mockData.appointments,
  receipts: mockData.receipts,
  nextReceipt: mockData.nextReceiptNumber,
  notifications: mockData.notifications,
  reminders: { rx1: false },
  checkedIn: {},
  messages: mockData.messages,
  toast: null,
};

function reducer(s, a) {
  switch (a.type) {
    case "TOGGLE_ONLINE": return { ...s, online: !s.online, toast: s.online ? "Sin conexión: se muestran datos guardados" : "Conexión restablecida" };
    case "INSTALL": return { ...s, installed: true, toast: "blui. se agregó a tu pantalla de inicio" };
    case "SET_SEDE": return { ...s, sede: a.sede, toast: `Sede cambiada a ${a.sede}` };
    case "BOOK": return {
      ...s, appointments: [...s.appointments, a.appt],
      notifications: [{ id: "n" + Date.now(), title: "Reserva confirmada", sub: `${a.appt.dateLabel} · ${a.appt.spec}`, unread: true }, ...s.notifications],
    };
    case "PAY": {
      const num = `B001-${String(s.nextReceipt).padStart(6, "0")}`;
      const appt = s.appointments.find((x) => x.id === a.id);
      return {
        ...s,
        appointments: s.appointments.map((x) => (x.id === a.id ? { ...x, paid: true, receipt: num, method: a.method } : x)),
        receipts: [{ id: num, concept: appt.spec === "Medicina general" ? "Consulta general" : `Consulta ${appt.spec.toLowerCase()}`, date: "8 dic. 2026", amount: appt.price, method: a.method }, ...s.receipts],
        nextReceipt: s.nextReceipt + 1,
        notifications: [{ id: "n" + Date.now(), title: "Pago recibido", sub: `Boleta ${num} · ${money(appt.price)}`, unread: true }, ...s.notifications],
      };
    }
    case "CANCEL": return { ...s, appointments: s.appointments.filter((x) => x.id !== a.id), toast: "Cita cancelada" };
    case "RESCHEDULE": return { ...s, appointments: s.appointments.map((x) => (x.id === a.id ? { ...x, day: a.day, dateLabel: `${a.day} dic.`, time: a.time } : x)), toast: "Cita reprogramada" };
    case "CHECKIN": return { ...s, checkedIn: { ...s.checkedIn, [a.id]: true } };
    case "TOGGLE_REMINDER": return { ...s, reminders: { ...s.reminders, [a.id]: !s.reminders[a.id] }, toast: !s.reminders[a.id] ? "Recordatorio activado · todos los días 08:00" : "Recordatorio desactivado" };
    case "READ_ALL": return { ...s, notifications: s.notifications.map((n) => ({ ...n, unread: false })) };
    case "SEND_MSG": return { ...s, messages: [...s.messages, { from: "me", text: a.text, time: "Ahora" }] };
    case "TOAST": return { ...s, toast: a.text };
    case "CLEAR_TOAST": return { ...s, toast: null };
    case "RESET": return { ...initialState, toast: "Demo reiniciada" };
    default: return s;
  }
}

const Ctx = createContext(null);
const useApp = () => useContext(Ctx);

/* ------------------------------------------------------------------ */
/* 3. COMPONENTES BASE                                                 */
/* ------------------------------------------------------------------ */
const Card = ({ className = "", children, ...p }) => (
  <div className={`rounded-3xl bg-white/90 shadow-[0_8px_30px_-12px_rgba(0,80,180,0.25)] ring-1 ring-sky-100 ${className}`} {...p}>{children}</div>
);

const tones = {
  green: "bg-emerald-50 text-emerald-700 ring-emerald-200",
  amber: "bg-amber-50 text-amber-700 ring-amber-200",
  blue: "bg-sky-50 text-sky-700 ring-sky-200",
  gray: "bg-slate-100 text-slate-600 ring-slate-200",
  red: "bg-rose-50 text-rose-700 ring-rose-200",
};
const Badge = ({ tone = "blue", children }) => (
  <span className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-[12px] font-semibold ring-1 ${tones[tone]}`}>{children}</span>
);

const Btn = ({ variant = "primary", className = "", children, disabled, ...p }) => {
  const v = {
    primary: "bg-brand text-white shadow-lg shadow-blue-500/25 active:bg-blue-700 disabled:bg-slate-300 disabled:shadow-none",
    soft: "bg-sky-50 text-brand ring-1 ring-sky-200 active:bg-sky-100 disabled:text-slate-400",
    ghost: "text-brand active:bg-sky-50",
    danger: "bg-rose-50 text-rose-700 ring-1 ring-rose-200",
  }[variant];
  return (
    <button disabled={disabled} className={`inline-flex min-h-[44px] items-center justify-center gap-2 rounded-2xl px-4 text-[15px] font-semibold transition focus:outline-none focus-visible:ring-4 focus-visible:ring-blue-300 disabled:cursor-not-allowed ${v} ${className}`} {...p}>
      {children}
    </button>
  );
};

const IconBubble = ({ icon: I, tone = "blue" }) => {
  const c = { blue: "bg-sky-100 text-brand", green: "bg-emerald-100 text-emerald-700", amber: "bg-amber-100 text-amber-700", violet: "bg-indigo-100 text-indigo-700", rose: "bg-rose-100 text-rose-700" }[tone];
  return <span className={`grid h-11 w-11 shrink-0 place-items-center rounded-2xl ${c}`}><I size={20} aria-hidden /></span>;
};

const ListRow = ({ icon, tone, title, sub, right, onClick }) => {
  const Tag = onClick ? "button" : "div";
  return (
    <Tag onClick={onClick} className="flex w-full min-h-[56px] items-center gap-3 rounded-2xl px-2 py-2 text-left transition active:bg-sky-50 focus:outline-none focus-visible:ring-4 focus-visible:ring-blue-200">
      {icon && <IconBubble icon={icon} tone={tone} />}
      <span className="min-w-0 flex-1">
        <span className="block truncate text-[15px] font-semibold text-slate-900">{title}</span>
        {sub && <span className="block text-[13px] text-slate-500">{sub}</span>}
      </span>
      {right ?? (onClick && <ChevronRight size={18} className="text-slate-400" aria-hidden />)}
    </Tag>
  );
};

const SectionTitle = ({ children, action }) => (
  <div className="mb-2 mt-5 flex items-center justify-between px-1">
    <h2 className="text-[17px] font-bold text-slate-900">{children}</h2>
    {action}
  </div>
);

const ScreenHeader = ({ title, sub, onBack }) => (
  <div className="mb-3 flex items-start gap-2">
    {onBack && (
      <button onClick={onBack} aria-label="Volver" className="-ml-2 grid h-11 w-11 shrink-0 place-items-center rounded-full text-slate-700 active:bg-sky-100 focus-visible:ring-4 focus-visible:ring-blue-200 focus:outline-none">
        <ChevronLeft size={24} />
      </button>
    )}
    <div className="pt-1">
      <h1 className="text-[24px] font-extrabold leading-tight tracking-tight text-slate-900">{title}</h1>
      {sub && <p className="text-[14px] text-slate-500">{sub}</p>}
    </div>
  </div>
);

const Sheet = ({ open, onClose, title, children }) => {
  if (!open) return null;
  return (
    <div className="absolute inset-0 z-50 flex items-end bg-slate-900/40 anim-fade" onClick={onClose} role="dialog" aria-modal="true" aria-label={title}>
      <div className="max-h-[88%] w-full overflow-y-auto rounded-t-[28px] bg-white p-5 pb-8 anim-up" onClick={(e) => e.stopPropagation()}>
        <div className="mx-auto mb-3 h-1.5 w-10 rounded-full bg-slate-200" />
        <div className="mb-3 flex items-center justify-between">
          <h2 className="text-[19px] font-bold text-slate-900">{title}</h2>
          <button onClick={onClose} aria-label="Cerrar" className="grid h-11 w-11 place-items-center rounded-full text-slate-500 active:bg-slate-100"><X size={20} /></button>
        </div>
        {children}
      </div>
    </div>
  );
};

const OfflineGuard = ({ children }) => {
  const { state } = useApp();
  if (state.online) return children;
  return (
    <div className="flex items-start gap-2 rounded-2xl bg-amber-50 p-3 text-[13px] text-amber-800 ring-1 ring-amber-200">
      <WifiOff size={18} className="mt-0.5 shrink-0" aria-hidden />
      <span>Esta acción necesita conexión. Se habilitará cuando vuelvas a estar en línea.</span>
    </div>
  );
};

const Stepper = ({ step }) => {
  const labels = ["Especialidad", "Profesional", "Fecha y hora", "Confirmación"];
  return (
    <ol className="mb-4 flex items-center gap-1.5" aria-label="Pasos de la reserva">
      {labels.map((l, i) => (
        <li key={l} className="flex flex-1 flex-col items-center gap-1" aria-current={i + 1 === step ? "step" : undefined}>
          <span className={`h-1.5 w-full rounded-full ${i + 1 <= step ? "bg-brand" : "bg-sky-100"}`} />
          <span className={`text-[11px] font-semibold ${i + 1 === step ? "text-brand" : "text-slate-400"}`}>{l}</span>
        </li>
      ))}
    </ol>
  );
};

/* Calendario de diciembre 2026 */
const MonthCalendar = ({ selected, onSelect, marked = [], available }) => {
  const cells = [...Array(DEC_OFFSET).fill(null), ...Array.from({ length: 31 }, (_, i) => i + 1)];
  return (
    <div>
      <div className="mb-2 flex items-center justify-between">
        <button className="grid h-11 w-11 place-items-center rounded-full text-slate-300" aria-label="Mes anterior" disabled><ChevronLeft size={18} /></button>
        <p className="text-[15px] font-bold text-slate-800">Diciembre de 2026</p>
        <button className="grid h-11 w-11 place-items-center rounded-full text-slate-300" aria-label="Mes siguiente" disabled><ChevronRight size={18} /></button>
      </div>
      <div className="grid grid-cols-7 gap-1 text-center">
        {DOW.map((d) => <span key={d} className="pb-1 text-[11px] font-semibold text-slate-400">{d}</span>)}
        {cells.map((d, i) => {
          if (!d) return <span key={"e" + i} />;
          const isAvail = available ? available.includes(d) && d > mockData.today.day : true;
          const isSel = selected === d;
          const isMarked = marked.includes(d);
          return (
            <button key={d} disabled={!isAvail} onClick={() => onSelect?.(d)} aria-label={`${d} de diciembre${isAvail ? ", disponible" : ""}`} aria-pressed={isSel}
              className={`relative mx-auto grid h-10 w-10 place-items-center rounded-xl text-[14px] font-semibold transition
                ${isSel ? "bg-brand text-white shadow-md shadow-blue-500/30" : isAvail && available ? "bg-sky-50 text-brand ring-1 ring-sky-200" : isAvail ? "text-slate-700" : "text-slate-300"}
                ${d === mockData.today.day && !isSel ? "ring-2 ring-slate-300" : ""}`}>
              {d}
              {isMarked && !isSel && <span className="absolute bottom-1 h-1 w-1 rounded-full bg-brand" />}
            </button>
          );
        })}
      </div>
    </div>
  );
};

const SlotGrid = ({ day, value, onChange }) => {
  const taken = mockData.takenSlots[day] || [];
  return (
    <div className="grid grid-cols-3 gap-2" role="radiogroup" aria-label="Horarios disponibles">
      {mockData.slots.map((t) => {
        const isTaken = taken.includes(t);
        return (
          <button key={t} role="radio" aria-checked={value === t} disabled={isTaken} onClick={() => onChange(t)}
            className={`min-h-[44px] rounded-xl text-[14px] font-semibold transition ${value === t ? "bg-brand text-white shadow-md shadow-blue-500/30" : isTaken ? "bg-slate-50 text-slate-300 line-through" : "bg-white text-slate-700 ring-1 ring-sky-200 active:bg-sky-50"}`}>
            {t}
          </button>
        );
      })}
    </div>
  );
};

/* Gráfico SVG simple de evolución */
const TrendChart = ({ param }) => {
  const W = 320, H = 150, P = { l: 8, r: 8, t: 20, b: 26 };
  const vals = param.history.map((h) => h.v);
  const lo = Math.min(param.min, ...vals), hi = Math.max(param.max, ...vals);
  const pad = (hi - lo) * 0.08;
  const y = (v) => P.t + (1 - (v - (lo - pad)) / (hi - lo + 2 * pad)) * (H - P.t - P.b);
  const x = (i) => P.l + 14 + (i * (W - P.l - P.r - 28)) / (param.history.length - 1);
  const pts = param.history.map((h, i) => `${x(i)},${y(h.v)}`).join(" ");
  const fmt = (v) => (v >= 1000 ? v.toLocaleString("en-US") : v);
  return (
    <svg viewBox={`0 0 ${W} ${H}`} className="w-full" role="img" aria-label={`Evolución de ${param.name}: ${param.history.map((h) => `${h.d} ${fmt(h.v)}`).join(", ")}`}>
      <rect x={P.l} y={y(param.max)} width={W - P.l - P.r} height={y(param.min) - y(param.max)} rx="8" fill="#E6F4EA" />
      <text x={W - P.r - 4} y={y(param.max) + 13} textAnchor="end" fontSize="10" fill="#15803d">Rango de referencia</text>
      <polyline points={pts} fill="none" stroke="#0070F3" strokeWidth="3" strokeLinejoin="round" strokeLinecap="round" />
      {param.history.map((h, i) => (
        <g key={h.d}>
          <circle cx={x(i)} cy={y(h.v)} r={i === param.history.length - 1 ? 6 : 4} fill="#fff" stroke="#0070F3" strokeWidth="3" />
          <text x={x(i)} y={y(h.v) - 10} textAnchor="middle" fontSize="11" fontWeight="700" fill="#0f172a">{fmt(h.v)}</text>
          <text x={x(i)} y={H - 6} textAnchor="middle" fontSize="11" fill="#64748b">{h.d}</text>
        </g>
      ))}
    </svg>
  );
};

/* ------------------------------------------------------------------ */
/* 4. PANTALLAS                                                        */
/* ------------------------------------------------------------------ */

/* ---------- INICIO ---------- */
function HomeScreen({ nav }) {
  const { state } = useApp();
  const p = mockData.patient;
  const active = state.appointments;
  const next = [...active].sort((a, b) => a.day - b.day)[0];
  const debt = active.filter((a) => !a.paid).reduce((s, a) => s + a.price, 0);
  const firstDebt = active.find((a) => !a.paid);
  const quick = [
    { icon: CalendarCheck, label: "Reservar cita", go: () => nav.tab("citas", { screen: "book" }) },
    { icon: Video, label: "Telemedicina", go: () => nav.tab("citas", { screen: "tele" }) },
    { icon: QrCode, label: "Check-in", go: () => nav.tab("citas", { screen: "checkin", params: { id: "a1" } }) },
    { icon: FlaskConical, label: "Resultados", go: () => nav.tab("salud", { screen: "labs" }) },
    { icon: Pill, label: "Recetas", go: () => nav.tab("salud", { screen: "rx" }) },
    { icon: Receipt, label: "Boletas", go: () => nav.tab("pagos", { screen: "history" }) },
  ];
  return (
    <div>
      <p className="text-[13px] text-slate-500">{mockData.today.label}</p>
      <h1 className="text-[28px] font-extrabold tracking-tight text-slate-900">Hola, {p.name}</h1>

      {next ? (
        <Card className="relative mt-4 overflow-hidden bg-gradient-to-br from-brand to-sky-500 p-5 text-white ring-0">
          <div className="absolute -right-8 -top-8 h-36 w-36 rounded-full bg-white/10" aria-hidden />
          <div className="absolute -bottom-10 right-10 h-24 w-24 rounded-full bg-white/10" aria-hidden />
          <div className="flex items-center justify-between">
            <span className="text-[13px] font-semibold text-sky-100">Próxima cita</span>
            <span className="rounded-full bg-white/20 px-2.5 py-0.5 text-[12px] font-semibold">{next.status}</span>
          </div>
          <p className="mt-2 text-[22px] font-extrabold leading-tight">{next.spec}</p>
          <p className="text-[15px] text-sky-50">{next.doctor}</p>
          <div className="mt-3 flex flex-wrap gap-x-4 gap-y-1 text-[14px] font-medium">
            <span className="inline-flex items-center gap-1.5"><Calendar size={16} aria-hidden /> {next.dateLabel} · {next.time}</span>
            <span className="inline-flex items-center gap-1.5">{next.mode === "Virtual" ? <Video size={16} aria-hidden /> : <Building2 size={16} aria-hidden />} {next.mode}</span>
            <span className="inline-flex items-center gap-1.5"><MapPin size={16} aria-hidden /> {next.sede}</span>
          </div>
          <div className="mt-4 flex gap-2">
            <button onClick={() => nav.tab("citas", { screen: "detail", params: { id: next.id } })} className="min-h-[44px] flex-1 rounded-2xl bg-white text-[15px] font-bold text-brand active:bg-sky-50">Ver mi cita</button>
            <button onClick={() => nav.tab("citas", { screen: next.mode === "Virtual" ? "tele" : "checkin", params: { id: next.id } })} className="min-h-[44px] flex-1 rounded-2xl bg-white/15 text-[15px] font-bold text-white ring-1 ring-white/40 active:bg-white/25">
              {next.mode === "Virtual" ? "Sala virtual" : "Check-in"}
            </button>
          </div>
        </Card>
      ) : (
        <Card className="mt-4 p-5 text-center">
          <p className="font-semibold text-slate-700">No tienes citas próximas</p>
          <Btn className="mt-3" onClick={() => nav.tab("citas", { screen: "book" })}><Plus size={18} /> Reservar cita</Btn>
        </Card>
      )}

      <div className="mt-4 grid grid-cols-2 gap-3">
        {[
          { icon: CalendarCheck, label: "Citas activas", value: active.length, go: () => nav.tab("citas") },
          { icon: FlaskConical, label: "Resultados nuevos", value: 2, go: () => nav.tab("salud", { screen: "labs" }) },
          { icon: Pill, label: "Tratamiento activo", value: 1, go: () => nav.tab("salud", { screen: "rx" }) },
          debt > 0
            ? { icon: CreditCard, label: "Pago pendiente", value: `S/ ${debt}`, warn: true, go: () => nav.tab("pagos", { screen: "pay", params: { id: firstDebt.id } }) }
            : { icon: CheckCircle2, label: "Pagos", value: "Sin deuda", ok: true, go: () => nav.tab("pagos") },
        ].map((k) => (
          <button key={k.label} onClick={k.go} className="rounded-3xl bg-white/90 p-4 text-left shadow-[0_8px_30px_-12px_rgba(0,80,180,0.25)] ring-1 ring-sky-100 transition active:scale-[0.98]">
            <k.icon size={20} className={k.warn ? "text-amber-600" : k.ok ? "text-emerald-600" : "text-brand"} aria-hidden />
            <p className="mt-2 text-[13px] text-slate-500">{k.label}</p>
            <p className={`text-[24px] font-extrabold ${k.warn ? "text-amber-700" : k.ok ? "text-emerald-700" : "text-slate-900"}`}>{k.value}</p>
          </button>
        ))}
      </div>

      <SectionTitle>Accesos rápidos</SectionTitle>
      <div className="grid grid-cols-3 gap-3">
        {quick.map((q) => (
          <button key={q.label} onClick={q.go} className="flex min-h-[88px] flex-col items-center justify-center gap-2 rounded-3xl bg-white/90 p-2 text-center ring-1 ring-sky-100 transition active:scale-[0.97]">
            <span className="grid h-11 w-11 place-items-center rounded-2xl bg-sky-100 text-brand"><q.icon size={20} aria-hidden /></span>
            <span className="text-[13px] font-semibold leading-tight text-slate-700">{q.label}</span>
          </button>
        ))}
      </div>

      <SectionTitle>Actividad reciente</SectionTitle>
      <Card className="p-2">
        <ListRow icon={FlaskConical} title="Hemograma completo" sub="Publicado el 2 de diciembre" right={<Badge tone="green">Publicado</Badge>} onClick={() => nav.tab("salud", { screen: "labs" })} />
        <ListRow icon={CalendarCheck} title="Confirmación de cita" sub="Medical Care · 8 de diciembre" right={<Badge>Nuevo</Badge>} onClick={() => nav.tab("citas", { screen: "detail", params: { id: "a1" } })} />
      </Card>
    </div>
  );
}

/* ---------- CITAS ---------- */
function CitasScreen({ nav }) {
  const { state } = useApp();
  const [tab, setTab] = useState("prox");
  return (
    <div>
      <ScreenHeader title="Mis citas" sub="Consulta, confirma o modifica tus atenciones." />
      <Btn className="w-full" onClick={() => nav.go("book")}><Plus size={18} /> Reservar nueva cita</Btn>
      <div className="mt-3 grid grid-cols-2 gap-3">
        <button onClick={() => nav.go("tele")} className="flex items-center gap-3 rounded-3xl bg-white/90 p-3 text-left ring-1 ring-sky-100 active:bg-sky-50">
          <IconBubble icon={Video} tone="violet" /><span className="text-[14px] font-semibold text-slate-800">Telemedicina</span>
        </button>
        <button onClick={() => nav.go("checkin", { id: "a1" })} className="flex items-center gap-3 rounded-3xl bg-white/90 p-3 text-left ring-1 ring-sky-100 active:bg-sky-50">
          <IconBubble icon={QrCode} tone="green" /><span className="text-[14px] font-semibold text-slate-800">Check-in digital</span>
        </button>
      </div>

      <div className="mt-5 flex rounded-2xl bg-sky-100/70 p-1" role="tablist">
        {[["prox", `Próximas (${state.appointments.length})`], ["ant", "Anteriores"], ["cal", "Calendario"]].map(([k, l]) => (
          <button key={k} role="tab" aria-selected={tab === k} onClick={() => setTab(k)} className={`min-h-[40px] flex-1 rounded-xl text-[13px] font-semibold transition ${tab === k ? "bg-white text-brand shadow" : "text-slate-600"}`}>{l}</button>
        ))}
      </div>

      <div className="mt-3 space-y-3 anim-fade" key={tab}>
        {tab === "prox" && (state.appointments.length ? [...state.appointments].sort((a, b) => a.day - b.day).map((a) => (
          <Card key={a.id} className="p-4">
            <div className="flex items-start gap-3">
              <IconBubble icon={a.mode === "Virtual" ? Video : Stethoscope} tone={a.mode === "Virtual" ? "violet" : "blue"} />
              <div className="min-w-0 flex-1">
                <div className="flex items-center justify-between gap-2">
                  <p className="truncate text-[16px] font-bold text-slate-900">{a.spec}</p>
                  <Badge tone={a.status === "Confirmada" ? "green" : "amber"}>{a.status}</Badge>
                </div>
                <p className="text-[14px] text-slate-600">{a.dateLabel} · {a.time} · {a.doctor}</p>
                <p className="text-[13px] text-slate-500">{a.sede} · {a.mode}</p>
                {!a.paid && <p className="mt-1 text-[13px] font-semibold text-amber-700">Pago pendiente: {money(a.price)}</p>}
              </div>
            </div>
            <div className="mt-3 flex gap-2">
              <Btn variant="soft" className="flex-1" onClick={() => nav.go("detail", { id: a.id })}>Ver detalle</Btn>
              {!a.paid && <Btn className="flex-1" onClick={() => nav.tab("pagos", { screen: "pay", params: { id: a.id } })}>Pagar</Btn>}
            </div>
          </Card>
        )) : <Card className="p-6 text-center text-slate-500">No tienes citas próximas.</Card>)}
        {tab === "ant" && mockData.pastAppointments.map((a) => (
          <Card key={a.id} className="p-2">
            <ListRow icon={ClipboardList} tone="green" title={a.spec} sub={`${a.dateLabel} · ${a.doctor}`} right={<Badge tone="green">{a.status}</Badge>} onClick={() => nav.tab("salud", { screen: "hc" })} />
          </Card>
        ))}
        {tab === "cal" && (
          <Card className="p-4">
            <MonthCalendar selected={null} marked={state.appointments.map((a) => a.day)} />
            <div className="mt-3 space-y-1 text-[13px] text-slate-600">
              {state.appointments.map((a) => <p key={a.id}>• {a.dateLabel} — {a.spec} ({a.status})</p>)}
            </div>
          </Card>
        )}
      </div>
    </div>
  );
}

function AppointmentDetail({ nav, params }) {
  const { state, dispatch } = useApp();
  const a = state.appointments.find((x) => x.id === params.id);
  const [confirmCancel, setConfirmCancel] = useState(false);
  const [resched, setResched] = useState(false);
  const [rDay, setRDay] = useState(null);
  const [rTime, setRTime] = useState(null);
  if (!a) return <div><ScreenHeader title="Cita no encontrada" onBack={nav.back} /></div>;
  return (
    <div>
      <ScreenHeader title="Detalle de cita" sub={`Consulta ${a.mode.toLowerCase()}`} onBack={nav.back} />
      <Card className="p-4">
        <div className="flex items-center gap-3">
          <IconBubble icon={Stethoscope} />
          <div className="flex-1"><p className="text-[17px] font-bold">{a.spec}</p><p className="text-[14px] text-slate-600">{a.doctor}</p></div>
          <Badge tone={a.status === "Confirmada" ? "green" : "amber"}>{a.status}</Badge>
        </div>
        <dl className="mt-4 divide-y divide-sky-50 text-[14px]">
          {[["Fecha", `${dayName(a.day)} ${a.dateLabel} 2026`], ["Hora", a.time], ["Sede", a.sede], ["Modalidad", a.mode], ["Paciente", mockData.patient.name],
            ["Pago", a.paid ? (a.receipt ? `Pagado · ${a.receipt}` : a.note || "Pagado") : `${money(a.price)} pendiente`]].map(([k, v]) => (
            <div key={k} className="flex justify-between py-2.5"><dt className="text-slate-500">{k}</dt><dd className={`font-semibold ${k === "Pago" && !a.paid ? "text-amber-700" : "text-slate-800"}`}>{v}</dd></div>
          ))}
        </dl>
        <div className="mt-3 grid gap-2">
          {!a.paid && <Btn onClick={() => nav.tab("pagos", { screen: "pay", params: { id: a.id } })}><CreditCard size={18} /> Pagar ahora</Btn>}
          {a.mode === "Virtual" ? <Btn variant="soft" onClick={() => nav.go("tele")}><Video size={18} /> Preparar teleconsulta</Btn>
            : <Btn variant="soft" onClick={() => nav.go("checkin", { id: a.id })}><QrCode size={18} /> Check-in digital</Btn>}
          <div className="grid grid-cols-2 gap-2">
            <Btn variant="soft" disabled={!state.online} onClick={() => setResched(true)}>Reprogramar</Btn>
            <Btn variant="danger" disabled={!state.online} onClick={() => setConfirmCancel(true)}>Cancelar</Btn>
          </div>
          <OfflineGuard>{null}</OfflineGuard>
        </div>
      </Card>
      <SectionTitle>Antes de la atención</SectionTitle>
      <Card className="p-2">
        <ListRow icon={FileText} title="Documento de identidad" sub="Lleva tu documento de identificación" />
        <ListRow icon={Info} title="Indicaciones" sub="Llega 15 minutos antes de tu cita" />
      </Card>

      <Sheet open={confirmCancel} onClose={() => setConfirmCancel(false)} title="¿Cancelar esta cita?">
        <p className="text-[15px] text-slate-600">{a.spec} con {a.doctor}, {a.dateLabel} a las {a.time}. Esta acción liberará el horario.</p>
        <div className="mt-4 grid grid-cols-2 gap-2">
          <Btn variant="soft" onClick={() => setConfirmCancel(false)}>Volver</Btn>
          <Btn variant="danger" onClick={() => { dispatch({ type: "CANCEL", id: a.id }); nav.back(); }}>Sí, cancelar</Btn>
        </div>
      </Sheet>
      <Sheet open={resched} onClose={() => setResched(false)} title="Reprogramar cita">
        <MonthCalendar selected={rDay} onSelect={(d) => { setRDay(d); setRTime(null); }} available={mockData.availableDays} />
        {rDay && <div className="mt-4"><p className="mb-2 text-[14px] font-semibold text-slate-700">Horarios del {rDay} dic.</p><SlotGrid day={rDay} value={rTime} onChange={setRTime} /></div>}
        <p className="mt-3 text-[13px] text-slate-500">Cita actual: {a.dateLabel} · {a.time}{rDay && rTime ? ` → Nuevo: ${rDay} dic. · ${rTime}` : ""}</p>
        <Btn className="mt-3 w-full" disabled={!rDay || !rTime} onClick={() => { dispatch({ type: "RESCHEDULE", id: a.id, day: rDay, time: rTime }); setResched(false); }}>Confirmar cambio</Btn>
      </Sheet>
    </div>
  );
}

/* ---------- FLUJO DE RESERVA ---------- */
function BookingFlow({ nav }) {
  const { state, dispatch } = useApp();
  const [step, setStep] = useState(1);
  const [spec, setSpec] = useState(null);
  const [doctor, setDoctor] = useState(null);
  const [mode, setMode] = useState(null);
  const [day, setDay] = useState(null);
  const [time, setTime] = useState(null);
  const [reason, setReason] = useState("Control médico y revisión de resultados");
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);
  const [done, setDone] = useState(null);
  const sp = mockData.specialties.find((s) => s.id === spec);
  const doc = mockData.doctors.find((d) => d.id === doctor);
  const next = () => {
    setError("");
    if (step === 1 && !spec) return setError("Selecciona una especialidad para continuar.");
    if (step === 2 && (!doctor || !mode)) return setError("Elige un profesional y la modalidad de atención.");
    if (step === 3 && (!day || !time)) return setError(!day ? "Selecciona una fecha disponible." : "Selecciona un horario disponible.");
    setStep(step + 1);
  };
  const back = () => (step === 1 ? nav.back() : (setError(""), setStep(step - 1)));
  const confirm = () => {
    if (!state.online) return;
    setSaving(true);
    setTimeout(() => {
      const appt = { id: "a" + Date.now(), spec: sp.name, doctor: doc.name, day, dateLabel: `${day} dic.`, time, mode, sede: doc.sede, status: "Confirmada", price: sp.price, paid: false };
      dispatch({ type: "BOOK", appt });
      setSaving(false);
      setDone(appt);
    }, 1200);
  };

  if (done) {
    return (
      <div className="anim-fade pt-6 text-center">
        <div className="mx-auto grid h-20 w-20 place-items-center rounded-full bg-emerald-100 text-emerald-600 anim-pop"><Check size={40} strokeWidth={3} /></div>
        <h1 className="mt-4 text-[26px] font-extrabold text-slate-900">¡Reserva confirmada!</h1>
        <p className="mt-1 text-[15px] text-slate-600">Tu atención ha quedado registrada.</p>
        <Card className="mt-5 p-4 text-left">
          <p className="text-[17px] font-bold">{done.spec}</p>
          <p className="text-[14px] text-slate-600">{done.doctor}</p>
          <p className="mt-2 text-[14px] text-slate-700">{dayName(done.day)} {done.day} de diciembre de 2026 · {done.time}</p>
          <p className="text-[14px] text-slate-700">{done.mode} · {done.sede}</p>
          <div className="mt-3 flex items-center justify-between rounded-2xl bg-amber-50 p-3">
            <span className="text-[14px] font-semibold text-amber-800">Pago pendiente</span>
            <span className="text-[18px] font-extrabold text-amber-800">{money(done.price)}</span>
          </div>
        </Card>
        <div className="mt-4 grid gap-2">
          <Btn onClick={() => nav.tab("pagos", { screen: "pay", params: { id: done.id } })}><CreditCard size={18} /> Pagar ahora</Btn>
          <Btn variant="soft" onClick={() => nav.tab("citas")}>Ir a mis citas</Btn>
        </div>
      </div>
    );
  }

  return (
    <div>
      <ScreenHeader title="Reservar cita" sub={["Elige la especialidad", "Elige profesional y modalidad", "Elige fecha y hora", "Revisa y confirma"][step - 1]} onBack={back} />
      <Stepper step={step} />
      <div key={step} className="anim-slide">
        {step === 1 && (
          <div className="space-y-3" role="radiogroup" aria-label="Especialidades">
            {mockData.specialties.map((s) => (
              <button key={s.id} role="radio" aria-checked={spec === s.id} onClick={() => { setSpec(s.id); setDoctor(null); setMode(null); setError(""); }}
                className={`flex w-full items-center gap-3 rounded-3xl bg-white p-4 text-left ring-2 transition ${spec === s.id ? "ring-brand" : "ring-sky-100"}`}>
                <IconBubble icon={s.id === "card" ? HeartPulse : s.id === "neumo" ? Activity : Stethoscope} />
                <span className="flex-1"><span className="block text-[16px] font-bold">{s.name}</span><span className="block text-[13px] text-slate-500">{s.desc}</span></span>
                <span className="text-right"><span className="block text-[16px] font-extrabold text-slate-900">S/ {s.price}</span>{s.example && <span className="block text-[11px] text-slate-400">precio de ejemplo</span>}</span>
              </button>
            ))}
          </div>
        )}
        {step === 2 && (
          <div>
            <p className="mb-2 text-[14px] font-semibold text-slate-700">Profesionales de {sp.name}</p>
            <div className="space-y-3" role="radiogroup" aria-label="Profesionales">
              {mockData.doctors.filter((d) => d.spec === spec).map((d) => (
                <button key={d.id} role="radio" aria-checked={doctor === d.id} onClick={() => { setDoctor(d.id); setMode(d.modes[0]); setError(""); }}
                  className={`flex w-full items-center gap-3 rounded-3xl bg-white p-4 text-left ring-2 transition ${doctor === d.id ? "ring-brand" : "ring-sky-100"}`}>
                  <span className="grid h-11 w-11 place-items-center rounded-full bg-gradient-to-br from-sky-200 to-blue-300 text-[14px] font-bold text-blue-900">{d.name.split(" ").slice(1, 3).map((w) => w[0]).join("")}</span>
                  <span className="flex-1"><span className="block text-[16px] font-bold">{d.name}</span><span className="block text-[13px] text-slate-500">Sede {d.sede} · {d.modes.join(" / ")}</span>{d.example && <span className="block text-[11px] text-slate-400">profesional de ejemplo</span>}</span>
                  {doctor === d.id && <CheckCircle2 className="text-brand" size={22} aria-hidden />}
                </button>
              ))}
            </div>
            {doc && (
              <div className="mt-4">
                <p className="mb-2 text-[14px] font-semibold text-slate-700">Modalidad</p>
                <div className="grid grid-cols-2 gap-2" role="radiogroup" aria-label="Modalidad">
                  {["Presencial", "Virtual"].map((m) => {
                    const ok = doc.modes.includes(m);
                    return (
                      <button key={m} role="radio" aria-checked={mode === m} disabled={!ok} onClick={() => setMode(m)}
                        className={`flex min-h-[52px] items-center justify-center gap-2 rounded-2xl text-[15px] font-semibold ring-2 transition ${mode === m ? "bg-brand text-white ring-brand" : ok ? "bg-white text-slate-700 ring-sky-100" : "bg-slate-50 text-slate-300 ring-slate-100"}`}>
                        {m === "Virtual" ? <Video size={18} aria-hidden /> : <Building2 size={18} aria-hidden />} {m}
                      </button>
                    );
                  })}
                </div>
              </div>
            )}
          </div>
        )}
        {step === 3 && (
          <div>
            <Card className="p-4"><MonthCalendar selected={day} onSelect={(d) => { setDay(d); setTime(null); setError(""); }} available={mockData.availableDays} /></Card>
            <p className="mt-2 px-1 text-[12px] text-slate-500">Los días resaltados tienen horarios disponibles (agenda de ejemplo).</p>
            {day && (
              <div className="mt-3 anim-fade">
                <p className="mb-2 px-1 text-[14px] font-semibold text-slate-700">Horarios del {dayName(day)} {day} de diciembre</p>
                <SlotGrid day={day} value={time} onChange={(t) => { setTime(t); setError(""); }} />
                {time && <p className="mt-2 px-1 text-[13px] text-brand">Horario seleccionado: {time}</p>}
              </div>
            )}
          </div>
        )}
        {step === 4 && (
          <div>
            <Card className="p-4">
              <p className="mb-2 text-[15px] font-bold">Resumen de la cita</p>
              <dl className="divide-y divide-sky-50 text-[14px]">
                {[["Especialidad", sp.name], ["Profesional", doc.name], ["Fecha y hora", `${day} dic. 2026 · ${time}`], ["Modalidad", `${mode} · ${doc.sede}`], ["Paciente", mockData.patient.name], ["Cobertura", "Particular"]].map(([k, v]) => (
                  <div key={k} className="flex justify-between gap-3 py-2.5"><dt className="text-slate-500">{k}</dt><dd className="text-right font-semibold text-slate-800">{v}</dd></div>
                ))}
              </dl>
              <div className="mt-2 flex items-center justify-between rounded-2xl bg-sky-50 p-3"><span className="font-semibold text-slate-700">Total a pagar</span><span className="text-[20px] font-extrabold text-slate-900">{money(sp.price)}</span></div>
            </Card>
            <label className="mt-3 block px-1 text-[14px] font-semibold text-slate-700" htmlFor="motivo">Motivo de consulta</label>
            <textarea id="motivo" value={reason} onChange={(e) => setReason(e.target.value)} rows={2} className="mt-1 w-full rounded-2xl bg-white p-3 text-[16px] ring-1 ring-sky-200 focus:outline-none focus:ring-2 focus:ring-brand" />
            <p className="mt-2 px-1 text-[12px] text-slate-500">Al confirmar aceptas las condiciones de reserva del centro.</p>
          </div>
        )}
      </div>
      {error && <p role="alert" className="mt-3 flex items-center gap-2 rounded-2xl bg-rose-50 p-3 text-[14px] font-medium text-rose-700 ring-1 ring-rose-200"><AlertCircle size={18} aria-hidden /> {error}</p>}
      <div className="mt-4">
        {step < 4 ? (
          <Btn className="w-full" onClick={next}>Continuar <ChevronRight size={18} /></Btn>
        ) : (
          <div className="space-y-2">
            <OfflineGuard>{null}</OfflineGuard>
            <Btn className="w-full" disabled={!state.online || saving} onClick={confirm}>
              {saving ? <><Loader2 size={18} className="animate-spin" /> Confirmando…</> : "Confirmar reserva"}
            </Btn>
          </div>
        )}
      </div>
    </div>
  );
}

/* ---------- TELEMEDICINA ---------- */
function Telemedicine({ nav }) {
  const { state } = useApp();
  const tele = state.appointments.find((a) => a.mode === "Virtual") || { spec: "Cardiología", doctor: "Dra. Lucía Torres", dateLabel: "15 dic.", time: "16:00" };
  const [checks, setChecks] = useState({ cam: "idle", mic: "idle", net: "idle" });
  const [consent, setConsent] = useState(false);
  const [inRoom, setInRoom] = useState(false);
  const [err, setErr] = useState("");
  const runTest = () => {
    setChecks({ cam: "run", mic: "idle", net: "idle" });
    setTimeout(() => setChecks((c) => ({ ...c, cam: "ok", mic: "run" })), 900);
    setTimeout(() => setChecks((c) => ({ ...c, mic: "ok", net: "run" })), 1800);
    setTimeout(() => setChecks((c) => ({ ...c, net: state.online ? "ok" : "fail" })), 2700);
  };
  const allOk = Object.values(checks).every((v) => v === "ok");
  const enter = () => {
    if (!allOk) return setErr("Primero realiza la prueba de dispositivos.");
    if (!consent) return setErr("Debes aceptar el consentimiento de telemedicina.");
    setErr(""); setInRoom(true);
  };
  const st = (v) => v === "ok" ? <Badge tone="green"><Check size={12} /> Listo</Badge> : v === "run" ? <Badge tone="blue"><Loader2 size={12} className="animate-spin" /> Probando</Badge> : v === "fail" ? <Badge tone="red">Sin red</Badge> : <Badge tone="gray">Pendiente</Badge>;

  if (inRoom) {
    return (
      <div className="anim-fade">
        <ScreenHeader title="Sala de espera virtual" sub={`${tele.spec} · ${tele.dateLabel} 2026 · ${tele.time}`} onBack={() => setInRoom(false)} />
        <div className="relative overflow-hidden rounded-[28px] bg-gradient-to-br from-slate-800 to-blue-950 p-5 text-white" style={{ aspectRatio: "3/4" }}>
          <div className="absolute inset-0 grid place-items-center">
            <div className="text-center">
              <div className="relative mx-auto grid h-24 w-24 place-items-center rounded-full bg-white/10">
                <span className="absolute inset-0 animate-ping rounded-full bg-sky-400/20" />
                <Stethoscope size={40} aria-hidden />
              </div>
              <p className="mt-5 text-[20px] font-bold">Estamos esperando a tu médica</p>
              <p className="text-[14px] text-sky-200">{tele.doctor} · {tele.spec}</p>
              <p className="mt-3 inline-flex items-center gap-2 rounded-full bg-white/10 px-3 py-1 text-[13px]"><Clock size={14} aria-hidden /> Tiempo estimado: 3 min (simulado)</p>
            </div>
          </div>
          <div className="absolute bottom-4 right-4 grid h-32 w-24 place-items-center rounded-2xl bg-gradient-to-br from-sky-300 to-blue-500 ring-2 ring-white/50">
            <span className="text-[22px] font-bold">AR</span>
            <span className="absolute bottom-1 text-[10px]">Tú</span>
          </div>
          <div className="absolute bottom-4 left-4 flex gap-2">
            <span className="grid h-11 w-11 place-items-center rounded-full bg-white/15" aria-label="Micrófono activo"><Mic size={18} /></span>
            <span className="grid h-11 w-11 place-items-center rounded-full bg-white/15" aria-label="Cámara activa"><Camera size={18} /></span>
          </div>
        </div>
        <Btn variant="danger" className="mt-4 w-full" onClick={() => setInRoom(false)}>Salir de la sala</Btn>
      </div>
    );
  }
  return (
    <div>
      <ScreenHeader title="Telemedicina" sub="Prepara tu conexión antes de la consulta." onBack={nav.back} />
      <Card className="p-4">
        <div className="flex items-center gap-3">
          <IconBubble icon={Video} tone="violet" />
          <div className="flex-1"><p className="text-[16px] font-bold">{tele.spec}</p><p className="text-[14px] text-slate-600">{tele.doctor} · {tele.dateLabel} · {tele.time}</p></div>
          <Badge tone="amber">Solicitada</Badge>
        </div>
      </Card>
      <SectionTitle action={<Btn variant="ghost" className="min-h-[36px] px-2 text-[14px]" onClick={runTest}>{Object.values(checks).some((v) => v !== "idle") ? "Repetir prueba" : "Iniciar prueba"}</Btn>}>Prueba de dispositivos</SectionTitle>
      <Card className="p-2">
        <ListRow icon={Camera} title="Cámara" sub="Cámara predeterminada" right={st(checks.cam)} />
        <ListRow icon={Mic} title="Micrófono" sub="Micrófono predeterminado" right={st(checks.mic)} />
        <ListRow icon={Wifi} title="Conexión" sub="Prueba de red" right={st(checks.net)} />
      </Card>
      <p className="mt-2 px-1 text-[12px] text-slate-500">Prueba simulada: el prototipo no accede a tu cámara real.</p>
      <SectionTitle>Consentimiento</SectionTitle>
      <Card className="p-4">
        <p className="text-[14px] text-slate-600">La atención virtual tiene condiciones y limitaciones. Lee el documento y decide si aceptas continuar.</p>
        <label className="mt-3 flex min-h-[44px] cursor-pointer items-center gap-3">
          <input type="checkbox" checked={consent} onChange={(e) => setConsent(e.target.checked)} className="h-6 w-6 accent-[#0070F3]" />
          <span className="text-[14px] font-medium text-slate-800">He leído y acepto las condiciones de telemedicina.</span>
        </label>
      </Card>
      {err && <p role="alert" className="mt-3 flex items-center gap-2 rounded-2xl bg-rose-50 p-3 text-[14px] text-rose-700 ring-1 ring-rose-200"><AlertCircle size={18} aria-hidden /> {err}</p>}
      <Btn className="mt-4 w-full" onClick={enter}><Video size={18} /> Entrar a la sala de espera</Btn>
    </div>
  );
}

/* ---------- CHECK-IN ---------- */
function CheckIn({ nav, params }) {
  const { state, dispatch } = useApp();
  const a = state.appointments.find((x) => x.id === params?.id) || state.appointments.find((x) => x.mode === "Presencial");
  const [scanning, setScanning] = useState(false);
  if (!a) return <div><ScreenHeader title="Check-in digital" onBack={nav.back} /><Card className="p-6 text-center text-slate-500">No tienes citas presenciales.</Card></div>;
  const done = state.checkedIn[a.id];
  const scan = () => {
    setScanning(true);
    setTimeout(() => { setScanning(false); dispatch({ type: "CHECKIN", id: a.id }); }, 2200);
  };
  return (
    <div>
      <ScreenHeader title="Check-in digital" sub="Registra tu llegada el día de la cita." onBack={nav.back} />
      <Card className="p-4">
        <div className="flex items-center gap-3">
          <IconBubble icon={Stethoscope} />
          <div className="flex-1"><p className="text-[16px] font-bold">{a.spec}</p><p className="text-[14px] text-slate-600">{a.doctor} · {a.dateLabel} · {a.time}</p></div>
        </div>
        <dl className="mt-3 text-[14px]">
          <div className="flex justify-between py-1.5"><dt className="text-slate-500">Sede</dt><dd className="font-semibold">{a.sede}</dd></div>
          <div className="flex justify-between py-1.5"><dt className="text-slate-500">Identidad</dt><dd className="font-semibold">{mockData.patient.name} · {mockData.patient.doc}</dd></div>
        </dl>
      </Card>
      <Card className="mt-4 p-5 text-center">
        <p className="text-[14px] font-semibold text-slate-500">Estado de admisión</p>
        {scanning ? (
          <div className="anim-fade">
            <div className="relative mx-auto mt-4 h-52 w-52 overflow-hidden rounded-3xl bg-slate-900">
              <QrCode size={150} className="absolute inset-0 m-auto text-white/25" aria-hidden />
              <span className="absolute left-4 right-4 h-0.5 bg-sky-400 shadow-[0_0_12px_2px_rgba(56,189,248,0.8)] scanline" />
              {["left-3 top-3 border-l-4 border-t-4", "right-3 top-3 border-r-4 border-t-4", "bottom-3 left-3 border-b-4 border-l-4", "bottom-3 right-3 border-b-4 border-r-4"].map((c) => <span key={c} className={`absolute h-8 w-8 rounded-md border-sky-400 ${c}`} />)}
            </div>
            <p className="mt-3 text-[15px] font-semibold text-slate-700" role="status">Apunta al código de recepción…</p>
          </div>
        ) : done ? (
          <div className="anim-pop">
            <div className="mx-auto mt-3 grid h-20 w-20 place-items-center rounded-full bg-emerald-100 text-emerald-600"><CheckCircle2 size={44} /></div>
            <p className="mt-3 text-[22px] font-extrabold text-emerald-700">Llegada registrada</p>
            <p className="text-[14px] text-slate-600">Turno en recepción: <b>A-014</b>. Te llamaremos en pantalla.</p>
          </div>
        ) : (
          <div>
            <div className="mx-auto mt-3 grid h-20 w-20 place-items-center rounded-full bg-sky-100 text-brand"><Clock size={40} /></div>
            <p className="mt-3 text-[22px] font-extrabold text-slate-900">Pendiente de llegada</p>
            <p className="text-[14px] text-slate-600">Escanea el código de recepción cuando estés en la sede.</p>
            <Btn className="mt-4 w-full" onClick={scan}><ScanLine size={18} /> Escanear código</Btn>
          </div>
        )}
      </Card>
      <p className="mt-2 px-1 text-[12px] text-slate-500">El check-in no sustituye la validación de admisión. Escaneo simulado.</p>
    </div>
  );
}

/* ---------- MI SALUD ---------- */
function SaludScreen({ nav }) {
  const p = mockData.patient;
  return (
    <div>
      <Card className="flex items-center gap-4 p-4">
        <span className="grid h-16 w-16 place-items-center rounded-full bg-gradient-to-br from-sky-200 to-blue-400 text-[22px] font-extrabold text-white">{p.initials}</span>
        <div>
          <p className="text-[20px] font-extrabold">{p.name}</p>
          <p className="text-[14px] text-slate-600">{p.age} años · {p.hc}</p>
          <p className="text-[13px] text-slate-500">Sede habitual: {p.sede}</p>
        </div>
      </Card>
      <Card className="mt-3 flex items-center gap-3 bg-gradient-to-r from-sky-50 to-white p-4">
        <IconBubble icon={Activity} tone="green" />
        <div className="flex-1"><p className="text-[15px] font-bold">Plan de seguimiento</p><p className="text-[13px] text-slate-600">{mockData.followUp.name} · próximo control {mockData.followUp.next}</p></div>
        <Badge tone="green">Activo</Badge>
      </Card>
      <SectionTitle>Mi información</SectionTitle>
      <Card className="p-2">
        <ListRow icon={ClipboardList} title="Historia clínica" sub="Consultas, diagnósticos y antecedentes" onClick={() => nav.go("hc")} />
        <ListRow icon={FlaskConical} tone="green" title="Resultados de laboratorio" sub="Hemograma completo · 2 nuevos" right={<Badge>2 nuevos</Badge>} onClick={() => nav.go("labs")} />
        <ListRow icon={Pill} tone="amber" title="Recetas y tratamientos" sub="Losartán 50 mg · activo" onClick={() => nav.go("rx")} />
        <ListRow icon={FileText} tone="violet" title="Mis documentos" sub="Informes, recetas e imágenes" onClick={() => nav.go("docs")} />
      </Card>
    </div>
  );
}

function HistoriaClinica({ nav }) {
  const p = mockData.patient;
  return (
    <div>
      <ScreenHeader title="Historia clínica" sub="Información publicada por tu equipo asistencial." onBack={nav.back} />
      <Card className="p-4">
        <dl className="text-[14px]">
          {[["Paciente", p.name], ["Edad", `${p.age} años`], ["N.° historia", p.hc], ["Fecha de nacimiento", p.birth], ["Sede habitual", p.sede], ["Alergias", p.allergies]].map(([k, v]) => (
            <div key={k} className="flex justify-between border-b border-sky-50 py-2.5 last:border-0"><dt className="text-slate-500">{k}</dt><dd className="font-semibold text-slate-800">{v}</dd></div>
          ))}
        </dl>
      </Card>
      <SectionTitle>Diagnóstico</SectionTitle>
      <Card className="p-4">
        <div className="flex items-center gap-3">
          <IconBubble icon={HeartPulse} tone="rose" />
          <div className="flex-1"><p className="text-[16px] font-bold">{p.diagnosis.name}</p><p className="text-[13px] text-slate-500">Registrado en consulta del {p.diagnosis.date}</p></div>
          <Badge tone="blue">{p.diagnosis.status}</Badge>
        </div>
      </Card>
      <SectionTitle>Consultas</SectionTitle>
      <Card className="p-4">
        <div className="flex items-center justify-between"><p className="text-[16px] font-bold">Consulta de medicina general</p><Badge tone="green">Completada</Badge></div>
        <p className="text-[14px] text-slate-600">Dr. Diego Salazar · Medical Care Independencia</p>
        <dl className="mt-2 text-[14px]">
          <div className="flex justify-between py-1.5"><dt className="text-slate-500">Motivo</dt><dd className="font-semibold">Control de presión arterial</dd></div>
          <div className="flex justify-between py-1.5"><dt className="text-slate-500">Fecha</dt><dd className="font-semibold">01 dic. 2026</dd></div>
        </dl>
      </Card>
      <p className="mt-3 px-1 text-[12px] text-slate-500">La información clínica solo puede ser modificada por personal autorizado.</p>
    </div>
  );
}

function LabResults({ nav }) {
  const { dispatch } = useApp();
  const L = mockData.labs;
  const [sel, setSel] = useState("hb");
  const param = L.params.find((x) => x.key === sel);
  return (
    <div>
      <ScreenHeader title="Resultados" sub={`${L.name} · ${L.date}`} onBack={nav.back} />
      <Card className="p-4">
        <div className="flex items-center justify-between"><p className="text-[16px] font-bold">{L.name}</p><Badge tone="green">Publicado</Badge></div>
        <p className="text-[13px] text-slate-500">Solicitado por {L.requestedBy} · {L.sede}</p>
        <div className="mt-3 divide-y divide-sky-50">
          {L.params.map((x) => (
            <button key={x.key} onClick={() => setSel(x.key)} aria-pressed={sel === x.key} className={`flex w-full min-h-[52px] items-center justify-between rounded-xl px-2 text-left ${sel === x.key ? "bg-sky-50" : ""}`}>
              <span><span className="block text-[15px] font-semibold">{x.name}</span><span className="block text-[12px] text-slate-500">Ref. {x.ref} {x.unit}</span></span>
              <span className="text-right"><span className="block text-[16px] font-extrabold text-slate-900">{x.display} <span className="text-[12px] font-medium text-slate-500">{x.unit}</span></span><span className="text-[12px] font-semibold text-emerald-600">Normal</span></span>
            </button>
          ))}
        </div>
      </Card>
      <SectionTitle>Evolución · {param.name}</SectionTitle>
      <Card className="p-4">
        <div className="mb-2 flex gap-1.5" role="tablist">
          {L.params.map((x) => (
            <button key={x.key} role="tab" aria-selected={sel === x.key} onClick={() => setSel(x.key)} className={`min-h-[36px] flex-1 rounded-xl text-[13px] font-semibold ${sel === x.key ? "bg-brand text-white" : "bg-sky-50 text-slate-600"}`}>{x.name}</button>
          ))}
        </div>
        <div key={sel} className="anim-fade"><TrendChart param={param} /></div>
        <p className="mt-1 text-[12px] text-slate-500">Valores anteriores al 02 dic. son de ejemplo. La interpretación corresponde a tu profesional.</p>
      </Card>
      <Btn variant="soft" className="mt-4 w-full" onClick={() => dispatch({ type: "TOAST", text: "Informe PDF listo (simulado)" })}><Download size={18} /> Descargar informe PDF</Btn>
      <SectionTitle>Imagenología</SectionTitle>
      <Card className="p-2">{mockData.imaging.map((i) => <ListRow key={i.name} icon={FileText} tone="violet" title={i.name} sub={i.date} right={<Badge tone="green">{i.status}</Badge>} />)}</Card>
    </div>
  );
}

function Prescriptions({ nav }) {
  const { state, dispatch } = useApp();
  return (
    <div>
      <ScreenHeader title="Recetas y tratamientos" sub="Indicaciones de tu médico y próximos controles." onBack={nav.back} />
      {mockData.prescriptions.map((rx) => (
        <Card key={rx.id} className="p-4">
          <div className="flex items-center gap-3">
            <IconBubble icon={Pill} tone="amber" />
            <div className="flex-1"><p className="text-[18px] font-extrabold">{rx.drug} {rx.dose}</p><p className="text-[14px] text-slate-600">{rx.freq} · {rx.duration}</p></div>
            <Badge tone="green">Activa</Badge>
          </div>
          <p className="mt-2 text-[13px] text-slate-500">Receta de {rx.doctor} · {rx.date}</p>
          <div className="mt-3 flex min-h-[56px] items-center justify-between rounded-2xl bg-sky-50 px-3">
            <span className="flex items-center gap-2"><AlarmClock size={20} className="text-brand" aria-hidden /><span><span className="block text-[14px] font-semibold">Recordatorio diario</span><span className="block text-[12px] text-slate-500">Todos los días a las {rx.time}</span></span></span>
            <button role="switch" aria-checked={!!state.reminders[rx.id]} aria-label="Activar recordatorio de toma" onClick={() => dispatch({ type: "TOGGLE_REMINDER", id: rx.id })}
              className={`relative h-8 w-14 rounded-full transition ${state.reminders[rx.id] ? "bg-brand" : "bg-slate-300"}`}>
              <span className={`absolute top-1 h-6 w-6 rounded-full bg-white shadow transition-all ${state.reminders[rx.id] ? "left-7" : "left-1"}`} />
            </button>
          </div>
        </Card>
      ))}
      <SectionTitle>Plan de seguimiento</SectionTitle>
      <Card className="p-2">
        <ListRow icon={Activity} tone="green" title={mockData.followUp.name} sub={`${mockData.followUp.doctor} · Próximo control ${mockData.followUp.next}`} right={<Badge tone="green">Activo</Badge>} />
      </Card>
      <Btn variant="soft" className="mt-3 w-full" onClick={() => nav.tab("citas", { screen: "book" })}><CalendarCheck size={18} /> Agendar control</Btn>
      <p className="mt-3 px-1 text-[12px] text-slate-500">No modifiques tu tratamiento sin consultar con tu profesional.</p>
    </div>
  );
}

function Documents({ nav }) {
  const { dispatch } = useApp();
  return (
    <div>
      <ScreenHeader title="Mis documentos" sub="Consulta y descarga los documentos publicados." onBack={nav.back} />
      <Card className="p-2">
        {mockData.documents.map((d) => (
          <ListRow key={d.name} icon={FileText} tone="violet" title={d.name} sub={`${d.type} · ${d.date}`}
            right={<button aria-label={`Descargar ${d.name}`} onClick={() => dispatch({ type: "TOAST", text: `${d.name}: descarga simulada` })} className="grid h-11 w-11 place-items-center rounded-full text-brand active:bg-sky-100"><Download size={20} /></button>} />
        ))}
      </Card>
    </div>
  );
}

/* ---------- PAGOS ---------- */
function PagosScreen({ nav }) {
  const { state } = useApp();
  const pending = state.appointments.filter((a) => !a.paid);
  const debt = pending.reduce((s, a) => s + a.price, 0);
  const paidTotal = state.receipts.reduce((s, r) => s + r.amount, 0);
  return (
    <div>
      <ScreenHeader title="Pagos y seguros" sub="Tus saldos, comprobantes y cobertura." />
      <Card className={`p-5 ${debt ? "bg-gradient-to-br from-amber-50 to-white" : "bg-gradient-to-br from-emerald-50 to-white"}`}>
        <p className="text-[14px] font-semibold text-slate-600">Saldo pendiente</p>
        <p className={`text-[34px] font-extrabold ${debt ? "text-amber-700" : "text-emerald-700"}`}>{money(debt)}</p>
        <p className="text-[13px] text-slate-500">{debt ? `${pending.length} pago${pending.length > 1 ? "s" : ""} por realizar` : "Estás al día. ¡Gracias!"}</p>
      </Card>
      <div className="mt-3 grid grid-cols-3 gap-2 text-center">
        {[["Pagado", `S/ ${paidTotal}`], ["Boletas", state.receipts.length], ["Cobertura", "Particular"]].map(([k, v]) => (
          <Card key={k} className="p-3"><p className="text-[12px] text-slate-500">{k}</p><p className="text-[16px] font-extrabold">{v}</p></Card>
        ))}
      </div>
      <SectionTitle>Pendientes</SectionTitle>
      {pending.length ? pending.map((a) => (
        <Card key={a.id} className="mb-3 p-4">
          <div className="flex items-center gap-3">
            <IconBubble icon={Receipt} tone="amber" />
            <div className="flex-1"><p className="text-[15px] font-bold">Consulta de {a.spec.toLowerCase()}</p><p className="text-[13px] text-slate-500">{a.dateLabel} 2026 · {a.doctor}</p></div>
            <p className="text-[17px] font-extrabold">{money(a.price)}</p>
          </div>
          <Btn className="mt-3 w-full" onClick={() => nav.go("pay", { id: a.id })}>Pagar ahora</Btn>
        </Card>
      )) : <Card className="p-5 text-center text-[15px] text-slate-500"><CheckCircle2 className="mx-auto mb-2 text-emerald-500" /> No tienes pagos pendientes.</Card>}
      <SectionTitle action={<Btn variant="ghost" className="min-h-[36px] px-2 text-[14px]" onClick={() => nav.go("history")}>Ver todo</Btn>}>Últimos comprobantes</SectionTitle>
      <Card className="p-2">
        {state.receipts.slice(0, 3).map((r) => <ListRow key={r.id} icon={FileText} tone="green" title={`Boleta ${r.id}`} sub={`${r.concept} · ${r.date}`} right={<span className="font-bold">{money(r.amount)}</span>} onClick={() => nav.go("receipt", { id: r.id })} />)}
      </Card>
    </div>
  );
}

function PaymentFlow({ nav, params }) {
  const { state, dispatch } = useApp();
  const a = state.appointments.find((x) => x.id === params?.id) || state.appointments.find((x) => !x.paid);
  const [method, setMethod] = useState("card");
  const [card, setCard] = useState({ num: "", exp: "", cvv: "", name: "" });
  const [phone, setPhone] = useState("");
  const [errors, setErrors] = useState({});
  const [phase, setPhase] = useState("form"); // form | processing | done
  const [receipt, setReceipt] = useState(null);
  const prevNext = useRef(state.nextReceipt);

  if (!a || (a.paid && phase === "form")) {
    return (<div><ScreenHeader title="Pagar" onBack={nav.back} /><Card className="p-6 text-center text-slate-500">No hay pagos pendientes.</Card></div>);
  }
  const fmtCard = (v) => v.replace(/\D/g, "").slice(0, 16).replace(/(.{4})/g, "$1 ").trim();
  const fmtExp = (v) => { const d = v.replace(/\D/g, "").slice(0, 4); return d.length > 2 ? `${d.slice(0, 2)}/${d.slice(2)}` : d; };
  const validate = () => {
    const e = {};
    if (method === "card") {
      if (card.num.replace(/\s/g, "").length !== 16) e.num = "Ingresa los 16 dígitos de la tarjeta.";
      const [mm, yy] = card.exp.split("/");
      if (!mm || !yy || +mm < 1 || +mm > 12 || yy.length !== 2) e.exp = "Fecha inválida (MM/AA).";
      else if (+yy < 26 || (+yy === 26 && +mm < 12)) e.exp = "La tarjeta está vencida.";
      if (!/^\d{3,4}$/.test(card.cvv)) e.cvv = "CVV de 3 o 4 dígitos.";
      if (card.name.trim().length < 3) e.name = "Ingresa el nombre del titular.";
    }
    if (method === "wallet" && !/^9\d{8}$/.test(phone)) e.phone = "Ingresa un celular válido de 9 dígitos (empieza con 9).";
    setErrors(e);
    return !Object.keys(e).length;
  };
  const pay = () => {
    if (!state.online || !validate()) return;
    setPhase("processing");
    const num = `B001-${String(prevNext.current).padStart(6, "0")}`;
    setTimeout(() => {
      dispatch({ type: "PAY", id: a.id, method: { card: "Tarjeta", wallet: "Billetera digital", transfer: "Transferencia" }[method] });
      setReceipt(num); setPhase("done");
    }, 2000);
  };
  const methods = [
    { k: "card", icon: CreditCard, t: "Tarjeta de débito o crédito", s: "Visa, Mastercard, Amex" },
    { k: "wallet", icon: Wallet, t: "Billetera digital", s: "Paga con tu celular" },
    { k: "transfer", icon: Landmark, t: "Transferencia", s: "Desde tu banca por internet" },
  ];
  const input = (err) => `mt-1 w-full min-h-[48px] rounded-2xl bg-white px-3 text-[16px] ring-1 focus:outline-none focus:ring-2 ${err ? "ring-rose-300 focus:ring-rose-400" : "ring-sky-200 focus:ring-brand"}`;

  if (phase === "processing") {
    return (
      <div className="grid min-h-[60vh] place-items-center text-center anim-fade" role="status" aria-live="polite">
        <div>
          <Loader2 size={56} className="mx-auto animate-spin text-brand" />
          <p className="mt-4 text-[20px] font-bold">Procesando pago…</p>
          <p className="text-[14px] text-slate-500">No cierres esta pantalla.</p>
        </div>
      </div>
    );
  }
  if (phase === "done") {
    return (
      <div className="pt-4 text-center anim-fade">
        <div className="mx-auto grid h-20 w-20 place-items-center rounded-full bg-emerald-100 text-emerald-600 anim-pop"><Check size={40} strokeWidth={3} /></div>
        <h1 className="mt-4 text-[26px] font-extrabold">Pago exitoso</h1>
        <p className="text-[15px] text-slate-600">Tu cita quedó como <b className="text-emerald-700">Pagado</b>.</p>
        <ReceiptCard r={state.receipts.find((x) => x.id === receipt)} />
        <div className="mt-4 grid gap-2">
          <Btn onClick={() => dispatch({ type: "TOAST", text: `Boleta ${receipt} descargada (simulado)` })}><Download size={18} /> Descargar boleta</Btn>
          <Btn variant="soft" onClick={() => nav.tab("inicio")}>Volver al inicio</Btn>
        </div>
      </div>
    );
  }
  return (
    <div>
      <ScreenHeader title="Pagar cita médica" sub="Selecciona un método de pago." onBack={nav.back} />
      <Card className="p-4">
        <div className="flex justify-between text-[14px]"><span className="text-slate-500">Concepto</span><span className="font-semibold">Consulta de {a.spec.toLowerCase()}</span></div>
        <div className="flex justify-between py-1 text-[14px]"><span className="text-slate-500">Fecha</span><span className="font-semibold">{a.dateLabel} 2026 · {a.time}</span></div>
        <div className="flex justify-between text-[14px]"><span className="text-slate-500">Paciente</span><span className="font-semibold">{mockData.patient.name}</span></div>
        <div className="mt-3 flex items-end justify-between border-t border-sky-50 pt-3"><span className="font-semibold text-slate-600">Total</span><span className="text-[30px] font-extrabold text-slate-900">{money(a.price)}</span></div>
      </Card>
      <SectionTitle>Método de pago</SectionTitle>
      <div className="space-y-2" role="radiogroup" aria-label="Método de pago">
        {methods.map((m) => (
          <button key={m.k} role="radio" aria-checked={method === m.k} onClick={() => { setMethod(m.k); setErrors({}); }}
            className={`flex w-full items-center gap-3 rounded-3xl bg-white p-3 text-left ring-2 transition ${method === m.k ? "ring-brand" : "ring-sky-100"}`}>
            <IconBubble icon={m.icon} />
            <span className="flex-1"><span className="block text-[15px] font-bold">{m.t}</span><span className="block text-[13px] text-slate-500">{m.s}</span></span>
            <span className={`grid h-6 w-6 place-items-center rounded-full ring-2 ${method === m.k ? "bg-brand ring-brand" : "ring-slate-300"}`}>{method === m.k && <Check size={14} className="text-white" strokeWidth={3} />}</span>
          </button>
        ))}
      </div>
      <Card className="mt-3 p-4 anim-fade" key={method}>
        {method === "card" && (
          <div className="space-y-3">
            <div><label htmlFor="cn" className="text-[14px] font-semibold text-slate-700">Número de tarjeta</label>
              <input id="cn" inputMode="numeric" autoComplete="off" placeholder="4111 1111 1111 1111" value={card.num} onChange={(e) => setCard({ ...card, num: fmtCard(e.target.value) })} className={input(errors.num)} aria-invalid={!!errors.num} />
              {errors.num && <p className="mt-1 text-[13px] text-rose-600">{errors.num}</p>}</div>
            <div className="grid grid-cols-2 gap-3">
              <div><label htmlFor="ce" className="text-[14px] font-semibold text-slate-700">Vence</label>
                <input id="ce" inputMode="numeric" placeholder="MM/AA" value={card.exp} onChange={(e) => setCard({ ...card, exp: fmtExp(e.target.value) })} className={input(errors.exp)} aria-invalid={!!errors.exp} />
                {errors.exp && <p className="mt-1 text-[13px] text-rose-600">{errors.exp}</p>}</div>
              <div><label htmlFor="cv" className="text-[14px] font-semibold text-slate-700">CVV</label>
                <input id="cv" inputMode="numeric" placeholder="123" maxLength={4} value={card.cvv} onChange={(e) => setCard({ ...card, cvv: e.target.value.replace(/\D/g, "") })} className={input(errors.cvv)} aria-invalid={!!errors.cvv} />
                {errors.cvv && <p className="mt-1 text-[13px] text-rose-600">{errors.cvv}</p>}</div>
            </div>
            <div><label htmlFor="ch" className="text-[14px] font-semibold text-slate-700">Nombre del titular</label>
              <input id="ch" placeholder="Como figura en la tarjeta" value={card.name} onChange={(e) => setCard({ ...card, name: e.target.value })} className={input(errors.name)} aria-invalid={!!errors.name} />
              {errors.name && <p className="mt-1 text-[13px] text-rose-600">{errors.name}</p>}</div>
            <button type="button" onClick={() => { setCard({ num: "4111 1111 1111 1111", exp: "12/28", cvv: "123", name: "Ana Ramos" }); setErrors({}); }} className="text-[13px] font-semibold text-brand underline">Usar tarjeta de prueba</button>
          </div>
        )}
        {method === "wallet" && (
          <div>
            <label htmlFor="ph" className="text-[14px] font-semibold text-slate-700">Celular asociado a tu billetera</label>
            <input id="ph" inputMode="numeric" placeholder="9XX XXX XXX" value={phone} onChange={(e) => setPhone(e.target.value.replace(/\D/g, "").slice(0, 9))} className={input(errors.phone)} aria-invalid={!!errors.phone} />
            {errors.phone && <p className="mt-1 text-[13px] text-rose-600">{errors.phone}</p>}
            <p className="mt-2 text-[13px] text-slate-500">Recibirás una notificación en tu app de billetera para aprobar el pago.</p>
          </div>
        )}
        {method === "transfer" && (
          <div className="text-[14px]">
            <p className="font-semibold text-slate-700">Datos para transferir (ejemplo)</p>
            <dl className="mt-2 space-y-1.5">
              {[["Titular", "Medical Care Solutions S.A.C."], ["Banco", "Banco de ejemplo"], ["Cuenta", "000-0000000-0-00"], ["CCI", "000-000-000000000000-00"], ["Monto", money(a.price)]].map(([k, v]) => (
                <div key={k} className="flex justify-between gap-2"><dt className="text-slate-500">{k}</dt><dd className="text-right font-semibold">{v}</dd></div>
              ))}
            </dl>
            <p className="mt-2 text-[13px] text-slate-500">Pulsa “Ya transferí” y validaremos el pago (simulado como inmediato).</p>
          </div>
        )}
      </Card>
      <p className="mt-2 flex items-center gap-1.5 px-1 text-[12px] text-slate-500"><ShieldCheck size={14} aria-hidden /> Pasarela simulada. No se almacenan datos de tarjeta.</p>
      <div className="mt-3 space-y-2">
        <OfflineGuard>{null}</OfflineGuard>
        <Btn className="w-full" disabled={!state.online} onClick={pay}>{method === "transfer" ? "Ya transferí" : `Pagar ${money(a.price)}`}</Btn>
      </div>
    </div>
  );
}

const ReceiptCard = ({ r }) => r ? (
  <Card className="mt-5 overflow-hidden text-left">
    <div className="flex items-center justify-between bg-sky-50 px-4 py-3">
      <span className="text-[13px] font-semibold text-slate-600">Boleta de venta electrónica</span>
      <span className="text-[15px] font-extrabold text-brand">{r.id}</span>
    </div>
    <dl className="px-4 py-3 text-[14px]">
      {[["Emisor", "Medical Care Solutions"], ["Cliente", `${mockData.patient.name} · ${mockData.patient.doc}`], ["Concepto", r.concept], ["Fecha", r.date], ...(r.method ? [["Método", r.method]] : [])].map(([k, v]) => (
        <div key={k} className="flex justify-between gap-2 py-1"><dt className="text-slate-500">{k}</dt><dd className="text-right font-semibold">{v}</dd></div>
      ))}
      <div className="mt-2 flex justify-between border-t border-dashed border-slate-200 pt-2"><dt className="font-semibold">Total</dt><dd className="text-[18px] font-extrabold">{money(r.amount)}</dd></div>
    </dl>
    <div className="px-4 pb-3"><Badge tone="green"><Check size={12} /> Pagado</Badge></div>
  </Card>
) : null;

function PaymentHistory({ nav }) {
  const { state } = useApp();
  return (
    <div>
      <ScreenHeader title="Historial y comprobantes" sub="Tus movimientos y documentos tributarios." onBack={nav.back} />
      <Card className="p-2">
        {state.receipts.map((r) => <ListRow key={r.id} icon={FileText} tone="green" title={`Boleta ${r.id}`} sub={`${r.concept} · ${r.date}`} right={<span className="text-right"><span className="block font-bold">{money(r.amount)}</span><span className="text-[12px] font-semibold text-emerald-600">Pagado</span></span>} onClick={() => nav.go("receipt", { id: r.id })} />)}
        {state.appointments.filter((a) => !a.paid).map((a) => <ListRow key={a.id} icon={Receipt} tone="amber" title="Por emitir" sub={`Consulta ${a.spec.toLowerCase()} · ${a.dateLabel} 2026`} right={<span className="text-right"><span className="block font-bold">{money(a.price)}</span><span className="text-[12px] font-semibold text-amber-600">Pendiente</span></span>} onClick={() => nav.go("pay", { id: a.id })} />)}
      </Card>
    </div>
  );
}

function ReceiptView({ nav, params }) {
  const { state, dispatch } = useApp();
  return (
    <div>
      <ScreenHeader title="Comprobante" onBack={nav.back} />
      <ReceiptCard r={state.receipts.find((r) => r.id === params.id)} />
      <Btn className="mt-4 w-full" onClick={() => dispatch({ type: "TOAST", text: `Boleta ${params.id} descargada (simulado)` })}><Download size={18} /> Descargar PDF</Btn>
    </div>
  );
}

/* ---------- CUENTA ---------- */
function CuentaScreen({ nav, openInstall }) {
  const { state, dispatch } = useApp();
  const p = mockData.patient;
  return (
    <div>
      <Card className="flex items-center gap-4 p-4">
        <span className="grid h-16 w-16 place-items-center rounded-full bg-gradient-to-br from-sky-200 to-blue-400 text-[22px] font-extrabold text-white">{p.initials}</span>
        <div><p className="text-[20px] font-extrabold">{p.name}</p><p className="text-[13px] text-slate-500">Paciente · {p.hc}</p><p className="text-[13px] text-slate-500">{p.email}</p></div>
      </Card>
      <SectionTitle>Comunicación</SectionTitle>
      <Card className="p-2">
        <ListRow icon={MessageSquare} title="Mensajes" sub="Atención al paciente" right={<Badge>1</Badge>} onClick={() => nav.go("messages")} />
        <ListRow icon={Bell} title="Notificaciones" sub={`${state.notifications.filter((n) => n.unread).length} sin leer`} onClick={() => nav.go("notifs")} />
        <ListRow icon={AlarmClock} title="Recordatorios" sub="Citas, controles y medicación" onClick={() => nav.tab("salud", { screen: "rx" })} />
      </Card>
      <SectionTitle>Mi cuenta</SectionTitle>
      <Card className="p-2">
        <ListRow icon={User} title="Datos personales" sub={`${p.doc} · Nac. ${p.birth}`} />
        <ListRow icon={ShieldCheck} tone="green" title="Privacidad y seguridad" sub="Consentimientos y verificación en dos pasos" />
        <ListRow icon={Smartphone} tone="violet" title={state.installed ? "App instalada" : "Instalar la app"} sub={state.installed ? "Disponible en tu pantalla de inicio" : "Agregar a pantalla de inicio"} right={state.installed ? <Badge tone="green">Instalada</Badge> : undefined} onClick={state.installed ? undefined : openInstall} />
        <ListRow icon={HelpCircle} title="Ayuda y soporte" sub="Blui no es un servicio de emergencias" />
      </Card>
      <Btn variant="soft" className="mt-4 w-full" onClick={() => { dispatch({ type: "RESET" }); nav.tab("inicio"); }}><LogOut size={18} /> Reiniciar demo</Btn>
      <p className="mt-3 text-center text-[12px] text-slate-400">blui. v0.1 · prototipo TechSinergy · datos ficticios</p>
    </div>
  );
}

function Messages({ nav }) {
  const { state, dispatch } = useApp();
  const [text, setText] = useState("");
  const send = (e) => { e.preventDefault(); if (!text.trim() || !state.online) return; dispatch({ type: "SEND_MSG", text: text.trim() }); setText(""); };
  return (
    <div>
      <ScreenHeader title="Mensajes" sub="Medical Care · Atención al paciente" onBack={nav.back} />
      <div className="space-y-3">
        {state.messages.map((m, i) => (
          <div key={i} className={`max-w-[85%] rounded-3xl p-3 text-[15px] ${m.from === "me" ? "ml-auto rounded-br-md bg-brand text-white" : "rounded-bl-md bg-white ring-1 ring-sky-100"}`}>
            <p>{m.text}</p><p className={`mt-1 text-[11px] ${m.from === "me" ? "text-sky-100" : "text-slate-400"}`}>{m.time}</p>
          </div>
        ))}
      </div>
      <form onSubmit={send} className="mt-4 flex gap-2">
        <label htmlFor="msg" className="sr-only">Escribe un mensaje</label>
        <input id="msg" value={text} onChange={(e) => setText(e.target.value)} placeholder={state.online ? "Escribe un mensaje…" : "Sin conexión"} disabled={!state.online} className="min-h-[48px] flex-1 rounded-2xl bg-white px-3 text-[16px] ring-1 ring-sky-200 focus:outline-none focus:ring-2 focus:ring-brand" />
        <Btn type="submit" disabled={!state.online || !text.trim()}>Enviar</Btn>
      </form>
      <p className="mt-2 px-1 text-[12px] text-slate-500">No utilices este canal para urgencias.</p>
    </div>
  );
}

function Notifications({ nav, embedded }) {
  const { state, dispatch } = useApp();
  return (
    <div>
      {!embedded && <ScreenHeader title="Notificaciones" onBack={nav.back} />}
      <div className="mb-2 flex justify-end"><Btn variant="ghost" className="min-h-[36px] text-[14px]" onClick={() => dispatch({ type: "READ_ALL" })}>Marcar todo como leído</Btn></div>
      <div className="space-y-2">
        {state.notifications.map((n) => (
          <div key={n.id} className={`flex items-center gap-3 rounded-2xl p-3 ${n.unread ? "bg-sky-50" : "bg-white ring-1 ring-sky-100"}`}>
            <IconBubble icon={Bell} />
            <div className="flex-1"><p className="text-[15px] font-semibold">{n.title}</p><p className="text-[13px] text-slate-500">{n.sub}</p></div>
            {n.unread && <span className="h-2.5 w-2.5 rounded-full bg-brand" aria-label="Sin leer" />}
          </div>
        ))}
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* 5. SHELL: header, tab bar, navegación, modales PWA                  */
/* ------------------------------------------------------------------ */
const TABS = [
  { k: "inicio", label: "Inicio", icon: Home },
  { k: "citas", label: "Citas", icon: Stethoscope },
  { k: "salud", label: "Mi Salud", icon: HeartPulse },
  { k: "pagos", label: "Pagos", icon: CreditCard },
  { k: "cuenta", label: "Cuenta", icon: User },
];
const ROOTS = { inicio: "home", citas: "citas", salud: "salud", pagos: "pagos", cuenta: "cuenta" };

function useNavigation() {
  const [tab, setTab] = useState("inicio");
  const [stack, setStack] = useState([{ screen: "home" }]);
  const [dir, setDir] = useState("none");
  const nav = useMemo(() => ({
    go: (screen, params) => { setDir("fwd"); setStack((s) => [...s, { screen, params }]); },
    back: () => { setDir("back"); setStack((s) => (s.length > 1 ? s.slice(0, -1) : s)); },
    tab: (k, sub) => {
      setDir("none"); setTab(k);
      setStack(sub ? [{ screen: ROOTS[k] }, { screen: sub.screen, params: sub.params }] : [{ screen: ROOTS[k] }]);
    },
  }), []);
  return { tab, top: stack[stack.length - 1], depth: stack.length, dir, nav };
}

function InstallModal({ open, onClose }) {
  const { state, dispatch } = useApp();
  const [os, setOs] = useState("android");
  return (
    <Sheet open={open} onClose={onClose} title="Instalar blui. en tu celular">
      <div className="flex items-center gap-3 rounded-2xl bg-sky-50 p-3">
        <span className="grid h-14 w-14 place-items-center rounded-2xl bg-brand text-[20px] font-black text-white">b.</span>
        <div><p className="text-[16px] font-bold">blui. Portal del paciente</p><p className="text-[13px] text-slate-500">Acceso directo, pantalla completa y uso sin conexión.</p></div>
      </div>
      <div className="mt-4 flex rounded-2xl bg-slate-100 p-1">
        {[["android", "Android"], ["ios", "iPhone"]].map(([k, l]) => (
          <button key={k} onClick={() => setOs(k)} aria-pressed={os === k} className={`min-h-[40px] flex-1 rounded-xl text-[14px] font-semibold ${os === k ? "bg-white text-brand shadow" : "text-slate-600"}`}>{l}</button>
        ))}
      </div>
      <ol className="mt-4 space-y-3 text-[15px]">
        {(os === "android"
          ? [[MoreVertical, "Abre el menú ⋮ de Chrome"], [Smartphone, "Toca “Instalar app” o “Agregar a pantalla de inicio”"], [CheckCircle2, "Confirma con “Instalar”"]]
          : [[Share, "En Safari, toca el botón Compartir"], [PlusSquare, "Elige “Agregar a pantalla de inicio”"], [CheckCircle2, "Toca “Agregar” arriba a la derecha"]]
        ).map(([I, t], i) => (
          <li key={i} className="flex items-center gap-3"><span className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-sky-100 font-bold text-brand">{i + 1}</span><I size={18} className="shrink-0 text-slate-500" aria-hidden /><span>{t}</span></li>
        ))}
      </ol>
      <Btn className="mt-5 w-full" disabled={state.installed} onClick={async () => { const ev = window.__bluiInstall; if (ev) { ev.prompt(); try { await ev.userChoice; } catch (e) {} window.__bluiInstall = null; } dispatch({ type: "INSTALL" }); onClose(); }}>{state.installed ? "Ya instalada" : "Instalar"}</Btn>
      <p className="mt-2 text-center text-[12px] text-slate-500">Si tu navegador no muestra la ventana de instalación, sigue los pasos de arriba.</p>
    </Sheet>
  );
}

function PhoneApp() {
  const { state, dispatch } = useApp();
  const { tab, top, depth, dir, nav } = useNavigation();
  const [sheet, setSheet] = useState(null); // 'notifs' | 'sede' | 'install'
  const [bannerOpen, setBannerOpen] = useState(true);
  const scrollRef = useRef(null);
  const unread = state.notifications.filter((n) => n.unread).length;

  useEffect(() => { scrollRef.current?.scrollTo({ top: 0 }); }, [top, tab]);
  useEffect(() => { if (!state.toast) return; const t = setTimeout(() => dispatch({ type: "CLEAR_TOAST" }), 2600); return () => clearTimeout(t); }, [state.toast]);

  const screens = {
    home: HomeScreen, citas: CitasScreen, detail: AppointmentDetail, book: BookingFlow, tele: Telemedicine, checkin: CheckIn,
    salud: SaludScreen, hc: HistoriaClinica, labs: LabResults, rx: Prescriptions, docs: Documents,
    pagos: PagosScreen, pay: PaymentFlow, history: PaymentHistory, receipt: ReceiptView,
    cuenta: CuentaScreen, messages: Messages, notifs: Notifications,
  };
  const Screen = screens[top.screen];
  const anim = dir === "fwd" ? "anim-slide" : dir === "back" ? "anim-slide-back" : "anim-fade";

  return (
    <div className="relative flex h-full flex-col overflow-hidden bg-[#EBF5FF] text-slate-900">
      {/* Header móvil compacto */}
      <header className="z-20 shrink-0 border-b border-sky-100/80 bg-white/85 px-4 pb-2 pt-2 backdrop-blur-md">
        <div className="flex items-center justify-between">
          <button onClick={() => nav.tab("inicio")} className="flex items-baseline gap-1.5 text-left" aria-label="blui. Portal del paciente, ir a inicio">
            <span className="text-[26px] font-black leading-none tracking-tight text-slate-900">blui<span className="text-brand">.</span></span>
            <span className="whitespace-nowrap text-[11px] font-semibold leading-tight text-slate-500">Portal del<br />paciente</span>
          </button>
          <div className="flex items-center gap-1">
            <button onClick={() => setSheet("sede")} className="flex min-h-[44px] items-center gap-1 rounded-full bg-sky-50 px-3 text-[13px] ring-1 ring-sky-100" aria-label={`Sede: ${state.sede}. Cambiar sede`}>
              <MapPin size={14} className="text-brand" aria-hidden /><span className="text-slate-500">Sede:</span><b className="max-w-[84px] truncate">{state.sede}</b><ChevronDown size={14} aria-hidden />
            </button>
            <button onClick={() => setSheet("notifs")} className="relative grid h-11 w-11 place-items-center rounded-full active:bg-sky-50" aria-label={`Notificaciones, ${unread} sin leer`}>
              <Bell size={22} />
              {unread > 0 && <span className="absolute right-1.5 top-1.5 grid h-[18px] min-w-[18px] place-items-center rounded-full bg-rose-500 px-1 text-[11px] font-bold text-white">{unread}</span>}
            </button>
          </div>
        </div>
      </header>

      {/* Banners de estado */}
      {!state.online && (
        <div className="z-10 flex shrink-0 items-center gap-2 bg-slate-800 px-4 py-2 text-[13px] font-medium text-white anim-down" role="status">
          <WifiOff size={16} aria-hidden /> Sin conexión · Mostrando datos guardados en caché
        </div>
      )}
      {state.online && !state.installed && bannerOpen && (
        <div className="z-10 flex shrink-0 items-center gap-2 bg-brand px-4 py-2 text-[13px] text-white">
          <Smartphone size={16} aria-hidden />
          <span className="flex-1">Instala blui. en tu pantalla de inicio</span>
          <button onClick={() => setSheet("install")} className="min-h-[32px] rounded-full bg-white px-3 text-[13px] font-bold text-brand">Instalar</button>
          <button onClick={() => setBannerOpen(false)} aria-label="Cerrar aviso de instalación" className="grid h-8 w-8 place-items-center"><X size={16} /></button>
        </div>
      )}

      {/* Contenido */}
      <main ref={scrollRef} className="relative flex-1 overflow-y-auto overscroll-contain px-4 pb-28 pt-4">
        <div key={`${tab}-${depth}-${top.screen}`} className={anim}>
          <Screen nav={nav} params={top.params || {}} openInstall={() => setSheet("install")} />
        </div>
      </main>

      {/* Bottom Tab Bar */}
      <nav className="absolute inset-x-0 bottom-0 z-30 border-t border-sky-100 bg-white/95 px-2 pt-1.5 backdrop-blur-md" style={{ paddingBottom: "max(10px, env(safe-area-inset-bottom))" }} aria-label="Navegación principal">
        <ul className="flex">
          {TABS.map((t) => {
            const on = tab === t.k;
            return (
              <li key={t.k} className="flex-1">
                <button onClick={() => nav.tab(t.k)} aria-current={on ? "page" : undefined} className="flex min-h-[54px] w-full flex-col items-center justify-center gap-0.5 rounded-2xl">
                  <span className={`grid h-8 w-14 place-items-center rounded-full transition-all ${on ? "bg-sky-100 text-brand" : "text-slate-500"}`}><t.icon size={22} strokeWidth={on ? 2.4 : 2} aria-hidden /></span>
                  <span className={`text-[11px] font-semibold ${on ? "text-brand" : "text-slate-500"}`}>{t.label}</span>
                </button>
              </li>
            );
          })}
        </ul>
      </nav>

      {/* Toast */}
      {state.toast && (
        <div className="pointer-events-none absolute inset-x-4 bottom-24 z-40 flex justify-center anim-up" role="status" aria-live="polite">
          <span className="rounded-2xl bg-slate-900/90 px-4 py-2.5 text-center text-[14px] font-medium text-white shadow-xl">{state.toast}</span>
        </div>
      )}

      <Sheet open={sheet === "notifs"} onClose={() => setSheet(null)} title="Notificaciones"><Notifications nav={nav} embedded /></Sheet>
      <Sheet open={sheet === "sede"} onClose={() => setSheet(null)} title="Elige tu sede">
        <div className="space-y-2">
          {mockData.sedes.map((s) => (
            <button key={s} onClick={() => { dispatch({ type: "SET_SEDE", sede: s }); setSheet(null); }} className={`flex w-full min-h-[56px] items-center gap-3 rounded-2xl px-3 ring-2 ${state.sede === s ? "bg-sky-50 ring-brand" : "ring-sky-100"}`}>
              <MapPin size={20} className="text-brand" aria-hidden /><span className="flex-1 text-left text-[16px] font-semibold">Medical Care {s}</span>{state.sede === s && <Check size={20} className="text-brand" />}
            </button>
          ))}
        </div>
      </Sheet>
      <InstallModal open={sheet === "install"} onClose={() => setSheet(null)} />
    </div>
  );
}

/* Controles de demo fuera del marco del teléfono */
function DemoControls() {
  const { state, dispatch } = useApp();
  return (
    <div className="flex items-center justify-center gap-3 text-[13px]">
      <label className="flex min-h-[40px] cursor-pointer items-center gap-2 rounded-full bg-white px-3 shadow-sm ring-1 ring-sky-100">
        {state.online ? <Wifi size={16} className="text-emerald-600" aria-hidden /> : <WifiOff size={16} className="text-slate-600" aria-hidden />}
        <span className="font-semibold text-slate-700">Modo offline</span>
        <button role="switch" aria-checked={!state.online} aria-label="Simular modo offline" onClick={() => dispatch({ type: "TOGGLE_ONLINE" })}
          className={`relative h-6 w-11 rounded-full transition ${!state.online ? "bg-slate-800" : "bg-slate-300"}`}>
          <span className={`absolute top-0.5 h-5 w-5 rounded-full bg-white shadow transition-all ${!state.online ? "left-[22px]" : "left-0.5"}`} />
        </button>
      </label>
      <button onClick={() => dispatch({ type: "RESET" })} className="min-h-[40px] rounded-full bg-white px-3 font-semibold text-slate-600 shadow-sm ring-1 ring-sky-100">Reiniciar</button>
    </div>
  );
}

function useIsDesktop() {
  const q = "(min-width: 640px)";
  const [m, setM] = useState(() => typeof window !== "undefined" && window.matchMedia(q).matches);
  useEffect(() => { const mq = window.matchMedia(q); const f = () => setM(mq.matches); mq.addEventListener("change", f); return () => mq.removeEventListener("change", f); }, []);
  return m;
}

export default function App() {
  const [state, dispatch] = useReducer(reducer, initialState);
  const desktop = useIsDesktop();
  const value = useMemo(() => ({ state, dispatch }), [state]);
  return (
    <Ctx.Provider value={value}>
      <style>{`
        @keyframes fade{from{opacity:0}to{opacity:1}} @keyframes up{from{transform:translateY(24px);opacity:0}to{transform:none;opacity:1}}
        @keyframes down{from{transform:translateY(-100%)}to{transform:none}} @keyframes slide{from{transform:translateX(28px);opacity:0}to{transform:none;opacity:1}}
        @keyframes slideb{from{transform:translateX(-28px);opacity:0}to{transform:none;opacity:1}} @keyframes pop{0%{transform:scale(.6);opacity:0}70%{transform:scale(1.08)}100%{transform:scale(1);opacity:1}}
        @keyframes scan{0%,100%{top:14%}50%{top:84%}}
        .anim-fade{animation:fade .25s ease-out}.anim-up{animation:up .28s cubic-bezier(.2,.8,.2,1)}.anim-down{animation:down .25s ease-out}
        .anim-slide{animation:slide .28s cubic-bezier(.2,.8,.2,1)}.anim-slide-back{animation:slideb .28s cubic-bezier(.2,.8,.2,1)}.anim-pop{animation:pop .45s ease-out}
        .scanline{animation:scan 2s ease-in-out infinite}
        @media (prefers-reduced-motion:reduce){*{animation:none!important;transition:none!important}}
      `}</style>
      <div className="min-h-[100dvh] bg-gradient-to-br from-sky-100 via-[#EBF5FF] to-blue-100 font-sans">
        {/* Escritorio/tablet: marco de teléfono 390×844 centrado */}
        {desktop ? (
        <div className="flex min-h-[100dvh] flex-col items-center justify-center gap-4 py-6">
          <div className="text-center">
            <p className="text-[13px] font-semibold text-slate-500">Prototipo navegable · TechSinergy × Medical Care</p>
          </div>
          <DemoControls />
          <div style={{ height: "min(844px, calc(100dvh - 120px))" }} className="relative w-[390px] overflow-hidden rounded-[56px] border-[12px] border-slate-900 bg-slate-900 shadow-2xl shadow-blue-900/30">
            <div className="absolute left-1/2 top-2 z-50 h-7 w-28 -translate-x-1/2 rounded-full bg-slate-900" aria-hidden />
            <div className="flex h-full flex-col overflow-hidden rounded-[44px] bg-white">
              <div className="flex h-11 shrink-0 items-center justify-between bg-white/85 px-7 text-[14px] font-semibold" aria-hidden>
                <span>9:41</span><span className="flex items-center gap-1"><Wifi size={14} /><span className="h-3 w-6 rounded-sm border-2 border-slate-900" /></span>
              </div>
              <div className="relative flex-1 overflow-hidden"><PhoneApp /></div>
            </div>
          </div>
        </div>
        ) : (
        /* Celular real: pantalla completa */
        <div className="flex h-[100dvh] flex-col">
          <div className="shrink-0 bg-white/70 py-1.5" style={{ paddingTop: "max(6px, env(safe-area-inset-top))" }}><DemoControls /></div>
          <div className="relative flex-1 overflow-hidden"><PhoneApp /></div>
        </div>
        )}
      </div>
    </Ctx.Provider>
  );
}
