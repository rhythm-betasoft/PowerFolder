<template>
  <ion-header class="ion-no-border" :translucent="true">
    <ion-toolbar>
      <ion-buttons slot="start">
        <ion-button @click="goToHome" fill="clear" color="medium">
          <img src="/img/actionbar/home.png" alt="home" class="action-icon" />
        </ion-button>
      </ion-buttons>
      <ion-title class="left-title">{{ appName }}</ion-title>
      <ion-buttons slot="end">
        <ion-button fill="clear" color="medium">
          <img src="/img/actionbar/search.png" alt="search" class="action-icon" />
        </ion-button>
        <ion-button fill="clear" color="medium" @click="openMenu">
          <img src="/img/actionbar/overflow.png" alt="dots" class="action-icon" />
        </ion-button>
      </ion-buttons>
    </ion-toolbar>
  </ion-header>
  <ion-popover :is-open="showMenu" :event="menuEvent" @didDismiss="showMenu = false">
    <ion-content>
      <ion-list>
        <ion-item button>{{ $t("action_button_download") }}</ion-item>
        <ion-item button>{{ $t("action_button_sync") }}</ion-item>
        <ion-item button @click="goToMyAccount">{{ $t("my_account") }}</ion-item>
      </ion-list>
    </ion-content>
  </ion-popover>
</template>
<script setup lang="ts">
import { ref } from "vue";
import {
  IonHeader,
  IonToolbar,
  IonButtons,
  IonButton,
  IonTitle,
  IonPopover,
  IonItem,
  IonList,
  IonContent,
} from "@ionic/vue";
import { useRouter } from "vue-router";
const appName = import.meta.env.VITE_BASEFOLDER;
const showMenu = ref(false);
const menuEvent = ref<Event | null>(null);
const router = useRouter();
function openMenu(ev: Event) {
  menuEvent.value = ev;
  showMenu.value = true;
}
const goToMyAccount = () => {
  router.push("/my-account");
  showMenu.value = false;
};
const goToHome = () => {
  router.push("/home");
};
</script>
<style scoped>
ion-toolbar {
  --background: #12222f;
  --color: #ffffff;
}

ion-icon {
  color: #ffffff;
}

.action-icon {
  width: 25px;
  height: 25px;
  margin-left: 10px;
}

.left-title {
  text-align: start;
  margin-left: -30px;
}
</style>
