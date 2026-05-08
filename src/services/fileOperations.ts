import { apiClient } from "@/plugins/api";
import { Filesystem, Directory, Encoding } from "@capacitor/filesystem";
import { Preferences } from "@capacitor/preferences";
import { useAuthStore } from "@/store/auth";
export async function deleteEntry(entry: any, deleteRemote: boolean, folderId64?: string) {
  await deleteLocal(entry);
  if (!deleteRemote) return;

  if (isRootFolder(entry)) {
    const isOwner = entry.permission === "OWNER";
    await deleteRootFolderRemote(entry, isOwner);
  } else {
    await deleteFileRemote(entry, folderId64!);
  }
} 



function isRootFolder(entry: any) {
  return entry.folderID !== undefined;
}

async function deleteLocal(entry: any) {
  try {
    await Filesystem.rmdir({
      path: entry.ID,
      directory: Directory.Data,
      recursive: true,
    });
    console.log("Local deleted:", entry.ID);
  } catch (err: any) {
    console.log("Local delete skipped:", err.message);
  }
}

async function deleteRootFolderRemote(entry: any, isOwner: boolean) {
  await apiClient.get("/api/folders", {
    params: {
      action: "removeFolder",
      leave: true,
      removePermission: true,
      deleteData: isOwner,
      FolderID: entry.ID,
      _: Date.now(),
    },
  });
}

export function deleteFileRemote(entry: any, folderId64: string) {
  const fileName = entry.fileName || entry.name;

  if (!folderId64 || !fileName) {
    throw new Error("deleteFileRemote: missing folderId64 or fileName");
  }

  return apiClient
    .get(`/api/files/${folderId64}/${fileName}`, {
      params: { action: "delete", _: Date.now() },
    })
    .then(({ data }) => {
      console.log("Deleted:", data);
    })
    .catch((err) => {
      console.error("Delete failed:", err.message || err);
    });
}
export async function renameFolderRemote(entry: any, newName: string) {
  const key = entry.resourceURL.split("/").pop();
  await apiClient.get(`/api/folders/${key}`, {
    params: {
      action: "rename",
      newName,
      _: Date.now(),
    },
  });
}
export async function writeCache(path: string, data: string | Blob) {
  const stringData = data instanceof Blob ? await data.text() : data;

  try {
    try {
      await Filesystem.mkdir({
        path,
        directory: Directory.Data,
        recursive: true,
      });
    } catch (err: any) {
      if (!err.message.includes("already exist")) {
        return;
      }
    }

    await Filesystem.writeFile({
      path: `${path}/.pfcache`,
      data: stringData,
      directory: Directory.Data,
      encoding: Encoding.UTF8,
    });
  } catch (err: any) {
    console.error("writeCache failed:", err.message);
    throw err;
  }
}

export async function fetchCache(
  path: string,
  url: string,
  token?: string,
  cacheSize: number = -1,
) {
  const response = await fetch(url, {
    headers: { Authorization: `Bearer ${token || ""}` },
  });
  if (!response.ok) throw new Error(`HTTP ${response.status}`);
  const data = await response.text();
  const outdated = cacheSize !== data.length;

  if (outdated) {
    await writeCache(path, data);
  }
  return JSON.parse(data);
}

export async function loadCache<T = any>(path: string): Promise<T | null> {
  try {
    const file = await Filesystem.readFile({
      path: `${path}/.pfcache`,
      directory: Directory.Data,
      encoding: Encoding.UTF8,
    });
    if (!file.data) return null;
    const fileData =
      typeof file.data === "string" ? file.data : await file.data.text();
    return JSON.parse(fileData) as T;
  } catch {
    return null;
  }
}
export async function stopQueue(cleanQueue: boolean = true) {
  
  console.log("stopQueue: End of queue");

  if (cleanQueue) {
    console.log("clean")
  }

  
  const authStore = useAuthStore();

  authStore.flags = 0;
}
export async function resetData() {
  console.log("resetData: starting");
  await stopQueue();

  const authStore = useAuthStore();
  authStore.clearStorage();

  try {
    await Preferences.clear();
    await Filesystem.rmdir({ path: "", directory: Directory.Cache, recursive: true });
    await Filesystem.rmdir({ path: "", directory: Directory.Data, recursive: true });
    console.log("Device cache and data cleared");
  } catch (err) {
    console.error("Error clearing data:", err);
  }
}
