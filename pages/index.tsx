import {useEffect} from "react";
import {useRouter} from "next/router";

// Home goes straight to the sale screen
const Home = () => {
    const router = useRouter();

    useEffect(() => {
        router.replace("/pos");
        // eslint-disable-next-line
    }, []);

    return null;
}

export default Home
