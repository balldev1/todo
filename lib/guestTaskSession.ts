// เก็บ task ของ guest ใน session
const KEY = "guest-task-log";

export const getGuestTaskLog = () => {
  if (typeof window === "undefined") return null;

  const raw = sessionStorage.getItem(KEY);
  if (!raw) return null;

  return JSON.parse(raw);
};

export const saveGuestTaskLog = (payload: any) => {
  sessionStorage.setItem(KEY, JSON.stringify(payload));
};
