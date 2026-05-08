/// <reference types="vite/client" />
interface ImportMetaEnv {
  readonly VITE_APPNAME: string
  readonly VITE_PACKAGE: string
  readonly VITE_BASEFOLDER: string
  readonly VITE_BASEURL: string
  readonly VITE_APP_CLASS_TAG: string
  readonly VITE_ICON_BG_COLOR: string
  readonly VITE_ASSETS_PATH: string
}

interface ImportMeta {
  readonly env: ImportMetaEnv
}
declare module '*.vue' {
  import type { DefineComponent } from 'vue'

  const component: DefineComponent<object, object, any>
  export default component
}
