import { defineStore } from "pinia";

export const SERVER_INVITE = 1 << 0;
export const SERVER_SHARE = 1 << 1;
export const SERVER_ADMIN = 1 << 2;
export const SERVER_SHIBBOLETH = 1 << 3;
export const SERVER_WAPI = 1 << 4;
export const SERVER_REGISTER = 1 << 5;
export const SERVER_MULTIPLE = 1 << 6;
export const SERVER_DISCOVERY = 1 << 7;
export const APP_IS_STRICT = 1 << 0;
export const APP_USE_SHIBBOLETH = 1 << 1;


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
export interface ShibOrg {
  entityID: string;
  name: string;
  logo?: string | null;
}
export const useConfigStore = defineStore("config", {
  state: () => ({
    serverFlags: 0,
    appFlags: 0,
    licenseUrl: null as string | null,
    purchaseUrl: null as string | null,
    servers: {} as Record<string, string>,
    inlineEditableExt: [] as string[],
    usernameMode: "both" as "email" | "username" | "both",
    useShibboleth: false,
    discoUrl: null as string | null,
    shibOrganizations: [] as ShibOrg[],
    loadingOrgs: false,
    selectedIdp: null as string | null,
    appName: import.meta.env.VITE_APPNAME,
  }),
  getters: {
    hasInvite: (s) => !!(s.serverFlags & SERVER_INVITE),
    hasRegister: (s) => !!(s.serverFlags & SERVER_REGISTER),
    hasAdmin: (s) => !!(s.serverFlags & SERVER_ADMIN),
    hasShibboleth: (s) => !!(s.serverFlags & SERVER_SHIBBOLETH),
    hasMultiple: (s) => !!(s.serverFlags & SERVER_MULTIPLE),
    hasDiscovery: (s) => !!(s.serverFlags & SERVER_DISCOVERY),
    hasShare: (s) => !!(s.serverFlags & SERVER_SHARE),
    isStrict: (s) => !!(s.appFlags & APP_IS_STRICT),
  },
});