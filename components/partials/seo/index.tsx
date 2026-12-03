import Head from "next/head";
import {FC} from "react";
import {SeoProps} from "@/components/types/seo";

const CustomSeo: FC<SeoProps> = ({title, url, description, ogImage}) => {
    return <Head>
        <title>{title}</title>
        <meta property="og:title" content={title}/>
        <meta name="keywords" content="----- Content changed here -----"/>
        <meta name="og:site_name" content="EZ-Invite"/>
        <meta property="og:description" content={description}/>
        <meta name="description" content={description}/>
        <meta property="og:url" content={url}/>
        <meta property="og:image" content={ogImage}/>
        <meta property="og:image:width" content="200"/>
        <meta property="og:image:height" content="200"/>

        <meta property="twitter:title" content={title}/>
        <meta property="twitter:image" content={ogImage}/>
        <meta property="twitter:card" content="summary_large_image"/>
    </Head>
}

export default CustomSeo