<template>
  <ion-page>
    <AppHeader />
    <ion-header>
      <ion-toolbar class="folder-bar">
        <ion-title>
          {{ currentFolder ? getEntryName(currentFolder) : "Home" }}
        </ion-title>
      </ion-toolbar>
    </ion-header>
    <ion-content :fullscreen="true">
      <IonRefresher slot="fixed" @ionRefresh="handleRefresh">
        <IonRefresherContent pullingIcon="arrow-down" refreshingSpinner="circles" />
      </IonRefresher>
      <ion-list>
        <ion-item button @click="goBack" v-if="folderStack.length > 0">
          <img src="/img/actionbar/back.png" alt="back" class="icon-class" />
          <ion-label>
            Back to
            {{
              folderStack.length > 1
                ? folderStack[folderStack.length - 2]?.name || "Home"
                : "Home"
            }}
          </ion-label>
        </ion-item>

        <ion-item-sliding
          v-for="folder in !currentFolder ? folders.ResultSet.Result : []"
          :key="folder.ID"
        >
          <ion-item @click="openFolder(folder)">
            <img
              src="/img/folder/normal.png"
              alt="folder"
              slot="start"
              class="icon-class"
            />
            <ion-label>
              <h2>{{ getEntryName(folder) }}</h2>
            </ion-label>
          </ion-item>
          <ion-item-options side="end">
            <ion-item-option @click="renameFolder(folder)">Rename</ion-item-option>
            <ion-item-option @click="confirmDelete(folder)" color="danger" expandable>
              Delete
            </ion-item-option>
          </ion-item-options>
        </ion-item-sliding>

        <ion-item-sliding v-for="entry in entries" :key="entry.ID || entry.fileName">
          <ion-item @click="entry.type === 'dir' ? openFolder(entry) : openFile(entry)">
            <img :src="getFileIcon(entry)" class="item-icon" slot="start" />
            <ion-label>
              <h2>{{ getEntryName(entry) }}</h2>
            </ion-label>
          </ion-item>
          <ion-item-options side="end">
            <ion-item-option @click="renameFolder(entry)">Rename</ion-item-option>
            <ion-item-option @click="confirmDelete(entry)" color="danger" expandable>
              Delete
            </ion-item-option>
          </ion-item-options>
        </ion-item-sliding>

        <ion-item v-if="entries.length === 0 && currentFolder">
          <ion-label>No files or folders</ion-label>
        </ion-item>
      </ion-list>

      <ion-fab vertical="bottom" horizontal="end" slot="fixed" class="ion-fab">
        <ion-fab-button class="main-fab">
          <ion-icon name="add"></ion-icon>
        </ion-fab-button>

        <ion-fab-list side="top">
          <div class="fab-option" @click="createFolder">
            <span class="fab-label">{{ $t("action_button_create") }}</span>
            <ion-fab-button class="main-fab">
              <ion-icon name="folder"></ion-icon>
            </ion-fab-button>
          </div>

          <div class="fab-option" @click="createFile('docx')">
            <span class="fab-label">{{ $t("action_new_document") }}</span>
            <ion-fab-button class="main-fab">
              <ion-icon name="document"></ion-icon>
            </ion-fab-button>
          </div>

          <div class="fab-option" @click="createFile('xlsx')">
            <span class="fab-label">{{ $t("action_new_spreadsheet") }}</span>
            <ion-fab-button class="main-fab">
              <ion-icon name="grid"></ion-icon>
            </ion-fab-button>
          </div>

          <div class="fab-option" @click="createFile('pptx')">
            <span class="fab-label">{{ $t("action_new_presentation") }}</span>
            <ion-fab-button class="main-fab">
              <ion-icon name="easel"></ion-icon>
            </ion-fab-button>
          </div>

          <div class="fab-option" @click="createFile('txt')">
            <span class="fab-label">{{ $t("action_new_txt_file") }}</span>
            <ion-fab-button class="main-fab">
              <ion-icon name="document-text"></ion-icon>
            </ion-fab-button>
          </div>
        </ion-fab-list>
      </ion-fab>
    </ion-content>
  </ion-page>
</template>

