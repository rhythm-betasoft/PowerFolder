import { defineStore } from "pinia";
import router from "@/router"

import { apiClient } from "@/plugins/api";
export const STORE_USERNAME = 1 << 0;
export const STORE_PASSWORD = 1 << 1;
export const STORE_SERVER = 1 << 2;
export const STORE_TOKEN = 1 << 3;
export const STORE_IDPNAME = 1 << 4;
export const STORE_IDPURL = 1 << 5;
export const STORE_FLAGS = 1 << 6;
export const STORE_LANG = 1 << 7;
export const STORE_FAVORITES = 1 << 8;
export const STORE_COLORS = 1 << 9;
export const STORE_KEY = 1 << 10;
export const STORE_ALL =
  STORE_USERNAME |
  STORE_PASSWORD |
  STORE_TOKEN |
  STORE_SERVER |
  STORE_IDPNAME |
  STORE_IDPURL |
  STORE_FLAGS |
  STORE_LANG |
  STORE_FAVORITES |
  STORE_COLORS |
  STORE_KEY;
export const useAuthStore = defineStore("auth", {
  state: () => ({
    accessToken: null as string | null,
    csrf: null as string | null,
    sessionId: null as string | null,
    username: null as string | null,
    password: null as string | null,
    serverURL: null as string | null,
    idpName: null as string | null,
    idpURL: null as string | null,
    lang: null as string | null,
    favorites: [] as string[],
    colors: [] as string[],
    flags: STORE_ALL,
    accountId: null as string | null,
  }),
  getters: {
    isAuthenticated: (s) => !!s.accessToken,
  },
  actions: {
    setAuthData(data: {
      token?: string;
      csrf?: string;
      sessionId?: string;
      username?: string;
      password?: string;
      serverURL?: string;
      idpName?: string;
      idpURL?: string;
      user?: any;
      accountId?: string;
    }) {
      const f = this.flags;
      if (f & STORE_TOKEN) {
        this.accessToken = data.token ?? this.accessToken;
        this.csrf = data.csrf ?? this.csrf;
        this.sessionId = data.sessionId ?? this.sessionId;
      }
      if (f & STORE_SERVER) {
        this.serverURL = data.serverURL ?? this.serverURL;
      }
      if (f & STORE_USERNAME) {
        this.username = data.username ?? this.username;
      }
      if (f & STORE_PASSWORD) {
        this.password = data.password ?? this.password;
      }
      if (f & STORE_IDPNAME) {
        this.idpName = data.idpName ?? this.idpName;
      }
      if (f & STORE_IDPURL) {
        this.idpURL = data.idpURL ?? this.idpURL;
      }
      this.accountId = data.accountId ?? this.accountId;
    },
    restoreData() {
      console.log("!@#$%^&*()_+")
      
      if (this.accessToken) {
        router.push("/home");
        console.log("Restoring session with token:", this.accessToken);
        return true;
      } else {
        console.log("No token found, user must login");
        this.logout();
        return false;
      }
    },
    clearStorage() {
      this.$reset();
    },
    

logout() {



apiClient.post("/logout")
.then(() => {
this.clearStorage();
router.push("/"); })
.catch((err) => {
console.error("Logout failed:", err);

router.push("/");
});}
  },
  persist: true,
});
