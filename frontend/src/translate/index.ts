/* eslint-disable prettier/prettier */
import { createI18n } from "vue-i18n";
import ar from "@/translate/languages/ar.json";
import en from "@/translate/languages/en.json";
import fr from "@/translate/languages/fr.json";
import de from "@/translate/languages/de.json";
import type { LanguagesCode } from "@/translate/type";

const urlParams = new URLSearchParams(window.location.search);
let locale: LanguagesCode = urlParams.get("lang") || localStorage.locale || "en";
if (!["en", "ar", "fr", "de"].includes(locale)) locale = "en";
if (locale != localStorage.locale) localStorage.setItem("locale", locale);

const i18n = createI18n({
  legacy: false,
  locale,
  globalInjection: true,
  messages: { en, ar, fr, de },
});

export const t = i18n.global.t;

export default i18n;