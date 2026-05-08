<template>
  <ion-page>
    <AppHeader />
    <ion-content class="ion-padding login-page">
      <img :src="logoPath" class="logo" />
      <div v-if="configStore.useShibboleth">
        <ion-item>
          <ion-select
            :placeholder="$t('input_organization')"
            v-model="selectedIdp"
            @click="loadOrganizations"
          >
            <ion-select-option
              v-for="org in configStore.shibOrganizations"
              :key="org.entityID"
              :value="org.entityID"
            >
              {{ org.name }}
            </ion-select-option>
          </ion-select>
        </ion-item>
        <ion-button class="login-button" expand="block" @click="doLogin">{{
          $t("button_log_in")
        }}</ion-button>
      </div>
      <div v-else>
        <ion-list>
          <!-- <ion-item>
            <ion-input placeholder="Server" v-model="serverUrl" />
          </ion-item> -->
          <ion-item>
            <ion-input :placeholder="$t('placeholder_email')" v-model="username" />
          </ion-item>
          <ion-item>
            <ion-input
              :placeholder="$t('placeholder_password')"
              type="password"
              v-model="password"
            />
          </ion-item>
          <!-- <ion-item v-if="configStore.hasRegister">
            <ion-checkbox v-model="registerNewAccount">Register new account</ion-checkbox>
          </ion-item> -->
        </ion-list>
        <ion-button class="login-button" expand="block" @click="doLogin">{{
          $t("button_log_in")
        }}</ion-button>
      </div>
      <ion-label class="mt-5">{{ appVersion }}</ion-label>
    </ion-content>
  </ion-page>
</template>
<script setup lang="ts">
import { ref, onMounted } from "vue";
import { useConfigStore, SERVER_DISCOVERY } from "@/store/config";
import { parseServerConfig } from "@/services/config";

import AppHeader from "@/components/AppHeader.vue";
import {
  IonList,
  IonInput,
  IonPage,
  IonItem,
  IonButton,
  IonContent,
  IonSelect,
  IonSelectOption,
  IonLabel,
} from "@ionic/vue";
import { loginPlain, loginDiscovery, loginECP, register } from "@/services/login";
import { apiClient } from "@/plugins/api";
import { useRouter } from "vue-router";
import { useAuthStore } from "@/store/auth";
const authStore = useAuthStore();
const configStore = useConfigStore();
const username = ref("");
const password = ref("");
const selectedIdp = ref(null);
const router = useRouter();

const registerNewAccount = ref(false);
const logoPath = `${import.meta.env.VITE_ASSETS_PATH}/logo.png`;
const appVersion = import.meta.env.VITE_APP_VERSION;
const doLogin = async () => {
  if (registerNewAccount.value) {
    await register(username.value, password.value);
  } else if (configStore.useShibboleth && selectedIdp.value) {
    await loginECP(selectedIdp.value);
  } else if (username.value && password.value) {
    await loginPlain(username.value, password.value);
  } else if (configStore.serverFlags & SERVER_DISCOVERY) {
    console.log("Attempting discovery login with username2:", username.value);
    await loginDiscovery(username.value, password.value);
  }
  if (authStore.isAuthenticated) {
    router.push("/home");
  }
};
const loadOrganizations = () => {
  if (configStore.loadingOrgs || !configStore.discoUrl) return;
  configStore.loadingOrgs = true;
  apiClient
    .get(`${configStore.discoUrl}?_=${Date.now()}`)
    .then(({ data }) => {
      configStore.shibOrganizations = data.map((org: any) => ({
        entityID: org.entityID,
        name:
          org.DisplayNames?.find((d: any) => d.lang === "en")?.value ||
          org.DisplayNames?.[0]?.value ||
          org.entityID,
        logo: org.Logos?.[0]?.value || null,
      }));
      configStore.loadingOrgs = false;
    })
    .catch((err) => {
      console.error("Failed to load organizations:", err);
      configStore.loadingOrgs = false;
    });
};

onMounted(() => {
  // authStore.restoreData();
  parseServerConfig();
});
</script>
<style scoped>
.logo {
  width: 200px;
  margin: 30px auto;
  display: block;
  margin-top: 50px;
}

.login-button {
  --background: #12222f;
  --color: #ffffff;
}
</style>
