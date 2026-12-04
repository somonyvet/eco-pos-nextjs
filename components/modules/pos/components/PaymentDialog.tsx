import {FC, useEffect, useMemo, useState} from "react";
import {Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle} from "@ui/dialog";
import {Button} from "@ui/button";
import {Input} from "@ui/input";
import {Label} from "@ui/label";
import {Banknote, QrCode} from "lucide-react";
import {useTranslate} from "@redux/hooks/langHook";
import {formatKhr, formatUsd, roundKhr, USD_TO_KHR_RATE, usdToKhr} from "@utils/currencyHelper";
import {PaymentMethodEnum} from "@/components/types/enums/pos.enum";
import {PaymentProps} from "@/components/types/order";
import {cn} from "@/lib/utils";

interface Props {
    open: boolean;
    setOpen: (value: boolean) => void;
    total: number;
    onConfirm: (payment: PaymentProps) => Promise<any>;
}

const QuickUsd = [1, 5, 10, 20, 50];
const QuickKhr = [5000, 10000, 20000, 50000, 100000];

// Fake QR pattern for the demo (not a real KHQR code)
const DemoQr: FC<{seed: number}> = ({seed}) => {
    const size = 25;
    const cells = useMemo(() => {
        let value = Math.floor(seed * 100) + 7;
        const random = () => (value = (value * 9301 + 49297) % 233280) / 233280;
        const isFinder = (x: number, y: number) => [[0, 0], [size - 7, 0], [0, size - 7]].some(([fx, fy]) => x >= fx && x < fx + 7 && y >= fy && y < fy + 7);
        const finderOn = (x: number, y: number) => {
            const [fx, fy] = [[0, 0], [size - 7, 0], [0, size - 7]].find(([fx, fy]) => x >= fx && x < fx + 7 && y >= fy && y < fy + 7)!;
            const dx = x - fx, dy = y - fy;
            return dx === 0 || dy === 0 || dx === 6 || dy === 6 || (dx >= 2 && dx <= 4 && dy >= 2 && dy <= 4);
        };
        const list: [number, number][] = [];
        for (let y = 0; y < size; y++)
            for (let x = 0; x < size; x++)
                if (isFinder(x, y) ? finderOn(x, y) : random() > 0.5) list.push([x, y]);
        return list;
    }, [seed]);

    return <svg viewBox={`0 0 ${size} ${size}`} className="size-48 mx-auto" shapeRendering="crispEdges">
        <rect width={size} height={size} fill="white"/>
        {cells.map(([x, y]) => <rect key={`${x}-${y}`} x={x} y={y} width={1} height={1} fill="#111"/>)}
    </svg>
}

