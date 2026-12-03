import React, {FC} from "react";
import {Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle} from "@ui/dialog";
import {Spinner} from "@ui/spinner";
import {Button} from "@ui/button";
import dynamic from "next/dynamic";

interface Props {
    open: boolean;
    setOpen: (value: boolean) => void;
    onUpdate: (value: string) => void;
}

const BarcodeScanner = dynamic(() => import("react-qr-barcode-scanner"), {ssr: false});

export const ProductScanner: FC<Props> = ({open, setOpen, onUpdate}) => {
    return <Dialog open={open}>
        <DialogContent showCloseButton={false}>
            <DialogHeader>
                <DialogTitle>Scan product barcode</DialogTitle>
                <DialogDescription className="flex gap-2 mt-4">
                    <Spinner className="size-5 block"/>
                    <span>Scanning...! Please wait</span>
                </DialogDescription>
            </DialogHeader>
            <div>
                <BarcodeScanner width="100%" height={200} onUpdate={(err, result) => {
                    if (result) {
                        onUpdate(result.getText());
                        setOpen(false);
                    }
                }}/>
            </div>
            <DialogFooter>
                <Button variant="ghost" type="button" onClick={() => setOpen(false)}>Cancel</Button>
            </DialogFooter>
        </DialogContent>
    </Dialog>
}

export default ProductScanner