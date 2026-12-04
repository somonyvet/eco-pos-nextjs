import {useEffect, useState} from "react";
import {AlertTriangle, Copy, Download, ExternalLink, Eye, Printer, RotateCcw, Smartphone} from "lucide-react";
import AppLogo from "@assets/images/x_logo.png";
import {Card} from "@ui/card";
import {Button} from "@ui/button";
import {Input} from "@ui/input";
import {Label} from "@ui/label";
import {useTranslate} from "@redux/hooks/langHook";
import {useAlert} from "@/lib/sweetalert";
import {useDiningTable} from "@redux/hooks/tableHook";
import QrCodeSvg from "@/components/modules/widgets/QrCodeSvg";
import {getQrSvgString} from "@utils/qrCodeHelper";
import {StoreInfo} from "@constants/site-configs";
import {cn} from "@/lib/utils";

const STORAGE_KEY = "_qr_menu_url";
const MENU_PATH = "/m";
const GENERAL = "general";

interface QrTarget {
    id: string;       // table _id, or GENERAL for the view-only menu
    title: string;    // "T1" or "Menu"
    subTitle: string;
    url: string;
}

// Link inside the QR code: /m (view only) or /m?table=<id> (can order to that table)
const buildUrl = (base: string, tableId?: string) => {
    try {
        const url = new URL(base);
        if (tableId) url.searchParams.set("table", tableId);
        else url.searchParams.delete("table");
        return url.toString();
    } catch {
        return tableId ? `${base}${base.includes("?") ? "&" : "?"}table=${tableId}` : base;
    }
}

