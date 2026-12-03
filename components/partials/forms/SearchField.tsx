import {ChangeEvent, FC, useEffect, useState} from "react";
import {cn} from "@/lib/utils";
import {Input} from "@ui/input";
import {useTranslate} from "@redux/hooks/langHook";

interface Props {
    className?: string;
    placeholder?: string;
    onSearch?: (params: Record<string, any>) => void;
}

const SearchField: FC<Props> = ({className, placeholder = "form.input.search", onSearch}) => {
    const [isMounted, setIsMounted] = useState<boolean>(false);
    const [query, setQuery] = useState<string>("");
    const {t} = useTranslate();

    const handleSearch = (e: ChangeEvent<HTMLInputElement>) => setQuery(e.target.value);

    useEffect(() => {
        if (onSearch && isMounted) {
            const timeout = setTimeout(() => {
                onSearch({q: query});
            }, 500)

            return () => clearTimeout(timeout);
        }
        setIsMounted(true);
        // eslint-disable-next-line
    }, [query]);

    return <Input id="query" name="query" className={cn(className)} placeholder={t(placeholder)} onChange={handleSearch}/>
}

export default SearchField