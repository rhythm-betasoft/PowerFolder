// import { ref, computed } from "vue";
// import { useAuthStore } from "@/store/auth";


// export const ENTRY_WRITEABLE   = 0x01;
// export const ENTRY_INVITEABLE  = 0x02;
// export const SERVER_INVITE     = 0x01;
// export const APP_IS_IOS        = 0x08;

// export const curDirFlags = ref(0);
// export const serverFlags = ref(0);
// export const appFlags = ref(0);
// export const isOnline = ref(true);
// export const userInfo = ref({ spaceAllowed: 0, spaceUsed: 0 });
// export const inlineEditableExt = ref<string[]>(["docx","txt","xlsx","pptx"]);

// export function useFabVisibility(folderStack: ReturnType<typeof ref>) {
//   const authStore = useAuthStore();
//   const isLoggedIn = computed(() => authStore.isAuthenticated);

//   const isRoot = computed(() => folderStack.value.length === 0);

//   const canCreate = computed(() =>
//     isOnline.value && (curDirFlags.value & ENTRY_WRITEABLE)
//   );

//   const canUpload = computed(() =>
//     isOnline.value &&
//     isLoggedIn.value &&
//     (curDirFlags.value & ENTRY_WRITEABLE) &&
//     !(appFlags.value & APP_IS_IOS)
//   );

//   const canInvite = computed(() =>
//     isOnline.value &&
//     isLoggedIn.value &&
//     (serverFlags.value & SERVER_INVITE) &&
//     (curDirFlags.value & ENTRY_INVITEABLE)
//   );

//   const showFloatingButton = computed(() => {
//     if (isRoot.value) {
//       return userInfo.value.spaceAllowed > 0 &&
//              userInfo.value.spaceUsed < userInfo.value.spaceAllowed;
//     }
//     return (curDirFlags.value & ENTRY_WRITEABLE) !== 0;
//   });

//   const canCreateDocType = (type: string) =>
//     inlineEditableExt.value.includes(type);

//   return {
//     canCreate,
//     canUpload,
//     canInvite,
//     showFloatingButton,
//     canCreateDocType,
//   };
// }
import { ref } from "vue";

export const SERVERFLAGS = ref(0);
export const CURDIRFLAGS = ref(0);
export const APPFLAGS = ref(0);
export const isLoggedIn = ref(false);
export const isConnected = ref(false);