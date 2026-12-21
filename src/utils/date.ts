// Fecha de hoy en formato YYYY-MM-DD (hora local, no UTC)
export function todayISO(): string {
  const now = new Date();
  const month = String(now.getMonth() + 1).padStart(2, "0");
  const day = String(now.getDate()).padStart(2, "0");
  return `${now.getFullYear()}-${month}-${day}`;
}

// Hora actual en formato HH:mm
export function nowTime(): string {
  const now = new Date();
  return `${String(now.getHours()).padStart(2, "0")}:${String(now.getMinutes()).padStart(2, "0")}`;
}

// "2026-12-19" → "19/12/2026"
export function formatDate(iso: string): string {
  const [year, month, day] = iso.split("-");
  return `${day}/${month}/${year}`;
}

// "08:05:00" → "08:05"
export function formatTime(time: string | null): string {
  return time ? time.slice(0, 5) : "—";
}

// "08:05" → "08:05:00" (el backend espera la hora con segundos)
export function toApiTime(time: string): string {
  return time.length === 5 ? `${time}:00` : time;
}
