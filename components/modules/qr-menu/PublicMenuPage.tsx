import {useEffect, useMemo, useState} from "react";
import Image from "next/image";
import {useRouter} from "next/router";
import {CheckCircle2, Minus, Plus, ReceiptText, Search, ShoppingBag, Wifi, X} from "lucide-react";
import {toast} from "sonner";
import {Toaster} from "@ui/sonner";
import {Sheet, SheetContent, SheetDescription, SheetHeader, SheetTitle} from "@ui/sheet";
import {Button} from "@ui/button";
import {Textarea} from "@ui/textarea";
import ItemOptionDialog from "@/components/modules/pos/components/ItemOptionDialog";
import {getCartTotals, getItemPrice, ItemOptions} from "@redux/hooks/posHook";
import {OrderItemProps} from "@/components/types/order";
import AppLogo from "@assets/images/x_logo.png";
import {useTranslate} from "@redux/hooks/langHook";
import LangSwitcher from "@/components/layouts/shared/LangSwitcher";
import MenuThumb from "@/components/modules/widgets/MenuThumb";
import {getCurrentSession, getSessionConfig, Sessions} from "@constants/sessions";
import {CategoryEmoji, getCategoryTone} from "@constants/category-tones";
import {StoreInfo} from "@constants/site-configs";
import {formatKhr, formatUsd, usdToKhr} from "@utils/currencyHelper";
import {MenuItemProps} from "@/components/types/menu-item";
import {cn} from "@/lib/utils";
import {LanguagesEnum} from "@/components/types/enums/languages.enum";

interface PublicMenuProps {
    store: typeof StoreInfo;
    categories: { _id: string; name: string }[];
    items: MenuItemProps[];
    // Set when the customer scanned a table QR code
    table: { _id: string; name: string; zone: string; canOrder: boolean } | null;
}

interface TableBillProps {
    orderNo: string;
    items: OrderItemProps[];
    subtotal: number;
    discount: number;
    total: number;
}

const postJson = (url: string, body: any) => fetch(url, {method: "POST", headers: {"Content-Type": "application/json"}, body: JSON.stringify(body)})
    .then(res => res.json());

const NOW = "now";
const ALL = "all";

