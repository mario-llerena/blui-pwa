# blui. Portal del paciente · PWA (kit para developers)

Prototipo funcional de TechSinergy (piloto Medical Care). Es el mismo código del prototipo navegable,
ya montado como **PWA real**: manifest, service worker (Workbox) e íconos.

## 1. Correr en local (5 minutos)

```bash
npm install
npm run dev          # abre http://localhost:5173 (y la IP de tu red para probar en el celular)
```

Datos ficticios con API simulada:

```bash
npm run mock-api     # json-server en http://localhost:4000 con mock-api/db.json
cp .env.example .env # y pon VITE_API_URL=http://localhost:4000
```

Probar la PWA real (instalación + offline): `npm run build && npm run preview`, abrir en Chrome,
DevTools > Application > Manifest / Service Workers. En el celular necesitas HTTPS (ver despliegue).

## 2. Estructura

| Archivo | Qué es |
|---|---|
| `src/App.jsx` | Toda la UI. `mockData` arriba, estado global (`useReducer`) y pantallas. |
| `src/api/client.js` | Capa de datos. Si `VITE_API_URL` está vacío usa `mockData`; si no, llama a la API. |
| `mock-api/db.json` | Los mismos datos del prototipo para `json-server`. |
| `vite.config.js` | Plugin PWA: manifest, caché offline (`NetworkFirst` para `/api`). |
| `.github/workflows/deploy-pages.yml` | Despliegue automático a GitHub Pages. |
| `amplify.yml` | Despliegue en AWS Amplify Hosting. |

## 3. De demo a datos reales (orden recomendado)

1. **Quitar las simulaciones del prototipo**: el toggle "Modo offline" (usar `navigator.onLine` y eventos
   `online/offline`), el banner "Instalar" (usar el evento `beforeinstallprompt` en Android y las
   instrucciones en iOS) y los `setTimeout` de pago/check-in.
2. **Cargar datos con `api.*`**: en `App` hacer `useEffect` → `api.getAppointments()` etc. y
   despachar `LOAD_*` al reducer. Las pantallas no cambian.
3. **Acciones** (`BOOK`, `PAY`, `CANCEL`, `RESCHEDULE`, `CHECKIN`) llaman primero a la API y luego al reducer.
4. **Login** con Amazon Cognito (DNI + OTP por SMS/correo) y token `Bearer` en `client.js`.

## 4. Endpoints mínimos

| Método | Ruta | Pantalla |
|---|---|---|
| GET | `/patients/me` | Inicio, Mi Salud, Cuenta |
| GET | `/appointments` | Inicio, Citas |
| POST | `/appointments` | Reserva |
| PATCH / DELETE | `/appointments/:id` | Reprogramar / Cancelar |
| POST | `/appointments/:id/checkin` | Check-in (valida el QR de la sede) |
| GET | `/specialties`, `/doctors?spec=`, `/slots?doctorId=&day=` | Reserva |
| GET | `/labs`, `/prescriptions`, `/documents` | Mi Salud |
| POST | `/payments` | Pagos (el backend crea el cargo en la pasarela) |
| GET | `/receipts` | Boletas |
| GET | `/notifications` | Campana |

## 5. Despliegue

- **GitHub Pages** (demo gratis con datos ficticios): repo > Settings > Pages > Source: GitHub Actions. Push a `main`.
- **AWS Amplify Hosting** (recomendado para piloto y producción): conectar el repo de GitHub, rama `main` = producción,
  rama `dev` = pruebas. HTTPS y dominio propio incluidos.

Reglas: nunca guardar datos de tarjeta (usar tokenización de la pasarela); la historia clínica es dato sensible
(Ley 29733): HTTPS, cifrado en reposo, consentimiento y registro de accesos.
