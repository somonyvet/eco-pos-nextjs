"use client"

import {FC, ReactNode} from "react";
import {ThemeProvider as NextThemeProvider, ThemeProviderProps} from "next-themes";

interface ThemeProps extends ThemeProviderProps {
    children: ReactNode;
}

const ThemeProvider: FC<ThemeProps> = ({children, ...props}) => {
    return <NextThemeProvider {...props} attribute="class" defaultTheme="light" enableSystem disableTransitionOnChange>{children}</NextThemeProvider>
}

export default ThemeProvider