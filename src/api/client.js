// Capa de acceso a datos. Las pantallas NO deben llamar fetch directamente:
// usan estas funciones. Si no hay VITE_API_URL, se devuelve mockData (demo).
import { mockData } from "../App.jsx";

const BASE = import.meta.env.VITE_API_URL;

async function http(path, options = {}) {
  const res = await fetch(`${BASE}${path}`, {
    headers: { "Content-Type": "application/json", ...(options.token ? { Authorization: `Bearer ${options.token}` } : {}) },
    ...options,
  });
  if (!res.ok) throw new Error(`API ${res.status}: ${path}`);
  return res.json();
}

export const api = {
  getPatient: () => (BASE ? http("/patients/me") : Promise.resolve(mockData.patient)),
  getAppointments: () => (BASE ? http("/appointments") : Promise.resolve(mockData.appointments)),
  getSpecialties: () => (BASE ? http("/specialties") : Promise.resolve(mockData.specialties)),
  getDoctors: (spec) => (BASE ? http(`/doctors?spec=${spec}`) : Promise.resolve(mockData.doctors.filter((d) => d.spec === spec))),
  getSlots: (doctorId, day) => (BASE ? http(`/slots?doctorId=${doctorId}&day=${day}`) : Promise.resolve(mockData.slots)),
  createAppointment: (body) => (BASE ? http("/appointments", { method: "POST", body: JSON.stringify(body) }) : Promise.resolve({ id: "a" + Date.now(), ...body })),
  getLabs: () => (BASE ? http("/labs") : Promise.resolve(mockData.labs)),
  getPrescriptions: () => (BASE ? http("/prescriptions") : Promise.resolve(mockData.prescriptions)),
  getReceipts: () => (BASE ? http("/receipts") : Promise.resolve(mockData.receipts)),
  // El cobro real lo hace la pasarela (Niubiz / Izipay / Culqi / Mercado Pago) desde el backend.
  payAppointment: (id, method) => (BASE ? http(`/payments`, { method: "POST", body: JSON.stringify({ appointmentId: id, method }) }) : Promise.resolve({ ok: true })),
};
