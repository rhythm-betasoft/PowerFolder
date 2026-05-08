<template>
  <IonPage>
    <AppHeader />
    <ion-content>
      <div class="account-settings" v-if="accountInfo">
        <ion-grid>
          <ion-row>
            <ion-col size="4" class="account-image">
              <ion-icon name="person-circle-outline" class="profile-icon"></ion-icon>
            </ion-col>

            <ion-col size="8" class="storage">
              <p class="section-title">{{ $t("storage") }}</p>
              <ion-progress-bar
                :value="accountInfo.spaceUsed / accountInfo.spaceAllowed"
              ></ion-progress-bar>
              <p class="storage-text">
                {{ Utils.formatBytes(accountInfo?.spaceUsed) }} {{ $t("of") }}
                {{ Utils.formatBytes(accountInfo?.spaceAllowed) }}
                ({{ storagePercent }}% {{ $t("used") }})
              </p>
              <ion-button
                @click="openUpgradePage"
                size="small"
                expand="block"
                color="dark"
                >{{ $t("upgrade_account") }}</ion-button
              >
            </ion-col>
          </ion-row>
        </ion-grid>
      </div>
      <ion-list>
        <ion-item>
          <ion-text>
            <h4>{{ accountInfo?.firstname }}</h4>
          </ion-text>
        </ion-item>

        <ion-item>
          <ion-label position="stacked">
            <ion-checkbox class="item-heading" v-model="showSyncNotifications">
              {{ $t("label_notifications") }}
            </ion-checkbox>
          </ion-label>
          <ion-text color="medium"> {{ $t("description_notification") }} </ion-text>
        </ion-item>
        <ion-item>
          <ion-label position="stacked" class="item-heading">
            {{ $t("user_name_info") }}
          </ion-label>
          <ion-text>{{ accountInfo?.username }}</ion-text>
        </ion-item>
        <ion-item button @click="presentLogoutAlert">
          <ion-label position="stacked" class="item-heading">
            {{ $t("label_log_out") }}
          </ion-label>
          <ion-text color="medium">
            {{ $t("description_log_out") }}
          </ion-text>
        </ion-item>
        <ion-item button @click="presentResetCacheAlert">
          <ion-label position="stacked" class="item-heading">
            {{ $t("label_clear") }}
          </ion-label>
          <ion-text color="medium"> {{ $t("description_clear") }} </ion-text>
        </ion-item>
        <ion-item>
          <ion-label position="stacked" class="item-heading">
            {{ $t("label_version") }}
          </ion-label>
          <ion-text color="medium">
            {{ appVersion }}
          </ion-text>
        </ion-item>
        <ion-item button @click="presentCloseAccountAlert">
          <ion-label position="stacked" class="item-heading">
            {{ $t("label_manage_account") }}
          </ion-label>
          <ion-text color="medium"> {{ $t("label_close_account") }} </ion-text>
        </ion-item>
      </ion-list>
    </ion-content>
  </IonPage>
</template>
<script setup lang="ts">
import { ref, computed, onMounted, getCurrentInstance } from "vue";
import AppHeader from "@/components/AppHeader.vue";
import {
  IonPage,
  IonButton,
  IonProgressBar,
  IonGrid,
  IonRow,
  IonCol,
  IonItem,
  IonLabel,
  IonCheckbox,
  IonIcon,
  IonContent,
  IonText,
  IonList,
  alertController,
} from "@ionic/vue";
import { apiClient } from "@/plugins/api";
import { useAuthStore } from "@/store/auth";
import Utils from "@/services/utils";
import { resetData } from "@/services/fileOperations";
import { Browser } from "@capacitor/browser";
const { proxy } = getCurrentInstance()!;
const t = proxy.$t;
const appVersion = import.meta.env.VITE_APP_VERSION;
const authStore = useAuthStore();
const accountInfo = ref<any>(null);
const showSyncNotifications = ref(false);
const fetchAccountInfo = () => {
  apiClient
    .get("/api/accounts", {
      params: { id: authStore.accountId, action: "getInfo", _: Date.now() },
    })
    .then(({ data }) => {
      accountInfo.value = data.ResultSet.Result[0];
      console.log(accountInfo.value);
      console.log(accountInfo.value.firstname);
    })
    .catch((err) => {
      console.error("Failed to fetch account info:", err);
    });
};
const presentLogoutAlert = async () => {
  const alert = await alertController.create({
    header: t("dialog_caption_log_out"),
    message: t("dialog_description_log_out"),
    buttons: [
      { text: t("button_cancel"), role: "cancel" },
      {
        text: t("button_ok"),
        handler: () => {
          authStore.logout();
        },
      },
    ],
  });
  await alert.present();
};

const presentResetCacheAlert = async () => {
  const alert = await alertController.create({
    header: t("dialog_caption_clear"),
    message: t("dialog_description_clear"),
    buttons: [
      { text: t("button_cancel"), role: "cancel" },
      {
        text: t("button_ok"),
        handler: () => {
          resetData();
        },
      },
    ],
  });
  await alert.present();
};
const storagePercent = computed(() =>
  accountInfo.value
    ? ((accountInfo.value.spaceUsed / accountInfo.value.spaceAllowed) * 100).toFixed(2)
    : 0
);
const presentCloseAccountAlert = async () => {
  const alert = await alertController.create({
    header: t("label_close_account"),
    message: t("dialog_description_close_account"),
    buttons: [
      { text: t("button_cancel"), role: "cancel" },
      {
        text: t("button_ok"),
        handler: async () => {
          await requestCloseAccount();
        },
      },
    ],
  });
  await alert.present();
};
const requestCloseAccount = async () => {
  try {
    await apiClient.post(
      "/api/accounts",
      { action: "requestClose" },
      { headers: { "App-Version": appVersion } }
    );
    console.log("Account closure requested");
    authStore.logout();
  } catch (err: any) {
    console.error("Close Account error:", err.message);
  }
};
const openUpgradePage = async () => {
  const finalUrl = import.meta.env.VITE_BASEURL + "/upgrade";
  await Browser.open({
    url: finalUrl,
  });
};
onMounted(() => {
  fetchAccountInfo();
});
</script>

<style scoped>
.profile-icon {
  font-size: 120px;
  color: #666;
  margin-left: -20px;
}

.account-image {
  text-align: center;
}

.account-settings {
  padding: 16px;
}

.account-name {
  margin-top: 8px;
  font-weight: 600;
  font-size: 16px;
}

.section-title {
  font-weight: bold;
  margin-bottom: 6px;
}

.storage-text {
  margin: 8px 0;
  font-size: 14px;
  color: #555;
}

.item-heading {
  font-size: 18px;
  font-weight: 600;
  margin-bottom: 4px;
}

ion-text {
  font-size: 14px;
  color: #444;
}
</style>
