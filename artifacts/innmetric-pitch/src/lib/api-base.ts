const value = (import.meta.env.VITE_DEMO_API_BASE ?? "").trim().replace(/\/+$/, "");

export const API_BASE = value.startsWith("/") && !value.startsWith("//") ? value : "/api";