// What customers see after scanning the QR code.
// /m             -> view only
// /m?table=<id>  -> customers can also order to that table
const PublicMenuPage = () => {
    const router = useRouter();
    const {t, i18n} = useTranslate();
    const [cart, setCart] = useState<OrderItemProps[]>([]);
    const [cartOpen, setCartOpen] = useState<boolean>(false);
    const [orderNote, setOrderNote] = useState<string>("");
    const [sending, setSending] = useState<boolean>(false);
    const [sentOrder, setSentOrder] = useState<{ orderNo: string; itemCount: number } | null>(null);
    const [bill, setBill] = useState<TableBillProps | null | undefined>(undefined);
    const [billOpen, setBillOpen] = useState<boolean>(false);
    const [optionItem, setOptionItem] = useState<MenuItemProps | null>(null);
    const [menu, setMenu] = useState<PublicMenuProps | null>(null);
    const [error, setError] = useState<boolean>(false);
    const [time, setTime] = useState<string>(NOW);
    const [query, setQuery] = useState<string>("");
    const [mounted, setMounted] = useState<boolean>(false);
    const isKm = i18n.language === LanguagesEnum.KM;

    const tableId = typeof router.query.table === "string" ? router.query.table : "";
    const cartKey = `_qr_cart_${tableId}`;

    useEffect(() => {
        setMounted(true);
        if (!router.isReady) return;
        // Plain fetch: this page has no login token
        fetch(`/api/public/menu${tableId ? `?table=${encodeURIComponent(tableId)}` : ""}`)
            .then(res => res.json())
            .then(res => res?.success ? setMenu(res.data) : setError(true))
            .catch(() => setError(true));
        // Keep the cart if the customer refreshes the page
        if (tableId) {
            try {
                setCart(JSON.parse(localStorage.getItem(cartKey) ?? "[]"));
            } catch {
                setCart([]);
            }
        }
        // eslint-disable-next-line
    }, [router.isReady, tableId]);

    useEffect(() => {
        if (tableId && mounted) localStorage.setItem(cartKey, JSON.stringify(cart));
        // eslint-disable-next-line
    }, [cart]);

    const table = menu?.table ?? null;
    const canOrder = !!table?.canOrder;
    const cartTotals = getCartTotals(cart);
    const cartQty = useMemo(() => {
        const qty: Record<string, number> = {};
        cart.forEach(line => qty[line.menuItem] = (qty[line.menuItem] ?? 0) + line.qty);
        return qty;
    }, [cart]);

    const addLine = (item: MenuItemProps, options: ItemOptions = {}) => {
        const {size, sugar, ice, note = "", qty = 1} = options;
        const key = [item._id, size, sugar, ice, note].join("|");
        setCart(prev => prev.some(line => line.key === key)
            ? prev.map(line => line.key === key ? {...line, qty: line.qty + qty} : line)
            : [...prev, {key, menuItem: item._id!, name: item.name, nameKh: item.nameKh, emoji: item.emoji, size, sugar, ice, note, qty, unitPrice: getItemPrice(item, size)}]);
        toast.success(`${item.emoji ?? ""} ${isKm && item.nameKh ? item.nameKh : item.name} · ${t("qr.public.added")}`, {position: "top-center", duration: 1500});
    }

    const onClickAdd = (item: MenuItemProps) => {
        if (item.hasDrinkOptions || item.sizes?.length) setOptionItem(item);
        else addLine(item);
    }

    const setLineQty = (key: string, qty: number) =>
        setCart(prev => qty <= 0 ? prev.filter(line => line.key !== key) : prev.map(line => line.key === key ? {...line, qty} : line));

    const onSend = () => {
        if (!table || !cart.length) return;
        setSending(true);
        postJson("/api/public/orders", {
            table: table._id,
            note: orderNote,
            items: cart.map(({menuItem, size, sugar, ice, note, qty}) => ({menuItem, size, sugar, ice, note, qty}))
        }).then(res => {
            if (!res?.success) {
                toast.error(res?.message ?? t("qr.public.sendError"), {position: "top-center"});
                return;
            }
            setCart([]);
            setOrderNote("");
            setCartOpen(false);
            setSentOrder({orderNo: res.data.orderNo, itemCount: res.data.itemCount});
        }).catch(() => toast.error(t("qr.public.sendError"), {position: "top-center"}))
            .finally(() => setSending(false));
    }

    const onOpenBill = () => {
        if (!table) return;
        setBill(undefined);
        setBillOpen(true);
        fetch(`/api/public/orders?table=${encodeURIComponent(table._id)}`)
            .then(res => res.json())
            .then(res => setBill(res?.success ? res.data : null))
            .catch(() => setBill(null));
    }

    const itemName = (item: { name: string; nameKh?: string }) => isKm && item.nameKh ? item.nameKh : item.name;

    const session = getCurrentSession();
    const sessionConfig = getSessionConfig(session);
    const store = menu?.store ?? StoreInfo;

    const visibleItems = useMemo(() => {
        const keyword = query.trim().toLowerCase();
        return (menu?.items ?? []).filter(item => {
            if (keyword) return `${item.name} ${item.nameKh}`.toLowerCase().includes(keyword);
            if (time === NOW) return item.sessions.includes(session);
            if (time === ALL) return true;
            return item.sessions.includes(time);
        });
    }, [menu, time, query, session]);

    const groups = (menu?.categories ?? [])
        .map(category => ({...category, items: visibleItems.filter(item => item.category === category._id)}))
        .filter(group => group.items.length);

    const onJump = (id: string) => document.getElementById(`cat-${id}`)?.scrollIntoView({behavior: "smooth", block: "start"});

    if (!mounted) return null;

    return <div className="min-h-dvh bg-background">
        <div className="mx-auto max-w-xl pb-10">
            {/* Store header */}
            <header className="relative overflow-hidden bg-[#0f2d40] text-white px-5 pt-6 pb-16 sm:rounded-b-3xl">
                <div className="absolute -top-24 -right-16 size-64 rounded-full bg-gold/25 blur-3xl"/>
                <div className="absolute -bottom-24 -left-10 size-64 rounded-full bg-sky-400/15 blur-3xl"/>
                <div className="relative flex items-center gap-3">
                    <span className="size-14 rounded-2xl bg-white flex items-center justify-center overflow-hidden shadow-lg shadow-black/30 shrink-0">
                        <Image src={AppLogo} alt="logo" width={52} height={52} className="object-contain scale-150" priority/>
                    </span>
                    <div className="min-w-0 grow">
                        <h1 className="font-bold !text-xl leading-tight truncate">{store.name}</h1>
                        <p className="text-white/60 !text-sm truncate">{store.address}</p>
                    </div>
                    <LangSwitcher className="rounded-full bg-white/10 hover:bg-white/20 size-10 shrink-0"/>
                </div>
                {table && <div className="relative mt-5 flex items-center gap-3 rounded-2xl bg-white/10 border border-white/10 p-3">
                    <span className="size-12 rounded-xl bg-gold text-[#0f2d40] font-bold !text-lg flex items-center justify-center shrink-0">{table.name}</span>
                    <div className="min-w-0 grow leading-tight">
                        <p className="font-semibold">{t("pos.table")} {table.name}</p>
                        <p className="text-white/60 !text-xs">{canOrder ? t("qr.public.orderHere") : t("qr.public.tableClosed")}</p>
                    </div>
                    <button type="button" onClick={onOpenBill} className="shrink-0 h-10 px-3 rounded-xl bg-white text-[#0f2d40] font-semibold flex items-center gap-1.5">
                        <ReceiptText className="size-4"/><span className="!text-sm">{t("qr.public.myOrder")}</span>
                    </button>
                </div>}
                {tableId && menu && !table && <p className="relative mt-4 rounded-xl bg-amber-400/15 border border-amber-300/30 text-amber-100 px-3 py-2 !text-sm">{t("qr.public.tableNotFound")}</p>}
                <div className="relative flex flex-wrap gap-2 mt-4">
                    <span className="inline-flex items-center gap-1.5 rounded-full bg-white/10 border border-white/10 px-3 py-1.5">
                        <span>{sessionConfig.emoji}</span>
                        <span className="!text-sm">{t("pos.layout.nowServing")}: <b className="!text-sm">{t(sessionConfig.label)}</b></span>
                    </span>
                    {store.wifi && <span className="inline-flex items-center gap-1.5 rounded-full bg-white/10 border border-white/10 px-3 py-1.5">
                        <Wifi className="size-4 text-gold"/>
                        <span className="!text-sm">{store.wifi}</span>
                    </span>}
                </div>
            </header>

            {/* Search + time filter */}
            <div className="relative -mt-10 px-4">
                <div className="rounded-2xl bg-white p-3 shadow-[0_12px_32px_-12px_rgba(15,45,64,0.3)] space-y-3">
                    <div className="relative">
                        <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 size-4 text-muted-foreground"/>
                        <input value={query} onChange={e => setQuery(e.target.value)} placeholder={t("qr.public.search")}
                               className="w-full h-11 rounded-xl bg-muted pl-10 pr-9 outline-none focus:ring-2 focus:ring-primary/30"/>
                        {query && <button type="button" onClick={() => setQuery("")} className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground"><X className="size-4"/></button>}
                    </div>
                    <div className="flex gap-1.5 overflow-x-auto thin-scroll -mx-1 px-1">
                        {[
                            {key: NOW, label: "qr.public.now", emoji: "⏰"},
                            ...Sessions.map(item => ({key: item.key as string, label: item.label, emoji: item.emoji})),
                            {key: ALL, label: "qr.public.allDay", emoji: "📋"}
                        ].map(item => <button key={item.key} type="button" onClick={() => setTime(item.key)}
                                              className={cn("h-9 px-3 rounded-full whitespace-nowrap flex items-center gap-1.5 transition-colors",
                                                  time === item.key ? "bg-primary text-white" : "bg-muted text-foreground/70")}>
                            <span>{item.emoji}</span><span className="!text-sm font-medium">{t(item.label)}</span>
                        </button>)}
                    </div>
                </div>
            </div>

            {/* Category jump bar */}
            {groups.length > 1 && <nav className="sticky top-0 z-10 bg-background/90 backdrop-blur-md px-4 py-3 flex gap-2 overflow-x-auto thin-scroll">
                {groups.map(group => <button key={group._id} type="button" onClick={() => onJump(group._id)}
                                             className="h-9 pl-1.5 pr-3.5 rounded-full bg-white ring-1 ring-black/[0.06] whitespace-nowrap flex items-center gap-1.5">
                    <span className="size-6 rounded-full bg-muted flex items-center justify-center">{CategoryEmoji[group.name.toLowerCase()] ?? "🍽️"}</span>
                    <span className="!text-sm font-medium">{group.name}</span>
                    <span className="!text-xs text-muted-foreground">{group.items.length}</span>
                </button>)}
            </nav>}

            {/* Menu list */}
            <main className="px-4 pt-2 space-y-7">
                {error && <p className="text-center text-muted-foreground py-16">{t("qr.public.loadError")}</p>}
                {!error && !menu && <div className="space-y-3 pt-4">
                    {Array.from({length: 5}).map((_, i) => <div key={i} className="h-24 rounded-2xl bg-white animate-pulse"/>)}
                </div>}
                {menu && !groups.length && <div className="text-center text-muted-foreground py-16">
                    <p className="!text-4xl mb-2">🔍</p>
                    <p>{t("qr.public.empty")}</p>
                </div>}

                {groups.map(group => {
                    const tone = getCategoryTone(group.name);
                    return <section key={group._id} id={`cat-${group._id}`} className="scroll-mt-16">
                        <h2 className="font-bold !text-lg mb-3 flex items-center gap-2">
                            {group.name}
                            <span className={cn("!text-xs font-semibold rounded-full px-2 py-0.5", tone.chip)}>{group.items.length}</span>
                        </h2>
                        <ul className="space-y-2.5">
                            {group.items.map(item => {
                                const prices = item.sizes?.length ? item.sizes : [{name: "", price: item.price}];
                                const soldNow = item.sessions.includes(session);
                                const inCart = cartQty[item._id!] ?? 0;
                                return <li key={item._id} className={cn("relative flex gap-3 rounded-2xl bg-white p-2.5 ring-1 ring-black/[0.04] shadow-[0_1px_2px_rgba(16,24,40,0.04)]", inCart > 0 && "ring-2 ring-primary")}>
                                    {canOrder && soldNow && <button type="button" onClick={() => onClickAdd(item)} aria-label={t("pos.addToOrder")}
                                                                    className="absolute right-2.5 bottom-2.5 size-10 rounded-full bg-primary text-white flex items-center justify-center shadow-md shadow-primary/30 active:scale-95 transition-transform">
                                        {inCart > 0 ? <span className="font-bold">{inCart}</span> : <Plus className="size-5"/>}
                                    </button>}
                                    <MenuThumb image={item.image} emoji={item.emoji} className={cn("size-20 shrink-0 rounded-xl bg-gradient-to-br", tone.thumb)} emojiClassName="!text-4xl"/>
                                    <div className="grow min-w-0 py-0.5">
                                        <p className={cn("font-semibold leading-tight", canOrder && "pr-10")}>{itemName(item)}</p>
                                        <p className="text-muted-foreground !text-xs leading-tight mt-0.5 truncate">{isKm ? item.name : item.nameKh}</p>
                                        <div className="mt-1.5 space-y-0.5">
                                            {prices.map(size => <div key={size.name} className="flex items-baseline gap-2">
                                                {size.name && <span className="!text-xs text-muted-foreground w-16 truncate">{size.name}</span>}
                                                <span className="font-bold text-primary tabular-nums">{formatUsd(size.price)}</span>
                                                <span className="!text-xs text-muted-foreground tabular-nums">{formatKhr(usdToKhr(size.price))}</span>
                                            </div>)}
                                        </div>
                                        {!soldNow && <div className="mt-1.5 flex flex-wrap gap-1">
                                            {item.sessions.map(key => {
                                                const config = getSessionConfig(key);
                                                return <span key={key} className={cn("rounded-full border px-1.5 py-px !text-[10px] font-medium", config.className)}>{config.emoji} {t(config.label)}</span>
                                            })}
                                        </div>}
                                    </div>
                                </li>
                            })}
                        </ul>
                    </section>
                })}
            </main>

            <footer className={cn("px-6 pt-10 text-center space-y-1", cart.length && "pb-24")}>
                <p className="font-medium">{canOrder ? `🙋 ${t("qr.public.payAtCounter")}` : `🙋 ${t("qr.public.viewOnly")}`}</p>
                <p className="text-muted-foreground !text-xs">{t("qr.public.priceNote")}</p>
                {store.phone && <p className="text-muted-foreground !text-xs">☎ {store.phone}</p>}
            </footer>
        </div>

        <Toaster/>

        {/* Order bar */}
        {canOrder && cart.length > 0 && <div className="fixed inset-x-0 bottom-0 z-20 p-3 pb-[max(0.75rem,env(safe-area-inset-bottom))]">
            <button type="button" onClick={() => setCartOpen(true)}
                    className="mx-auto max-w-xl w-full h-14 rounded-2xl bg-primary text-white flex items-center gap-3 px-4 shadow-xl shadow-primary/30 active:scale-[0.99] transition-transform">
                <span className="relative">
                    <ShoppingBag className="size-6"/>
                    <span className="absolute -top-2 -right-2 min-w-5 h-5 px-1 rounded-full bg-gold text-[#0f2d40] !text-[11px] font-bold flex items-center justify-center">{cartTotals.itemCount}</span>
                </span>
                <span className="font-semibold grow text-left">{t("qr.public.viewCart")}</span>
                <span className="font-bold tabular-nums">{formatUsd(cartTotals.total)}</span>
            </button>
        </div>}

        {/* Cart */}
        <Sheet open={cartOpen} onOpenChange={setCartOpen}>
            <SheetContent side="bottom" className="rounded-t-3xl max-h-[88dvh] flex flex-col gap-0 p-0 mx-auto max-w-xl">
                <SheetHeader className="px-5 pt-5 pb-3 border-b">
                    <SheetTitle className="!text-lg">{t("qr.public.yourCart")} · {t("pos.table")} {table?.name}</SheetTitle>
                    <SheetDescription>{t("qr.public.cartHint")}</SheetDescription>
                </SheetHeader>
                <ul className="grow overflow-y-auto px-4 py-2 divide-y thin-scroll">
                    {cart.map(line => {
                        const options = [line.size, line.sugar && `${t("pos.sugar")} ${line.sugar}`, line.ice && t(`pos.iceLevel.${line.ice}`), line.note].filter(Boolean).join(" · ");
                        return <li key={line.key} className="flex items-center gap-3 py-3">
                            <span className="!text-2xl size-11 shrink-0 rounded-xl bg-muted flex items-center justify-center">{line.emoji}</span>
                            <div className="grow min-w-0">
                                <p className="font-medium leading-tight truncate">{itemName(line)}</p>
                                {options && <p className="text-muted-foreground !text-xs truncate">{options}</p>}
                                <p className="font-semibold !text-sm">{formatUsd(line.unitPrice * line.qty)}</p>
                            </div>
                            <div className="flex items-center rounded-full ring-1 ring-black/10 p-0.5">
                                <button type="button" className="size-9 rounded-full flex items-center justify-center" onClick={() => setLineQty(line.key, line.qty - 1)}>
                                    {line.qty === 1 ? <X className="size-4 text-destructive"/> : <Minus className="size-4"/>}
                                </button>
                                <span className="w-7 text-center font-semibold">{line.qty}</span>
                                <button type="button" className="size-9 rounded-full bg-primary text-white flex items-center justify-center" onClick={() => setLineQty(line.key, line.qty + 1)}><Plus className="size-4"/></button>
                            </div>
                        </li>
                    })}
                </ul>
                <div className="border-t p-4 space-y-3 pb-[max(1rem,env(safe-area-inset-bottom))]">
                    <Textarea value={orderNote} onChange={e => setOrderNote(e.target.value)} maxLength={200} placeholder={t("qr.public.notePlaceholder")} className="min-h-14 rounded-xl"/>
                    <div className="flex justify-between items-end">
                        <span className="text-muted-foreground">{t("pos.total")} ({cartTotals.itemCount})</span>
                        <span className="text-right leading-tight">
                            <span className="block font-bold !text-2xl tabular-nums">{formatUsd(cartTotals.total)}</span>
                            <span className="text-muted-foreground !text-xs">{formatKhr(usdToKhr(cartTotals.total))}</span>
                        </span>
                    </div>
                    <Button type="button" className="w-full h-13 rounded-2xl !text-base shadow-lg shadow-primary/25" disabled={sending || !cart.length} onClick={onSend}>
                        {sending ? "..." : t("qr.public.sendOrder")}
                    </Button>
                </div>
            </SheetContent>
        </Sheet>

        {/* Sent */}
        <Sheet open={!!sentOrder} onOpenChange={value => !value && setSentOrder(null)}>
            <SheetContent side="bottom" className="rounded-t-3xl mx-auto max-w-xl p-6 pb-[max(1.5rem,env(safe-area-inset-bottom))] items-center text-center gap-3">
                <SheetHeader className="items-center p-0">
                    <CheckCircle2 className="size-16 text-emerald-500"/>
                    <SheetTitle className="!text-xl">{t("qr.public.sentTitle")}</SheetTitle>
                    <SheetDescription>{t("qr.public.sentText", {table: table?.name ?? ""})}</SheetDescription>
                </SheetHeader>
                <p className="text-muted-foreground !text-sm">#{sentOrder?.orderNo}</p>
                <div className="grid grid-cols-2 gap-2 w-full pt-2">
                    <Button type="button" variant="outline" className="h-12 rounded-xl" onClick={() => {setSentOrder(null); onOpenBill();}}>{t("qr.public.myOrder")}</Button>
                    <Button type="button" className="h-12 rounded-xl" onClick={() => setSentOrder(null)}>{t("qr.public.orderMore")}</Button>
                </div>
            </SheetContent>
        </Sheet>

        {/* What this table has ordered so far */}
        <Sheet open={billOpen} onOpenChange={setBillOpen}>
            <SheetContent side="bottom" className="rounded-t-3xl max-h-[85dvh] flex flex-col gap-0 p-0 mx-auto max-w-xl">
                <SheetHeader className="px-5 pt-5 pb-3 border-b">
                    <SheetTitle className="!text-lg">{t("qr.public.myOrder")} · {t("pos.table")} {table?.name}</SheetTitle>
                    <SheetDescription>{bill?.orderNo ? `#${bill.orderNo}` : " "}</SheetDescription>
                </SheetHeader>
                <div className="grow overflow-y-auto px-5 py-3 thin-scroll">
                    {bill === undefined && <p className="text-center text-muted-foreground py-10">{t("loading")}...</p>}
                    {bill === null && <p className="text-center text-muted-foreground py-10">{t("qr.public.noOrderYet")}</p>}
                    {bill && <ul className="space-y-2.5">
                        {bill.items.map(line => <li key={line.key} className="flex gap-3 items-start">
                            <span className="!text-xl w-7 text-center">{line.emoji}</span>
                            <div className="grow min-w-0">
                                <p className="leading-tight">{line.qty} × {itemName(line)}</p>
                                {(line.size || line.note) && <p className="text-muted-foreground !text-xs">{[line.size, line.note].filter(Boolean).join(" · ")}</p>}
                            </div>
                            <span className="font-medium tabular-nums">{formatUsd(line.unitPrice * line.qty)}</span>
                        </li>)}
                    </ul>}
                </div>
                {bill && <div className="border-t p-5 space-y-1 pb-[max(1.25rem,env(safe-area-inset-bottom))]">
                    {!!bill.discount && <div className="flex justify-between text-emerald-700"><span>{t("pos.discount")}</span><span>-{formatUsd(bill.discount)}</span></div>}
                    <div className="flex justify-between items-end">
                        <span className="font-semibold">{t("pos.total")}</span>
                        <span className="text-right leading-tight">
                            <span className="block font-bold !text-2xl tabular-nums">{formatUsd(bill.total)}</span>
                            <span className="text-muted-foreground !text-xs">{formatKhr(usdToKhr(bill.total))}</span>
                        </span>
                    </div>
                    <p className="text-muted-foreground !text-xs text-center pt-2">{t("qr.public.askBill")}</p>
                </div>}
            </SheetContent>
        </Sheet>

        <ItemOptionDialog item={optionItem} onClose={() => setOptionItem(null)} onAdd={addLine}/>
    </div>
}

export default PublicMenuPage
