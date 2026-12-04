import {FC} from "react";
import {Plus} from "lucide-react";
import {MenuItemProps} from "@/components/types/menu-item";
import MenuThumb from "@/components/modules/widgets/MenuThumb";
import {formatKhr, formatUsd, usdToKhr} from "@utils/currencyHelper";
import {cn} from "@/lib/utils";
import SessionBadge from "@/components/modules/widgets/SessionBadge";
import {useTranslate} from "@redux/hooks/langHook";
import {getCategoryTone} from "@constants/category-tones";

interface Props {
    item: MenuItemProps;
    inSession: boolean;
    cartQty: number;
    onClick: (item: MenuItemProps) => void;
}

const MenuItemCard: FC<Props> = ({item, inSession, cartQty, onClick}) => {
    const {t} = useTranslate();
    const minPrice = item.sizes?.length ? Math.min(...item.sizes.map(size => size.price)) : item.price;
    const categoryName = typeof item.category === "object" ? item.category?.name : "";
    const tone = getCategoryTone(categoryName);

    return <button
        type="button"
        onClick={() => onClick(item)}
        className={cn(
            "group relative text-left rounded-2xl bg-white p-2 ring-1 ring-black/[0.05] shadow-[0_1px_2px_rgba(16,24,40,0.04)] transition-all duration-200",
            "hover:shadow-[0_12px_28px_-8px_rgba(15,45,64,0.22)] hover:-translate-y-0.5 active:scale-[0.97] focus-visible:outline-2 focus-visible:outline-primary",
            cartQty > 0 && "ring-2 ring-primary",
            !inSession && "opacity-55 grayscale-[35%]"
        )}
    >
        {cartQty > 0 && <span className="absolute top-3 left-3 z-10 min-w-7 h-7 px-2 rounded-full bg-primary text-primary-foreground font-bold !text-sm flex items-center justify-center shadow-lg shadow-primary/30">×{cartQty}</span>}
        <MenuThumb image={item.image} emoji={item.emoji} className={cn("w-full aspect-[4/3] rounded-xl bg-gradient-to-br", tone.thumb)}
                   emojiClassName="!text-5xl drop-shadow-sm transition-transform duration-300 group-hover:scale-115 group-hover:-rotate-6"/>
        <div className="pt-2.5 px-1 pb-0.5">
            <p className="font-semibold leading-tight line-clamp-1">{item.name}</p>
            <p className="text-muted-foreground !text-xs leading-tight line-clamp-1 mt-0.5">{item.nameKh || " "}</p>
            <div className="flex items-center justify-between gap-1 mt-2">
                <div className="leading-tight min-w-0">
                    <span className="block font-bold text-primary">
                        {item.sizes?.length ? <span className="!text-[11px] font-medium text-muted-foreground">{t("pos.from")} </span> : null}
                        {formatUsd(minPrice)}
                    </span>
                    <span className="block text-muted-foreground !text-[11px]">{formatKhr(usdToKhr(minPrice))}</span>
                </div>
                <span className="size-8 shrink-0 rounded-full bg-primary/8 text-primary flex items-center justify-center transition-colors group-hover:bg-primary group-hover:text-white">
                    <Plus className="size-4"/>
                </span>
            </div>
            {!inSession && <div className="mt-1.5 flex flex-wrap gap-1">
                {item.sessions.map(session => <SessionBadge key={session} session={session} className="!text-[10px] px-1.5" showEmoji={false}/>)}
            </div>}
        </div>
    </button>
}

export default MenuItemCard
