import {cn} from "@/lib/utils";
import ImageFallback from "@/components/modules/widgets/ImageFallback";
import {Button} from "@ui/button";
import {TrashIcon} from "lucide-react";
import {FC} from "react";

interface Props {
    src: string;
    imageClassName?: string;
    onRemoveImage?: () => void;
}

const UploadedImage: FC<Props> = ({src, imageClassName, onRemoveImage}) => {
    return <div className={cn("overflow-hidden rounded-lg aspect-square w-25 relative group", imageClassName)}>
        <ImageFallback src={src} alt="icon" width={0} height={0} fill className="object-cover"/>
        <div className="absolute w-full h-full top-0 left-0 bg-black/10"></div>
        <Button variant="destructive" size="icon" className="rounded-full absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2" onClick={onRemoveImage}>
            <TrashIcon/>
        </Button>
    </div>
}

export default UploadedImage