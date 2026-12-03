import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuGroup,
    DropdownMenuItem,
    DropdownMenuTrigger
} from "@ui/dropdown-menu";
import {Button} from "@ui/button";
import {ArrowRightFromLine, FileText} from "lucide-react";
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle,
    DialogTrigger
} from "@ui/dialog";
import InputForm from "@/components/partials/forms/InputForm";
import React, {FC} from "react";

interface Props {
    title: string;
    setTitle: (title: string) => void;
    onExport: () => void;
}

const ExportBtn: FC<Props> = ({title, setTitle, onExport}) => {
    return <DropdownMenu>
        <DropdownMenuTrigger asChild>
            <Button variant="outline" className="h-11"><ArrowRightFromLine/> Export</Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent className="w-40 mx-3 z-100">
            <DropdownMenuGroup>
                <Dialog>
                    <DialogTrigger asChild>
                        <DropdownMenuItem onSelect={e => e.preventDefault()}>
                            <FileText/> PDF
                        </DropdownMenuItem>
                    </DialogTrigger>
                    <DialogContent>
                        <DialogHeader>
                            <DialogTitle></DialogTitle>
                            <DialogDescription></DialogDescription>
                        </DialogHeader>
                        <InputForm id="title" name="title" title="Enter file title" className="mb-0" inputProps={{placeholder: "eg. Report", value: title, onChange: e => setTitle(e.target.value), onKeyDown: e => e.key === "Enter" && onExport()}} required/>
                        <DialogFooter>
                            <Button onClick={onExport} disabled={!title}>Confirm Export</Button>
                        </DialogFooter>
                    </DialogContent>
                </Dialog>
            </DropdownMenuGroup>
        </DropdownMenuContent>
    </DropdownMenu>
}

export default ExportBtn