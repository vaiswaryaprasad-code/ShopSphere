
const rawBaseUrl =
  import.meta.env.VITE_API_URL || "https://shopsphere-nv7i.onrender.com";

export const API_BASE_URL = rawBaseUrl.replace(/\/+$/, "");
export const API_URL = `${API_BASE_URL}/api`;
