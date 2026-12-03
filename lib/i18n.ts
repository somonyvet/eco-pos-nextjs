import {initReactI18next} from "react-i18next";
import EnMessages from "@/components/locales/en.json";
import KmMessages from "@/components/locales/km.json";
import i18next from "i18next";
import {LanguagesEnum} from "@/components/types/enums/languages.enum";
import {setLocalItem} from "@utils/storageHelper";
import {LocalstorageKeysEnum} from "@/components/types/enums/localstorage-keys.enum";

const getCurrentLang = () => {
    const lang = LanguagesEnum.EN;

    if (!lang) {
        setLocalItem(LocalstorageKeysEnum.LANG, LanguagesEnum.EN);
        return LanguagesEnum.EN;
    }

    return lang;
}

const resources = {
    en: {
        common: EnMessages
    },
    km: {
        common: KmMessages
    }
}
i18next?.use(initReactI18next).init({
    resources,
    lng: getCurrentLang(),
    supportedLngs: [LanguagesEnum.EN, LanguagesEnum.KM],
    interpolation: {escapeValue: false},
    ns: "common",
    defaultNS: "common"
})

export default i18next;