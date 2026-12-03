import {FC, ReactNode, useEffect} from "react";
import Aos from "aos";

const AosWrapper: FC<{children: ReactNode}> = ({children}) =>  {
    useEffect(() => {
        const timeout = setTimeout(() => {
            Aos.init({
                once: true,
                duration: 500,
                easing: "ease"
            })
        }, 300)

        return () => clearTimeout(timeout);
    }, []);

    return <>{children}</>
}

export default AosWrapper