import {FC} from "react";
import {cn} from "@/lib/utils";
import ImageFallback from "@/components/modules/widgets/ImageFallback";

interface Props {
    image?: string;
    emoji?: string;
    className?: string;
    emojiClassName?: string;
}

// Menu photo, or a big emoji on a soft background when there is no photo
const MenuThumb: FC<Props> = ({image, emoji, className, emojiClassName}) => {
    return <div className={cn("relative overflow-hidden rounded-lg bg-gradient-to-br from-stone-50 to-stone-100 flex items-center justify-center aspect-square", className)}>
        {image
            ? <ImageFallback key={image} src={image} alt="menu" width={0} height={0} fill className="object-cover"/>
            : <span className={cn("leading-none select-none !text-4xl", emojiClassName)}>{emoji || "🍽️"}</span>}
    </div>
}

export default MenuThumb
