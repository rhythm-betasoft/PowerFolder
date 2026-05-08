import { defineStore } from "pinia";
import axios from "axios";
export const useLocaleStore = defineStore("locale", {
  state: () => ({
    currentLang: "en",
    translations: {} as Record<string, string>,
    supportedLangs: ["en", "de", "fr", "it", "pl", "pt", "es", "nl", "tr"],
  }),

  actions: {
    async initLocale() {
      
      let detected = navigator.language?.slice(0, 2).toLowerCase();

      if (!this.supportedLangs.includes(detected)) {
        detected = "en";
      }

      this.loadLang(detected);
    },

    loadLang(lang: string) {
      axios
        .get(`/locales/strings_${lang}.json`)
        .then(({ data }) => {
          this.translations = data;
          this.currentLang = lang;
          document.documentElement.lang = lang;
        })
        .catch(() => {
          if (lang !== "en") {
            this.loadLang("en");
          }
        });
    },
  },
});
