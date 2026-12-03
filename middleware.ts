import {NextRequest, NextResponse} from "next/server";

// Dummy data switch for building the UI without MongoDB / ImageKit.
// true  -> every /api/* request is answered by the fake API (lib/mock/handler.ts)
// false -> requests go to the real API routes again
const USE_MOCK_API = true;

// Routes that already work without a database stay on the real API.
const REAL_API_ROUTES = ["/api/auth/", "/api/products/import-template", "/api/mock/"];

export function middleware(req: NextRequest) {
    const {pathname} = req.nextUrl;

    if (!USE_MOCK_API || REAL_API_ROUTES.some(route => pathname.startsWith(route)))
        return NextResponse.next();

    const url = req.nextUrl.clone();
    url.pathname = "/api/mock" + pathname.slice("/api".length);
    return NextResponse.rewrite(url);
}

export const config = {
    matcher: "/api/:path*"
}
