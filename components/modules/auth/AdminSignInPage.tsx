"use client";

import * as Yup from "yup";
import {Card, CardContent} from "@ui/card";
import {useFormik} from "formik";
import {InitialLogin} from "@/components/types/login";
import {Button} from "@ui/button";
import InputForm from "@/components/partials/forms/InputForm";
import {useTranslate} from "@redux/hooks/langHook";
import {useEffect, useState} from "react";
import {useAuth} from "@redux/hooks/authHook";
import {ArrowRight, Check, Eye, EyeOff} from "lucide-react";
// import AppLogo from "@assets/images/logo.png";
import AppLogo from "@assets/images/x_logo.png";
import Image from "next/image";
import {ApiResponseProps} from "@/components/types/api-response";
import {useRouter} from "next/router";

const validationSchema = Yup.object().shape({
    username: Yup.string().required("Username is required"),
    password: Yup.string().required("Password is required")
})

const AdminSignInPage = () => {
    const [isPassword, setIsPassword] = useState<boolean>(true);
    const [mounted, setMounted] = useState<boolean>(false);
    const [isLoading, setIsLoading] = useState<boolean>(false);
    const [error, setError] = useState<string>();
    const {t} = useTranslate();
    const {token, onLogin} = useAuth();
    const router = useRouter();

    const form = useFormik({
        initialValues: InitialLogin,
        validationSchema,
        validateOnMount: true,
        enableReinitialize: true,
        onSubmit: (values) => {
            setIsLoading(true);
            onLogin(values).then().catch((err: ApiResponseProps) => {
                setError(err.message);
                setIsLoading(false);
            })
        }
    })

    const onTogglePwd = () => setIsPassword(!isPassword);

    useEffect(() => {
        setMounted(true);
    }, []);

    if (!mounted) return null;

    if (token)
        return router.push("/");

    // Old sign-in: centred card
    // return <div className="w-full min-h-screen flex justify-center items-center py-16 px-3">
    //     <Card className="w-full max-w-md">
    //         <CardContent className="text-center">
    //             <form onSubmit={form.handleSubmit}>
    //                 <Image src={AppLogo} alt="app-logo" className="rounded-full block mx-auto" width={100} height={100} priority/>
    //                 <h3 className="text-xl font-bold">{t("form.signIn.welcomeBack")}</h3>
    //                 <p className="text-gray-500 mt-1 mb-5 text-sm">{t("form.signIn.desc")}</p>
    //                 <InputForm id="username" title="form.input.username" form={form} name="username" required/>
    //                 <div className="relative">
    //                     <InputForm id="password" title="form.input.password" form={form} name="password" inputProps={{type: isPassword ? "password" : "text"}} required
    //                                suffixIcon={<Button size="icon" variant="ghost" className="rounded-full" type="button" onClick={onTogglePwd}>
    //                                    {isPassword ? <Eye/> : <EyeOff/>}
    //                                </Button>}
    //                     />
    //                 </div>
    //                 <Button type="submit" className="mt-2 w-full gap-0" size="lg" disabled={!form.isValid || isLoading}>{t("signIn")}{isLoading && <span>...</span>}</Button>
    //                 {error && <p className="text-destructive text-sm mt-3">{error}</p>}
    //             </form>
    //         </CardContent>
    //     </Card>
    // </div>

    return <div className="w-full min-h-screen grid lg:grid-cols-2 bg-background">
        {/* Brand side */}
        <div className="relative hidden lg:flex flex-col justify-between overflow-hidden bg-[#0f2d40] p-12 text-white">
            <div className="absolute -top-32 -right-24 size-96 rounded-full bg-gold/20 blur-3xl"/>
            <div className="absolute -bottom-40 -left-20 size-[28rem] rounded-full bg-sky-400/15 blur-3xl"/>
            <div className="relative flex items-center gap-3">
                <span className="size-12 rounded-xl bg-white flex items-center justify-center overflow-hidden shadow-lg shadow-black/30">
                    <Image src={AppLogo} alt="app-logo" width={44} height={44} className="object-contain scale-150" priority/>
                </span>
                <span>
                    <span className="block font-bold tracking-wide !text-lg leading-tight">AXIOM</span>
                    <span className="block text-white/60 !text-sm leading-tight">{t("pos.layout.cafePub")}</span>
                </span>
            </div>
            <div className="relative">
                <div className="flex gap-3 mb-8">
                    {["🌅", "☕", "🍜", "🍻"].map(emoji => <span key={emoji} className="size-16 rounded-2xl bg-white/10 backdrop-blur border border-white/10 flex items-center justify-center !text-3xl">{emoji}</span>)}
                </div>
                <h1 className="!text-4xl font-bold leading-tight max-w-md">{t("form.signIn.tagline")}</h1>
                <ul className="mt-6 space-y-3 text-white/75">
                    {["form.signIn.feature1", "form.signIn.feature2", "form.signIn.feature3"].map(key => <li key={key} className="flex items-center gap-3">
                        <span className="size-6 rounded-full bg-gold text-[#0f2d40] flex items-center justify-center"><Check className="size-3.5" strokeWidth={3}/></span>
                        {t(key)}
                    </li>)}
                </ul>
            </div>
            <p className="relative text-white/40 !text-sm">{t("pos.layout.credit")}</p>
        </div>

        {/* Form side */}
        <div className="flex justify-center items-center py-16 px-4">
            <Card className="w-full max-w-md p-2 sm:p-4 shadow-[0_24px_60px_-20px_rgba(15,45,64,0.25)]">
                <CardContent>
                    <form onSubmit={form.handleSubmit}>
                        <span className="size-16 rounded-2xl bg-white ring-1 ring-black/5 shadow-sm flex items-center justify-center overflow-hidden mb-6 lg:hidden">
                            <Image src={AppLogo} alt="app-logo" width={56} height={56} className="object-contain scale-150" priority/>
                        </span>
                        <h3 className="!text-2xl font-bold tracking-tight">{t("form.signIn.welcomeBack")}</h3>
                        <p className="text-muted-foreground mt-1 mb-7">{t("form.signIn.desc")}</p>
                        <InputForm id="username" title="form.input.username" form={form} name="username" required/>
                        <div className="relative">
                            <InputForm id="password" title="form.input.password" form={form} name="password" inputProps={{type: isPassword ? "password" : "text"}} required
                                       suffixIcon={<Button size="icon" variant="ghost" className="rounded-full" type="button" onClick={onTogglePwd}>
                                           {isPassword ? <Eye/> : <EyeOff/>}
                                       </Button>}
                            />
                        </div>
                        <Button type="submit" className="mt-3 w-full h-12 rounded-xl !text-base shadow-lg shadow-primary/25" disabled={!form.isValid || isLoading}>
                            {t("signIn")}{isLoading ? <span>...</span> : <ArrowRight/>}
                        </Button>
                        {error && <p className="text-destructive text-sm mt-3 rounded-lg bg-destructive/10 px-3 py-2">{error}</p>}
                    </form>
                </CardContent>
            </Card>
        </div>
    </div>
}

export default AdminSignInPage