const QrMenuPage = () => {
    const {t} = useTranslate();
    const {alertSuccess} = useAlert();
    const {tables, getAllTables} = useDiningTable();
    const [base, setBase] = useState<string>("");
    const [previewId, setPreviewId] = useState<string>("");

    const defaultUrl = () => `${window.location.origin}${MENU_PATH}`;

    useEffect(() => {
        setBase(localStorage.getItem(STORAGE_KEY) || defaultUrl());
        getAllTables();
        // eslint-disable-next-line
    }, []);

    const onChangeBase = (value: string) => {
        setBase(value);
        localStorage.setItem(STORAGE_KEY, value);
    }

    const onReset = () => {
        localStorage.removeItem(STORAGE_KEY);
        setBase(defaultUrl());
    }

    const targets: QrTarget[] = [
        ...tables.filter(table => table.status).map(table => ({
            id: table._id!, title: table.name, subTitle: `${t(`pos.zone.${table.zone}`)} · ${table.seats} ${t("pos.seats")}`, url: buildUrl(base, table._id)
        })),
        {id: GENERAL, title: t("qr.generalTitle"), subTitle: t("qr.generalSub"), url: buildUrl(base)}
    ];
    // Phone preview: the first table until staff pick another card
    const preview = targets.find(target => target.id === previewId) ?? targets[0];

    // Phones cannot reach "localhost" on this computer
    const isLocalOnly = /\/\/(localhost|127\.0\.0\.1|\[::1\])(:|\/|$)/i.test(base);

    const onCopy = (url: string) => navigator.clipboard.writeText(url).then(() => alertSuccess("qr.copied"));

    const onDownloadPng = (target: QrTarget) => {
        const image = new window.Image();
        image.onload = () => {
            const canvas = document.createElement("canvas");
            canvas.width = canvas.height = 1024;
            const context = canvas.getContext("2d")!;
            context.imageSmoothingEnabled = false;
            context.drawImage(image, 0, 0, 1024, 1024);
            canvas.toBlob(blob => {
                if (!blob) return;
                const link = document.createElement("a");
                link.href = URL.createObjectURL(blob);
                link.download = `qr-${target.id === GENERAL ? "menu" : `table-${target.title}`}.png`;
                link.click();
                setTimeout(() => URL.revokeObjectURL(link.href), 1000);
            }, "image/png");
        };
        image.src = `data:image/svg+xml;charset=utf-8,${encodeURIComponent(getQrSvgString(target.url))}`;
    }

    // Print cards in their own window (one card per page), so the receipt print styles do not apply
    const onPrint = (list: QrTarget[]) => {
        const popup = window.open("", "_blank", "width=600,height=800");
        if (!popup) return;
        const logo = new URL(AppLogo.src, window.location.origin).href;
        const cards = list.map(target => {
            const isTable = target.id !== GENERAL;
            return `<div class="card">
  <img class="logo" src="${logo}" alt=""/>
  <h1>${StoreInfo.name}</h1>
  ${isTable ? `<div class="table">Table ${target.title}<small>តុ ${target.title}</small></div>` : ""}
  <div class="scan">📱 ${isTable ? "Scan to order · ស្កេនដើម្បីកម្ម៉ង់" : "Scan for menu · ស្កេនមើលម៉ឺនុយ"}</div>
  <div class="qr">${getQrSvgString(target.url)}</div>
  <p class="hint">Open your phone camera and point it at the code<br/>បើកកាមេរ៉ាទូរស័ព្ទ ហើយតម្រង់ទៅកូដ</p>
  ${StoreInfo.wifi ? `<p class="wifi">Wi-Fi: ${StoreInfo.wifi}</p>` : ""}
</div>`;
        }).join("");
        popup.document.write(`<!DOCTYPE html><html><head><title>${StoreInfo.name} - QR cards</title>
<style>
  @page { size: A6; margin: 0; }
  * { box-sizing: border-box; margin: 0; font-family: Inter, "Koh Santepheap", system-ui, sans-serif; }
  body { padding: 0; }
  .card { width: 90mm; margin: 6mm auto; border: 1px solid #e7eaee; border-radius: 6mm; padding: 6mm; text-align: center; color: #0f2d40; page-break-after: always; break-after: page; }
  .card:last-child { page-break-after: auto; break-after: auto; }
  .logo { width: 14mm; height: 14mm; object-fit: contain; }
  h1 { font-size: 13pt; margin-top: 1.5mm; }
  .table { margin: 3mm auto 0; font-size: 22pt; font-weight: 800; line-height: 1.1; }
  .table small { display: block; font-size: 10pt; font-weight: 600; color: #5b6b78; }
  .scan { display: inline-block; margin-top: 3mm; background: #0f2d40; color: #fff; border-radius: 99px; padding: 1.5mm 4mm; font-size: 9.5pt; font-weight: 600; }
  .qr { width: 54mm; height: 54mm; margin: 3.5mm auto 3mm; }
  .qr svg { width: 100%; height: 100%; }
  .hint { font-size: 8pt; color: #5b6b78; }
  .wifi { margin-top: 2.5mm; font-size: 8.5pt; font-weight: 600; }
</style></head><body>${cards}<script>window.onload = () => { window.print(); }</script></body></html>`);
        popup.document.close();
    }

    const tableTargets = targets.filter(target => target.id !== GENERAL);

    return <div className="space-y-5">
        <div className="flex flex-wrap items-end justify-between gap-3">
            <div>
                <h2 className="!text-2xl font-bold tracking-tight">{t("qr.title")}</h2>
                <p className="text-muted-foreground">{t("qr.subTitle")}</p>
            </div>
            <Button type="button" className="h-11 rounded-xl shadow-md shadow-primary/20" onClick={() => onPrint(tableTargets)} disabled={!base || !tableTargets.length}>
                <Printer/> {t("qr.printAll", {count: tableTargets.length})}
            </Button>
        </div>

        <div className="grid gap-5 xl:grid-cols-[1fr_360px]">
            <div className="space-y-5 min-w-0">
                {/* Link settings */}
                <Card className="gap-3 p-5">
                    <div className="grid gap-4 lg:grid-cols-[1fr_auto] lg:items-end">
                        <div className="space-y-2">
                            <Label htmlFor="qrUrl">{t("qr.menuLink")}</Label>
                            <Input id="qrUrl" value={base} onChange={e => onChangeBase(e.target.value)} className="h-11 bg-white font-mono !text-sm"/>
                        </div>
                        <Button type="button" variant="ghost" className="h-11 text-primary" onClick={onReset}><RotateCcw/> {t("qr.reset")}</Button>
                    </div>
                    {isLocalOnly && <div className="flex gap-3 rounded-xl bg-amber-50 border border-amber-200 p-3 text-amber-800">
                        <AlertTriangle className="size-5 shrink-0 mt-0.5"/>
                        <p className="!text-sm">{t("qr.localWarning")}</p>
                    </div>}
                    <div className="grid sm:grid-cols-3 gap-2 rounded-xl bg-muted/60 p-3">
                        <p className="flex gap-2"><span>🪑</span><span className="!text-sm">{t("qr.perTable")}</span></p>
                        <p className="flex gap-2"><span>🛎️</span><span className="!text-sm">{t("qr.staffAlert")}</span></p>
                        <p className="flex gap-2"><span>🔄</span><span className="!text-sm">{t("qr.autoUpdate")}</span></p>
                    </div>
                </Card>

                {/* One QR per table + the general view-only QR */}
                <div className="grid gap-4 grid-cols-1 sm:grid-cols-2 2xl:grid-cols-3">
                    {targets.map(target => {
                        const isTable = target.id !== GENERAL;
                        const isPreview = preview?.id === target.id;
                        return <Card key={target.id} className={cn("gap-0 p-4 transition-shadow", isPreview && "ring-2 ring-primary")}>
                            <div className="flex items-center gap-3">
                                <span className={cn("size-11 rounded-xl flex items-center justify-center font-bold !text-base shrink-0",
                                    isTable ? "bg-primary text-white" : "bg-muted text-foreground")}>
                                    {isTable ? target.title : <Eye className="size-5"/>}
                                </span>
                                <div className="min-w-0 leading-tight">
                                    <p className="font-semibold truncate">{isTable ? `${t("pos.table")} ${target.title}` : target.title}</p>
                                    <p className="text-muted-foreground !text-xs truncate">{target.subTitle}</p>
                                </div>
                                <span className={cn("ml-auto shrink-0 rounded-full px-2 py-0.5 !text-[11px] font-semibold",
                                    isTable ? "bg-emerald-50 text-emerald-700" : "bg-muted text-muted-foreground")}>
                                    {t(isTable ? "qr.canOrder" : "qr.viewOnly")}
                                </span>
                            </div>
                            <div className="my-4 mx-auto rounded-2xl bg-white p-2.5 ring-1 ring-black/[0.06]">
                                {base && <QrCodeSvg value={target.url} className="size-40"/>}
                            </div>
                            <p className="font-mono !text-[11px] text-muted-foreground truncate text-center mb-3" title={target.url}>{target.url}</p>
                            <div className="grid grid-cols-4 gap-1.5">
                                <Button type="button" variant="outline" size="sm" className="h-9 rounded-lg" title={t("qr.print")} onClick={() => onPrint([target])}><Printer/></Button>
                                <Button type="button" variant="outline" size="sm" className="h-9 rounded-lg" title="PNG" onClick={() => onDownloadPng(target)}><Download/></Button>
                                <Button type="button" variant="outline" size="sm" className="h-9 rounded-lg" title={t("qr.copy")} onClick={() => onCopy(target.url)}><Copy/></Button>
                                <Button type="button" variant={isPreview ? "default" : "outline"} size="sm" className="h-9 rounded-lg" title={t("qr.phonePreview")} onClick={() => setPreviewId(target.id)}><Smartphone/></Button>
                            </div>
                        </Card>
                    })}
                </div>
            </div>

            {/* What customers see */}
            <div className="flex flex-col items-center xl:sticky xl:top-20 self-start">
                <p className="text-muted-foreground !text-sm mb-1">{t("qr.phonePreview")}</p>
                <p className="font-semibold mb-3 flex items-center gap-1.5">
                    {preview?.id !== GENERAL ? `${t("pos.table")} ${preview?.title}` : preview?.title}
                    <a href={preview?.url} target="_blank" rel="noreferrer" className="text-primary"><ExternalLink className="size-4"/></a>
                </p>
                <div className="w-[340px] h-[680px] rounded-[2.75rem] bg-[#0b1620] p-3 shadow-[0_30px_60px_-20px_rgba(15,45,64,0.45)]">
                    <div className="relative w-full h-full rounded-[2.1rem] overflow-hidden bg-background">
                        <div className="absolute top-2 left-1/2 -translate-x-1/2 w-24 h-6 rounded-full bg-[#0b1620] z-30"/>
                        {/* Same-site path, so the preview works even when the link is set to a Wi-Fi address */}
                        {preview && <iframe key={preview.id} src={preview.id === GENERAL ? MENU_PATH : `${MENU_PATH}?table=${preview.id}`} title="menu-preview" className="w-full h-full border-0"/>}
                    </div>
                </div>
                <p className="text-muted-foreground !text-xs mt-3 max-w-[340px] text-center">{t("qr.previewNote")}</p>
            </div>
        </div>
    </div>
}

export default QrMenuPage