<script setup lang="ts">
import AppHeader from "@/components/AppHeader.vue";
import {
  IonContent,
  IonPage,
  IonList,
  IonItem,
  IonLabel,
  IonIcon,
  IonFab,
  IonFabButton,
  IonTitle,
  IonToolbar,
  alertController,
  IonItemOption,
  IonItemOptions,
  IonItemSliding,
  IonFabList,
  IonRefresher,
  IonRefresherContent,
  IonHeader,
} from "@ionic/vue";
import { ref, onMounted } from "vue";
import { apiClient } from "@/plugins/api";
import {
  deleteEntry,
  renameFolderRemote,
  loadCache,
  writeCache,
} from "@/services/fileOperations";
import { Browser } from "@capacitor/browser";
const folders = ref<{ ResultSet: { Result: any[] } }>({ ResultSet: { Result: [] } });
const entries = ref<any[]>([]);
const currentFolder = ref<any | null>(null);
const folderStack = ref<Array<{ name: string; folderId64: string; apiPath: string }>>([]);
const getEntryName = (entry: any) => entry.fileName || entry.name;
const fetchRootFolders = async () => {
  try {
    const { data } = await apiClient.get("/api/folders", {
      params: { action: "getAll", _: Date.now() },
    });
    folders.value = data;
  } catch (err) {
    console.error("Failed to fetch root folders:", err);
  }
};
const loadFolderContents = async (apiPath: string, entry?: any) => {
  try {
    const cached = await loadCache<any>(apiPath);
    if (cached) entries.value = cached.ResultSet?.Result;
    const { data } = await apiClient.get(`${apiPath}?action=getAll`, {
      params: { _: Date.now() },
    });
    entries.value = data.ResultSet?.Result;
    await writeCache(apiPath, data);
    if (entry) currentFolder.value = entry;
  } catch (err) {
    console.log("Failed to load folder contents:", err);
  }
};
const openFile = (file: any) => {
  console.log("Open file:", file.fileName || file.name);
};
const openFolder = async (entry: any) => {
  const folderId64 = entry.resourceURL?.split("/").pop();
  if (folderStack.value.length === 0) {
    folderStack.value.push({
      name: getEntryName(entry),
      folderId64,
      apiPath: `/api/files/${folderId64}`,
    });
  } else {
    const root = folderStack.value[0];
    const names = [...folderStack.value.slice(1).map((f) => f.name), entry.fileName];
    folderStack.value.push({
      name: getEntryName(entry),
      folderId64,
      apiPath: `/api/files/${root.folderId64}/${names.join("/")}`,
    });
  }
  await loadFolderContents(folderStack.value.at(-1)!.apiPath, entry);
};
const goBack = async () => {
  folderStack.value.pop();
  if (folderStack.value.length === 0) {
    currentFolder.value = null;
    entries.value = [];
    await fetchRootFolders();
  } else {
    const parent = folderStack.value.at(-1)!;
    await loadFolderContents(parent.apiPath, parent);
  }
};
const buildApiPath = () => {
  if (folderStack.value.length === 0) return "/api/folders";
  const root = folderStack.value[0];
  const names = folderStack.value.slice(1).map((f) => f.name);
  return `/api/folders/${root.folderId64}${names.length ? "/" + names.join("/") : ""}`;
};
const refreshCurrent = async () => {
  if (folderStack.value.length > 0) {
    const current = folderStack.value.at(-1)!;
    await loadFolderContents(current.apiPath, current);
  } else {
    await fetchRootFolders();
  }
};
const handleCreateFolder = (folderName: string) => {
  const current = folderStack.value.at(-1);
  const url = current ? buildApiPath() : "/api/folders";
  const params = current
    ? { action: "createSubdir", dirName: folderName, _: Date.now() }
    : { action: "create", name: folderName, _: Date.now() };
  apiClient
    .get(url, { params })
    .then(() => {
      refreshCurrent();
    })
    .catch((err: any) => {
      console.error(err.response?.data?.message || err.message);
    });
};
const createFolder = async () => {
  const alert = await alertController.create({
    header: "Add New Folder",
    inputs: [
      {
        name: "folderName",
        type: "text",
        placeholder: "Enter folder name",
      },
    ],
    buttons: [
      {
        text: "Cancel",
        role: "cancel",
      },
      {
        text: "Create",
        handler: (inputs) => {
          const folderName = inputs.folderName?.trim();
          if (!folderName) {
            return false;
          }
          handleCreateFolder(folderName);
        },
      },
    ],
  });
  await alert.present();
};
const confirmDelete = async (entry: any) => {
  const isFolder = entry.type === "dir" || entry.folderID !== undefined;
  const isOwner = entry.permission === "OWNER";
  const leaveFolder = isFolder && !isOwner;
  const alert = await alertController.create({
    header: "Delete",
    message: leaveFolder
      ? `Do you want to leave the folder "${getEntryName(entry)}"?`
      : `Do you want to delete ${isFolder ? "this folder" : "this file"} "${getEntryName(
          entry
        )}"?`,
    inputs: [
      {
        type: "checkbox",
        label: "Delete from server",
        value: "remote",
        checked: !leaveFolder,
      },
    ],
    buttons: [
      { text: "Cancel", role: "cancel" },
      {
        text: leaveFolder ? "Leave" : "Delete",
        role: "destructive",
        handler: async (selected: string[]) => {
          const deleteRemote = selected.includes("remote");
          try {
            const currentFolderId64 =
              folderStack.value.length > 0
                ? folderStack.value.at(-1)!.folderId64
                : entry.folderID || entry.ID;
            await deleteEntry(entry, deleteRemote, currentFolderId64);
            await refreshCurrent();
          } catch (err: any) {
            console.error("Delete failed:", err.message);
          }
        },
      },
    ],
  });
  await alert.present();
};
const renameFolder = async (entry: any) => {
  const alert = await alertController.create({
    header: "Rename",
    inputs: [
      { name: "newName", type: "text", value: getEntryName(entry), placeholder: "Name" },
    ],
    buttons: [
      { text: "Cancel", role: "cancel" },
      {
        text: "Rename",
        handler: async (inputs) => {
          const newName = inputs.newName;
          if (!newName) return false;
          try {
            await renameFolderRemote(entry, newName);
            await refreshCurrent();
          } catch (err: any) {
            console.error("Rename failed:", err.message);
          }
        },
      },
    ],
  });
  await alert.present();
};
const checkIfFileOrFolderNameExist = (name: string, folderId64: string) => {
  const url = `${
    import.meta.env.VITE_BASEURL
  }/api/files/${folderId64}/${name}?action=exists&json=1`;
  return apiClient.get(url);
};
const createNewFile = (name: string, ext: string) => {
  if (!name) return;

  const folderId64 =
    folderStack.value.length > 0 ? folderStack.value.at(-1)!.folderId64 : null;

  checkIfFileOrFolderNameExist(`${name}.${ext}`, folderId64!)
    .then(() => {
      console.log("File already exists with same name .");
    })
    .catch((err) => {
      if (err.response?.status === 404) {
        const openUrl = `${
          import.meta.env.VITE_BASEURL
        }/open/${folderId64}/${name}.${ext}`;
        Browser.open({ url: openUrl }).then(() => refreshCurrent());
      } else {
        console.error("Error checking existence:", err);
      }
    });
};
const createFile = async (ext: string) => {
  const alert = await alertController.create({
    header: `New ${ext.toUpperCase()} File`,
    inputs: [{ name: "fileName", type: "text", placeholder: "Enter file name" }],
    buttons: [
      { text: "Cancel", role: "cancel" },
      {
        text: "Create",
        handler: async (inputs) => {
          const name = inputs.fileName;
          if (!name) return false;
          createNewFile(name, ext);
        },
      },
    ],
  });
  await alert.present();
};
const handleRefresh = async (event: CustomEvent) => {
  await refreshCurrent();
  (event.target as HTMLIonRefresherElement).complete();
};
const getFileIcon = (entry) => {
  if (entry.type === "dir") return "/img/folder/folder.png";

  const ext = (entry.fileName || "").split(".").pop()?.toLowerCase();

  switch (ext) {
    case "doc":
    case "docx":
      return "/img/mime/normal.png";

    case "xls":
    case "xlsx":
      return "/img/mime/xlsx.png";

    case "ppt":
    case "pptx":
      return "/img/mime/pptx.png";

    case "txt":
      return "/img/mime/txt.png";

    default:
      return "/img/mime/file.png";
  }
};
onMounted(fetchRootFolders);
</script>
<style scoped>
.folder-bar {
  --background: #e0e0e0;
  --min-height: 25px;
  text-align: center;
}

.folder-bar ion-title {
  font-size: 16px;
  font-weight: 600;
}

.main-fab {
  --background: #000000;
  --color: #ffffff;
  --background-activated: #000000;
  --background-hover: #000000;
  --background-focused: #000000;
}

.ion-fab {
  margin-bottom: 24px;
  margin-right: 16px;
}

ion-fab-list {
  right: 0 !important;
  left: auto !important;
  /* display: flex !important; */
  /* flex-direction: column;
  align-items: flex-end; */
  gap: 12px;
}

.fab-option {
  display: flex;
  align-items: center;
  justify-content: flex-end;
  gap: 10px;
}

.fab-label {
  background: white;
  padding: 6px 12px;
  border-radius: 4px;
  white-space: nowrap;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.15);
}

.fab-option ion-fab-button {
  width: 50px;
  height: 50px;
}

.main-fab {
  --background: #000;
  --color: #fff;
}

.icon-class {
  height: 30px;
  width: 30px;
}
</style>
