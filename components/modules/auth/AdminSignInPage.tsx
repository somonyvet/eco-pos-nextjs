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
import {Eye, EyeOff} from "lucide-react";
import AppLogo from "@assets/images/logo.png";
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

    return <div className="w-full min-h-screen flex justify-center items-center py-16 px-3">
        <Card className="w-full max-w-md">
            <CardContent className="text-center">
                <form onSubmit={form.handleSubmit}>
                    <Image src={AppLogo} alt="app-logo" className="rounded-full block mx-auto" width={100} height={100} priority/>
                    <h3 className="text-xl font-bold">{t("form.signIn.welcomeBack")}</h3>
                    <p className="text-gray-500 mt-1 mb-5 text-sm">{t("form.signIn.desc")}</p>
                    <InputForm id="username" title="form.input.username" form={form} name="username" required/>
                    <div className="relative">
                        <InputForm id="password" title="form.input.password" form={form} name="password" inputProps={{type: isPassword ? "password" : "text"}} required
                                   suffixIcon={<Button size="icon" variant="ghost" className="rounded-full" type="button" onClick={onTogglePwd}>
                                       {isPassword ? <Eye/> : <EyeOff/>}
                                   </Button>}
                        />
                    </div>
                    <Button type="submit" className="mt-2 w-full gap-0" size="lg" disabled={!form.isValid || isLoading}>{t("signIn")}{isLoading && <span>...</span>}</Button>
                    {error && <p className="text-destructive text-sm mt-3">{error}</p>}
                </form>
            </CardContent>
        </Card>
    </div>
}

export default AdminSignInPage