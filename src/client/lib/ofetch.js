import { ofetch } from "ofetch";
import { logout } from "./auth";


export const oFetch = ofetch.create({
  baseURL: "/api",
  credentials: "include",

  async onRequest({ options }) {
    // Detect FormData
    const isFormData = options.body instanceof FormData;

    // Only set JSON header if NOT FormData
    options.headers = {
      ...(isFormData ? {} : { "Content-Type": "application/json" }),
      ...options.headers,
    };
  },

  onResponseError({ response }) {
    const status = response?.status;

    if (status === 401 || status === 403) {
      logout();
    }
  },
});