const PaymentDialog: FC<Props> = ({open, setOpen, total, onConfirm}) => {
    const {t} = useTranslate();
    const [method, setMethod] = useState<PaymentMethodEnum>(PaymentMethodEnum.CASH);
    const [receivedUsd, setReceivedUsd] = useState<string>("");
    const [receivedKhr, setReceivedKhr] = useState<string>("");
    const [submitting, setSubmitting] = useState<boolean>(false);

    // Compare in riel so paying the exact riel total is never "short" by a fraction
    const dueKhr = usdToKhr(total);
    const paidKhr = Number(receivedUsd || 0) * USD_TO_KHR_RATE + Number(receivedKhr || 0);
    const changeKhr = Math.max(0, roundKhr(paidKhr - dueKhr));
    const remainingKhr = Math.max(0, dueKhr - paidKhr);
    const canPay = method === PaymentMethodEnum.KHQR || (paidKhr > 0 && paidKhr >= dueKhr);

    useEffect(() => {
        if (open) {
            setMethod(PaymentMethodEnum.CASH);
            setReceivedUsd("");
            setReceivedKhr("");
        }
    }, [open]);

    const addUsd = (value: number) => setReceivedUsd(String(Number(receivedUsd || 0) + value));
    const addKhr = (value: number) => setReceivedKhr(String(Number(receivedKhr || 0) + value));

    const onSubmit = () => {
        const isCash = method === PaymentMethodEnum.CASH;
        const payment: PaymentProps = {
            method,
            receivedUsd: isCash ? Number(receivedUsd || 0) : total,
            receivedKhr: isCash ? Number(receivedKhr || 0) : 0,
            changeKhr: isCash ? changeKhr : 0,
            changeUsd: isCash ? Number((changeKhr / USD_TO_KHR_RATE).toFixed(2)) : 0
        };

        setSubmitting(true);
        onConfirm(payment).then(() => setOpen(false)).catch(() => null).finally(() => setSubmitting(false));
    }

    return <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="sm:max-w-xl">
            <DialogHeader>
                <DialogTitle>{t("pos.payment.title")}</DialogTitle>
                <DialogDescription>{t("pos.payment.desc")}</DialogDescription>
            </DialogHeader>

            <div className="rounded-xl bg-primary text-primary-foreground p-4 flex items-end justify-between">
                <div>
                    <p className="opacity-80">{t("pos.total")}</p>
                    <p className="font-bold !text-3xl leading-tight">{formatUsd(total)}</p>
                </div>
                <p className="font-semibold !text-xl">{formatKhr(dueKhr)}</p>
            </div>

            <div className="grid grid-cols-2 gap-2">
                {[
                    {key: PaymentMethodEnum.CASH, label: "pos.payment.cash", icon: <Banknote/>},
                    {key: PaymentMethodEnum.KHQR, label: "pos.payment.khqr", icon: <QrCode/>}
                ].map(item => (
                    <Button key={item.key} type="button" variant={method === item.key ? "default" : "outline"} className="h-12" onClick={() => setMethod(item.key)}>
                        {item.icon} {t(item.label)}
                    </Button>
                ))}
            </div>

            {method === PaymentMethodEnum.CASH ? <div className="space-y-4">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div className="space-y-2">
                        <Label htmlFor="receivedUsd">{t("pos.payment.receivedUsd")} ($)</Label>
                        <Input id="receivedUsd" type="number" min={0} inputMode="decimal" value={receivedUsd} onChange={e => setReceivedUsd(e.target.value)} placeholder="0.00" className="h-11"/>
                        <div className="flex flex-wrap gap-1.5">
                            <Button type="button" size="sm" variant="secondary" onClick={() => {setReceivedUsd(String(total)); setReceivedKhr("");}}>{t("pos.payment.exact")}</Button>
                            {QuickUsd.map(value => <Button key={value} type="button" size="sm" variant="outline" onClick={() => addUsd(value)}>+${value}</Button>)}
                        </div>
                    </div>
                    <div className="space-y-2">
                        <Label htmlFor="receivedKhr">{t("pos.payment.receivedKhr")} (៛)</Label>
                        <Input id="receivedKhr" type="number" min={0} step={100} inputMode="numeric" value={receivedKhr} onChange={e => setReceivedKhr(e.target.value)} placeholder="0" className="h-11"/>
                        <div className="flex flex-wrap gap-1.5">
                            <Button type="button" size="sm" variant="secondary" onClick={() => {setReceivedKhr(String(dueKhr)); setReceivedUsd("");}}>{t("pos.payment.exact")}</Button>
                            {QuickKhr.map(value => <Button key={value} type="button" size="sm" variant="outline" onClick={() => addKhr(value)}>+{(value / 1000).toLocaleString()}k</Button>)}
                        </div>
                    </div>
                </div>
                <div className={cn("rounded-xl border-2 p-3 flex items-center justify-between", remainingKhr > 0 ? "border-amber-300 bg-amber-50" : "border-emerald-300 bg-emerald-50")}>
                    <span className="font-medium">{t(remainingKhr > 0 ? "pos.payment.remaining" : "pos.payment.change")}</span>
                    <span className="text-right">
                        <span className="block font-bold !text-2xl leading-tight">{formatKhr(remainingKhr > 0 ? remainingKhr : changeKhr)}</span>
                        <span className="text-stone-500">≈ {formatUsd((remainingKhr > 0 ? remainingKhr : changeKhr) / USD_TO_KHR_RATE)}</span>
                    </span>
                </div>
            </div> : <div className="rounded-xl border p-4 text-center space-y-2">
                <div className="inline-block rounded-lg bg-[#e1232e] px-3 py-1 text-white font-bold tracking-wide">KHQR</div>
                <DemoQr seed={total}/>
                <p className="font-semibold">{formatUsd(total)} · {formatKhr(dueKhr)}</p>
                <p className="text-xs text-stone-500">{t("pos.payment.khqrDemo")}</p>
            </div>}

            <DialogFooter>
                <Button type="button" variant="ghost" onClick={() => setOpen(false)}>{t("crud.cancel")}</Button>
                <Button type="button" className="min-w-40 h-11" disabled={!canPay || submitting} onClick={onSubmit}>
                    {t(method === PaymentMethodEnum.KHQR ? "pos.payment.confirmKhqr" : "pos.payment.confirm")}
                </Button>
            </DialogFooter>
        </DialogContent>
    </Dialog>
}

export default PaymentDialog
