import type {AppProps} from "next/app";
import {ReactElement, ReactNode} from "react";
import {NextPage} from "next";
import "@/styles/globals.css";
import Head from "next/head";
import "simplebar-react/dist/simplebar.min.css";
import "aos/dist/aos.css";
import AosWrapper from "@/components/partials/animation";
import {initAxios} from "@/lib/axios";
import "../lib/i18n";
import {Provider} from "react-redux";
import {makeStore} from "@redux/index";

type NextPageWithLayoutProps = NextPage & {
    getLayout?: (page: ReactElement) => ReactNode;
}

interface AppPropsWithLayout extends AppProps {
    Component: NextPageWithLayoutProps;
}

// Initial Axios
initAxios();

export default function App({Component, pageProps}: AppPropsWithLayout) {
    const getLayout = Component.getLayout ?? ((page) => page);

    return (
        <div>
            <Head>
                <meta name="viewport" content="width=device-width, initial-scale=1.0"/>
                <title>Eco Pos System</title>
                <link rel="icon" type="image/png" href="/x_logo_icon.png"/>
            </Head>
            <Provider store={makeStore()}>
                <AosWrapper>
                    {getLayout(
                        <Component {...pageProps}/>
                    )}
                </AosWrapper>
            </Provider>
        </div>
    )
}
