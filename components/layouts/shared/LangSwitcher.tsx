"use client";

import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuGroup,
    DropdownMenuItem,
    DropdownMenuTrigger
} from "@ui/dropdown-menu";
import {Button} from "@ui/button";
import Image from "next/image";
import {LanguagesEnum} from "@/components/types/enums/languages.enum";
import KmFlag from "@assets/icons/flags/km.svg";
import EnFlag from "@assets/icons/flags/en.svg";
import {useTranslate} from "@redux/hooks/langHook";
import {CheckIcon} from "lucide-react";
import {FC} from "react";
import {cn} from "@/lib/utils";

interface Props {
    className?: string;
}

const LangSwitcher: FC<Props> = ({className}) => {
    const {t, i18n, onChangeToEn, onChangeToKm} = useTranslate();

    if (typeof window === "undefined") return null;

    return <DropdownMenu>
        <DropdownMenuTrigger asChild>
            <Button variant="ghost" className={cn("w-10 h-10 justify-center p-0", className)}>
                <Image src={i18n.language === LanguagesEnum.EN ? EnFlag : KmFlag} alt="flag" width={24} height={24}/>
            </Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent className="w-40 mx-3 p-3 z-100">
            <DropdownMenuGroup>
                {Object.values(LanguagesEnum).map((lang, index) => (
                    <DropdownMenuItem asChild onClick={i18n.language === LanguagesEnum.KM ? onChangeToEn : onChangeToKm} key={index}>
                        <Button variant="ghost" className="w-full h-10 justify-start px-3">
                            <Image src={lang === LanguagesEnum.EN ? EnFlag : KmFlag} alt="flag" width={24} height={24}/>
                            <span>{t(lang === LanguagesEnum.EN ? "english" : "khmer")}</span>
                            {i18n.language === lang && <CheckIcon/>}
                        </Button>
                    </DropdownMenuItem>
                ))}
            </DropdownMenuGroup>
        </DropdownMenuContent>
    </DropdownMenu>
}

export default LangSwitcher