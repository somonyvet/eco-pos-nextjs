import {LanguagesEnum} from "@/components/types/enums/languages.enum";
import {setLocalItem} from "@utils/storageHelper";
import {useTranslation} from "react-i18next";
import {LocalstorageKeysEnum} from "@/components/types/enums/localstorage-keys.enum";

export const useTranslate = () => {
    const {t, i18n} = useTranslation();

    const onChangeLang = async (value: LanguagesEnum) => {
        await i18n.changeLanguage(value);
        setLocalItem(LocalstorageKeysEnum.LANG, value);
    }

    const onChangeToEn = () => onChangeLang(LanguagesEnum.EN);
    const onChangeToKm = () => onChangeLang(LanguagesEnum.KM);

    return {t, i18n, onChangeLang, onChangeToEn, onChangeToKm}
}