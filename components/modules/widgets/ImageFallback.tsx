import Image from "next/image";
import {FC, useState} from "react";
import {fallbackUrl, NextImageSize} from "@constants/images";

interface Props {
    src: string | null;
    alt: string;
    width: number;
    height: number;
    className?: string;
    fill?: boolean;
}

const ImageFallback: FC<Props> = ({src, alt, width, height, className, fill = false}) => {
    const [imageSrc, setImageSrc] = useState<string>(src ?? fallbackUrl);

    const handleErrorImage = () => setImageSrc(fallbackUrl);

    return <Image src={imageSrc ?? ""} alt={alt} width={fill ? undefined : width} height={fill ? undefined : height} className={className} priority onError={handleErrorImage} fill={fill} sizes={NextImageSize}/>
}

export default ImageFallback