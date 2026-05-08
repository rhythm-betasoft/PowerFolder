import { apiClient } from "@/plugins/api";
import { Browser } from "@capacitor/browser";
import { useAuthStore } from "@/store/auth";


export function loginComplete(data: any) {
  const authStore = useAuthStore();
  console.log("Login response data:", data);

  if (!data?.account?.token) {
    console.warn("Login response missing token", data);
    return;
  }

  const { account, jsessionid, serverURL } = data;

  authStore.setAuthData({
    token: account.token,
    csrf: account.CSRFToken,
    sessionId: jsessionid,
    serverURL: serverURL,          
    accountId: account.ID,         
    username: account.username,
    user: account,
  });

  console.log("Login complete:", {
    token: account.token,
    csrf: account.CSRFToken,
    sessionId: jsessionid,
    username: account.username,
    accountId: account.ID,
    serverURL: serverURL,
  });
}
export function loginPlain(username: string, password: string) {
  const form = new URLSearchParams();
  form.append("nodeID", "devel");
  form.append("autoLogin", "true")
  form.append("Username", username);
  form.append("Password", password);
  form.append("json", "1");

  return apiClient
    .post("/login", form, {
      headers: {
        "Content-Type": "application/x-www-form-urlencoded",
        "App-Version": import.meta.env.VITE_APP_VERSION, 
      },
    })
    .then(({ data, status }) => {
      
      if (status === 200 && data?.account?.token) {
        loginComplete(data);
      } else {
        console.error("Login failed: invalid credentials or missing token", data);
      }
    })
    .catch((err) => {
      const code = err.response?.status;
      if (code === 401 || code === 403) {
        console.error("Incorrect credentials");
      } else if (code === 412) {
        console.error("Outdated app detected. Update required.");
      } else {
        console.error("Login request failed:", err);
      }
    });
}

export function loginDiscovery(username: string, password: string) {
  console.log("Starting discovery login for username:", username);
  const payload = { nodeID: "devel", Username: username, json: 1 };

 return apiClient
    .post("/login?discovery=1", payload)
    .then(() => {
      loginPlain(username, password);
    })
    .catch((err) => {console.error("Discovery login failed:", err)
    });
}

export function loginECP(entityID: string) {
  const baseURL = apiClient.defaults.baseURL;
  const url = `${baseURL}/Shibboleth.sso/Login?SAMLDS=1&target=${baseURL}/login/shibboleth/android&entityID=${encodeURIComponent(
    entityID
  )}`;

  Browser.open({ url, windowName: "_system" }).then(() => {
    console.log("SSO window opened:", url);
  });
 return ;
}

export function register(username: string, password: string) {
  const params = {
    Email: username,
    Password: password,
    PasswordConfirm: password,
    GTCAgree: true,
    Register: true,
  };

  return apiClient
    .get("/register", { params, headers: { "App-Version": "23.3.12" } })
    .then(({ data }) => {
      console.log("Registration successful", data);
      return data;
    })
    .catch((err) => {
      console.error("Registration failed", err);
    });
}

// export function loginDummy() {
//   const authStore = useAuthStore();

//   authStore.setAuthData({
//     token: "1QshFjKiRPttcwma4ZgCU-11EtsiDyh15RjfJJqFdmkdcAt4NFteRbzULCbkCRuUMWjtwULH6mg",
//     csrf: "YWuprQedVSF2pyDxZPh2",
//     sessionId: "Qki7YguUp6QBvuDbwBkeq79bhcby80281moqzhxrmovgl44",
//     serverURL: "https://cloud.powerfolder.com", 
//     accountId: "2YFoNNae6321raPXryuu",
//     username: "mandeep@yopmail.com",
//     user: {
//       ID: "2YFoNNae6321raPXryuu",
//       username: "mandeep@yopmail.com",
//       displayName: "mandeep",
//       agreeToS: false,
//       CSRFToken: "YWuprQedVSF2pyDxZPh2",
//       token: "1QshFjKiRPttcwma4ZgCU-11EtsiDyh15RjfJJqFdmkdcAt4NFteRbzULCbkCRuUMWjtwULH6mg"
//     },
//   });

//   console.log("Dummy login complete with real response data");
// }
