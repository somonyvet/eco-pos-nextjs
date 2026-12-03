import {FC} from "react";

interface Props {
    title: string;
    subTitle?: string;
}

const SectionTitle: FC<Props> = ({title, subTitle}) => {
    return <div className="space-y-1.5">
        <h2 className="text-xl md:text-3xl font-bold text-primary">{title}</h2>
        {subTitle && <p className="md:text-lg text-gray-500">{subTitle}</p>}
    </div>
}

export default SectionTitle