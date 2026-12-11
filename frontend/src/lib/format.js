export const TOKEN_KEY = "moneta_token";
export const USER_KEY = "moneta_user";

export const MONTHS = [
  "January", "February", "March", "April", "May", "June",
  "July", "August", "September", "October", "November", "December",
];

export const MONTHS_SHORT = [
  "Jan", "Feb", "Mar", "Apr", "May", "Jun",
  "Jul", "Aug", "Sep", "Oct", "Nov", "Dec",
];

export const CATEGORY_COLORS = [
  "#2e7d5b", "#b5543e", "#c99a3f", "#5b6f9e",
  "#8a6a4f", "#6f7f4a", "#a35f77", "#4f7f7a",
];

const inr = new Intl.NumberFormat("en-IN", {
  style: "currency",
  currency: "INR",
  minimumFractionDigits: 0,
  maximumFractionDigits: 2,
});

const inrCompact = new Intl.NumberFormat("en-IN", {
  notation: "compact",
  style: "currency",
  currency: "INR",
  maximumFractionDigits: 1,
});

export const num = (value) => {
  const parsed = Number(value);
  return Number.isFinite(parsed) ? parsed : 0;
};

export const money = (value) => inr.format(num(value));

export const compactMoney = (value) => inrCompact.format(num(value));

export const formatDate = (iso) => {
  if (!iso) return "—";
  const parsed = new Date(`${iso}T00:00:00`);
  if (Number.isNaN(parsed.getTime())) return String(iso);
  return parsed.toLocaleDateString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
};

export const todayLocal = () => {
  const now = new Date();
  const month = String(now.getMonth() + 1).padStart(2, "0");
  const day = String(now.getDate()).padStart(2, "0");
  return `${now.getFullYear()}-${month}-${day}`;
};

export const monthName = (month) => MONTHS[month - 1] || "";

export const currentPeriod = () => {
  const now = new Date();
  return { month: now.getMonth() + 1, year: now.getFullYear() };
};

export const apiError = (error) => {
  const detail = error?.response?.data?.detail;
  if (Array.isArray(detail)) {
    return detail
      .map((item) => item?.msg || item?.message || String(item))
      .filter(Boolean)
      .join(" · ");
  }
  if (typeof detail === "string" && detail.trim()) return detail;
  if (error?.code === "ECONNABORTED") return "The request timed out. Try again.";
  if (!error?.response) {
    return "Cannot reach the API. Check that the FastAPI server is running and VITE_API_BASE_URL is correct.";
  }
  return error?.message || "Something went wrong.";
};

export const trimTrend = (rows, year) => {
  if (!Array.isArray(rows) || !rows.length) return [];
  const now = new Date();
  const lastMonth = year === now.getFullYear() ? now.getMonth() + 1 : 12;
  return rows.slice(0, Math.max(1, lastMonth));
};

export const hasFlow = (rows) =>
  Array.isArray(rows) &&
  rows.some((row) => num(row.income) > 0 || num(row.expense) > 0);

export const clampPercent = (value) => Math.max(0, Math.min(100, num(value)));
