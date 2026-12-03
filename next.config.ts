import type {NextConfig} from "next";

const nextConfig: NextConfig = {
    /* config options here */
    images: {
        remotePatterns: [
            {
                protocol: "https",
                hostname: "**",
                port: "",
                pathname: "/**"
            }
        ]
    },
    reactStrictMode: false,
    output: "standalone"
};

export default nextConfig;
