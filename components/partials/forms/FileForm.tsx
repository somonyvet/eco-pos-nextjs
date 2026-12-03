import {useDropzone} from "react-dropzone";
import {ArrowUpFromLine} from "lucide-react";
import {FC, useCallback, useState} from "react";
import {Label} from "@ui/label";
import {useTranslate} from "@redux/hooks/langHook";
import {cn} from "@/lib/utils";
import {clsx} from "clsx";
import {FileProps} from "@/components/types/file";
import {useFile} from "@redux/hooks/fileHook";

interface Props {
    id: string;
    text?: string;
    className?: string;
    title?: string;
    required?: boolean;
    callback?: (files: FileProps[]) => void;
    onDropFiles?: (files: File[]) => void;
    isMulti?: boolean;
    maxSize?: number;
    type?: {[key: string]: string[]};
    autoUpload?: boolean;
}

const FileForm: FC<Props> = ({id, text, className, title, required = false, callback, onDropFiles, isMulti = false, maxSize = 5, type = {"image/*": [".jpg", ".jpeg", ".png"]}, autoUpload = true}) => {
    const [isError, setIsError] = useState<boolean>(false);
    const {t} = useTranslate();
    const {uploadFiles} = useFile();

    const onDrop = useCallback((acceptedFiles: File[]) => {
        const formData = new FormData();
        const validFiles: File[] = [];

        setIsError(false);
        acceptedFiles.forEach((file: File) => {
            if (file.size > 1024 * 1024 * maxSize) {
                setIsError(true);
                return;
            }

            validFiles.push(file);
            formData.append("files", file);
        })

        if (!validFiles.length)
            return;

        if (!autoUpload) {
            onDropFiles?.(validFiles);
            return;
        }

        uploadFiles(formData).then((res: FileProps[]) => {
            if (callback)
                callback(res);
        })
        // eslint-disable-next-line
    }, [autoUpload, callback, maxSize, onDropFiles])

    const {getRootProps, getInputProps} = useDropzone({
        accept: {...type},
        onDrop,
        multiple: isMulti
    })

    return <div className="text-xs">
        {title && <Label className="mb-3" htmlFor={id}>{t(title)} {required && <span className="text-destructive">*</span>}</Label>}
        <section className={cn("border-2 border-input text-sm rounded-md border-dashed text-center w-25 h-25 content-center text-black transition-all duration-300 hover:border-primary hover:text-primary cursor-pointer", className)}>
            <div {...getRootProps({className: 'dropzone w-full h-full content-center text-center'})}>
                <input {...getInputProps()}/>
                <ArrowUpFromLine className="size-6 mx-auto"/>
            </div>
        </section>
        <p className={cn(clsx("my-2 text-stone-500", {"text-destructive": isError}))}>{t(text ?? "form.file.5mbAllow")}</p>
    </div>
}

export default FileForm
