import axios from "axios";
import { useAuthStore } from "@/store/auth";

export const apiClient = axios.create({
  baseURL: import.meta.env.VITE_BASEURL,
});
const appVersion = import.meta.env.VITE_APP_VERSION
apiClient.interceptors.request.use((config) => {
  const authStore = useAuthStore();

  config.headers["Accept"] = "application/json";
  config.headers["App-Version"] = appVersion;

  if (!config.url?.includes("/login")) {
    if (authStore.accessToken) {
      config.headers["Token"] = authStore.accessToken;
    }
    if (authStore.csrf) {
      config.headers["X-CSRFToken"] = authStore.csrf;
    }
  }

  if (!(config.data instanceof URLSearchParams)) {
    config.headers["Content-Type"] = "application/json";
  }

  return config;
});

apiClient.interceptors.response.use(
  (response) => response,
  (error) => {
    const authStore = useAuthStore();
    if (error?.response?.status === 401 || error?.response?.status === 403 && authStore) {
      authStore.logout();
    }
    return Promise.reject(error);
  }
);