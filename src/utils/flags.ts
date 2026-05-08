export const ENTRY_ROOT        = 1 << 0;  
export const ENTRY_FOLDER      = 1 << 1;  
export const ENTRY_GROUP       = 1 << 2;  
export const ENTRY_LOCAL       = 1 << 3;  
export const ENTRY_REMOTE      = 1 << 4;  
export const ENTRY_SHAREABLE   = 1 << 5;  
export const ENTRY_BUTTONLESS  = 1 << 6;  
export const ENTRY_STATLESS    = 1 << 7;  
export const ENTRY_OWNER       = 1 << 8;  
export const ENTRY_FEDERATED   = 1 << 9;  
export const ENTRY_WRITEABLE   = 1 << 11; 
export const ENTRY_INVITEABLE  = 1 << 12; 
export const ENTRY_INVITED     = 1 << 13; 
export const ENTRY_MOVE_LIST   = 1 << 14; 


export const QUEUE_DOWNLOAD          = 1 << 0;
export const QUEUE_UPLOAD            = 1 << 1;
export const QUEUE_TROUBLESOME       = 1 << 2;
export const QUEUE_SHARED            = 1 << 3;
export const QUEUE_PREPEND           = 1 << 4;
export const QUEUE_DOWNLOAD_SAVE     = 1 << 5;
export const QUEUE_DOWNLOAD_SHARE    = 1 << 6;
export const QUEUE_OPEN_FILE         = 1 << 10;
export const QUEUE_SKIP_FLASH        = 1 << 11;
export const QUEUE_SKIP_NOTIFICATION = 1 << 12;
export const QUEUE_KEEP_PROGRESS     = 1 << 13;
export const QUEUE_OPEN_FILE_LOCAL   = 1 << 14;


export const STORE_USERNAME   = 1 << 0;
export const STORE_PASSWORD   = 1 << 1;
export const STORE_SERVER     = 1 << 2;
export const STORE_TOKEN      = 1 << 3;
export const STORE_IDPNAME    = 1 << 4;
export const STORE_IDPURL     = 1 << 5;
export const STORE_FLAGS      = 1 << 6;
export const STORE_LANG       = 1 << 7;
export const STORE_FAVORITES  = 1 << 8;
export const STORE_COLORS     = 1 << 9;
export const STORE_KEY        = 1 << 10;

export const STORE_ALL =
  STORE_USERNAME |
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


export const PASS_NONE       = 1 << 0;
export const PASS_WEAK       = 1 << 1;
export const PASS_MEDIUM     = 1 << 2;
export const PASS_STRONG     = 1 << 3;
export const PASS_VRY_STRONG = 1 << 4;


export const APP_IS_SYNCING       = 1 << 0;
export const APP_IS_TRANSFERRING  = 1 << 1;
export const APP_IS_INTERRUPTED   = 1 << 2;
export const APP_VIS_UPLOAD       = 1 << 3;
export const APP_VIS_SETTINGS     = 1 << 4;

export const SERVER_INVITE        = 1 << 0;
export const SERVER_MULTIPLE      = 1 << 1;