import {
  useConfigStore,
  SERVER_INVITE,
  SERVER_REGISTER,
  SERVER_ADMIN,
  SERVER_SHIBBOLETH,
  SERVER_MULTIPLE,
  SERVER_DISCOVERY,
  SERVER_SHARE,
  APP_IS_STRICT,
  APP_USE_SHIBBOLETH,
} from "@/store/config";

import { apiClient } from "@/plugins/api";



const getValue = (key: string, data: string): string | null => {
  const lines = data.split(/\r?\n/);

  for (const line of lines) {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith("#")) continue;

    if (trimmed.startsWith(key + "=")) {
      return trimmed.substring(key.length + 1).trim();
    }
  }

  return null;
};

// const getColor = (data: string, key: string): string | null => {
//   const match = data.match(new RegExp(`${key}=([^\\r\\n]+)`));
//   return match ? match[1].trim() : null;
// };

// const applyColors = (colors: any) => {
//   if (!colors) return;

//   const root = document.documentElement;

//   if (colors.primary) root.style.setProperty("--pf-primary", colors.primary);
//   if (colors.secondary) root.style.setProperty("--pf-secondary", colors.secondary);
//   if (colors.background) root.style.setProperty("--pf-background", colors.background);
//   if (colors.border) root.style.setProperty("--pf-border", colors.border);
//   if (colors.text) root.style.setProperty("--pf-text", colors.text);
// };


export async function parseServerConfig() {
  const configStore = useConfigStore();

  try {
    const response = await apiClient.get(
      `/client_deployment/Default.config?_=${Date.now()}`,
      { responseType: "text" }
    );

    const data = response.data;


    configStore.serverFlags = 0;
    configStore.appFlags = 0;
    configStore.useShibboleth = false;
    configStore.discoUrl = null;
    configStore.shibOrganizations = [];


    if (/server.invite.enabled\s*=\s*true/i.test(data)) {
      configStore.serverFlags |= SERVER_INVITE;
    }

    if (/server.register.enabled\s*=\s*true/i.test(data)) {
      configStore.serverFlags |= SERVER_REGISTER;
    }

    if (/security.permissions.show_folder_admin\s*=\s*true/i.test(data)) {
      configStore.serverFlags |= SERVER_ADMIN;
    }

    if (/web.public.allowed\s*=\s*true/i.test(data)) {
      configStore.serverFlags |= SERVER_SHARE;
    }

    if (/security.permissions.strict\s*=\s*true/i.test(data)) {
      configStore.appFlags |= APP_IS_STRICT;
    }

    if (getValue("server.federation.login_enabled", data) === "true") {
      configStore.serverFlags |= SERVER_DISCOVERY;
    }


    const serversRaw = getValue("server.connection.urls", data);
    if (serversRaw) {
      configStore.servers = {};

      serversRaw.split(";").forEach((s) => {
        const [k, v] = s.split("=");
        if (k && v) configStore.servers[k.trim()] = v.trim();
      });

      if (Object.keys(configStore.servers).length > 0) {
        configStore.serverFlags |= SERVER_MULTIPLE;
      }
    }


    const usernameField = getValue("server.username.isemail", data);
    if (usernameField === "true") configStore.usernameMode = "email";
    else if (usernameField === "both") configStore.usernameMode = "both";
    else configStore.usernameMode = "username";


    const serverUrl = getValue("server.url", data);
    if (serverUrl) {
      apiClient.defaults.baseURL = serverUrl;
      // localStorage.setItem("serverURL", serverUrl);
    }


    const discoUrl = getValue("server.idp.disco_feed.url", data);
    const isValidSSO = discoUrl && discoUrl.startsWith("http");

    if (isValidSSO) {
      configStore.serverFlags |= SERVER_SHIBBOLETH;
      configStore.appFlags |= APP_USE_SHIBBOLETH;
      configStore.useShibboleth = true;
      configStore.discoUrl = discoUrl;
    }

    console.log("FINAL CONFIG STATE:", {
      serverFlags: configStore.serverFlags,
      appFlags: configStore.appFlags,
      usernameMode: configStore.usernameMode,
      useShibboleth: configStore.useShibboleth,
      discoUrl: configStore.discoUrl,
    });
  } catch (error) {
    console.error("parseServerConfig failed:", error);
  }
}


// export async function parseSkinConfig() {
//   try {
//     const versionRes = await apiClient.get("/skin/version", {
//       headers: { "App-Version": import.meta.env.VITE_APP_VERSION },
//       responseType: "text",
//     });

//     const version = versionRes.data;

//     if (version.includes("Bluberry")) {
//       console.log("Skin skipped due to version:", version);
//       return null;
//     }

//     const configRes = await apiClient.get("/skin/Default.config", {
//       headers: { "App-Version": import.meta.env.VITE_APP_VERSION },
//       responseType: "text",
//     });

//     const data = configRes.data;

//     const colors = {
//       primary: getColor(data, "web.color.primary"),
//       secondary: getColor(data, "web.color.secondary"),
//       background: getColor(data, "web.color.background"),
//       border: getColor(data, "web.color.border"),
//       text: getColor(data, "web.color.text"),
//     };


//     applyColors(colors);

//     console.log("Skin loaded:", colors);

//     return colors;
//   } catch (e) {
//     console.error("parseSkinConfig failed:", e);
//     return null;
//   }
// }