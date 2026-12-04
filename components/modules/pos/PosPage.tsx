import {useEffect, useMemo, useState} from "react";
import {useRouter} from "next/router";
// The clock moved to the header
// import {format} from "date-fns";
import {Search, X} from "lucide-react";
import {Input} from "@ui/input";
// import {Button} from "@ui/button";
import {Switch} from "@ui/switch";
import {Label} from "@ui/label";
import {cn} from "@/lib/utils";
import {useTranslate} from "@redux/hooks/langHook";
import {useMenuItem} from "@redux/hooks/menuItemHook";
import {useCategory} from "@redux/hooks/categoryHook";
import {useDiningTable} from "@redux/hooks/tableHook";
import {useOrder} from "@redux/hooks/orderHook";
import {usePos} from "@redux/hooks/posHook";
import {getCurrentSession, Sessions} from "@constants/sessions";
import {OrderStatusEnum, OrderTypeEnum, SessionEnum} from "@/components/types/enums/pos.enum";
import {MenuItemProps} from "@/components/types/menu-item";
import {OrderProps, PaymentProps} from "@/components/types/order";
import {SelectProps} from "@/components/types/select";
import MenuItemCard from "@/components/modules/pos/components/MenuItemCard";
import CartPanel from "@/components/modules/pos/components/CartPanel";
import ItemOptionDialog from "@/components/modules/pos/components/ItemOptionDialog";
import PaymentDialog from "@/components/modules/pos/components/PaymentDialog";
import ReceiptDialog from "@/components/modules/pos/components/ReceiptDialog";
import {CategoryEmoji} from "@constants/category-tones";

const ALL = "all";

const PosPage = () => {
    const router = useRouter();
    const {t} = useTranslate();
    const {menuItems, getAllMenuItems} = useMenuItem();
    const {getAllCategories} = useCategory();
    const {tables, getAllTables} = useDiningTable();
    const {getOrderById} = useOrder();
    const {cart, totals, onAddItem, onSetCartField, onLoadOrder, onSaveTab, onCheckout} = usePos();

    const [session, setSession] = useState<SessionEnum>(getCurrentSession());
    const [categories, setCategories] = useState<SelectProps[]>([]);
    const [categoryId, setCategoryId] = useState<string>(ALL);
    const [query, setQuery] = useState<string>("");
    const [showAll, setShowAll] = useState<boolean>(false);
    // const [now, setNow] = useState<Date>(new Date());
    const [optionItem, setOptionItem] = useState<MenuItemProps | null>(null);
    const [payOpen, setPayOpen] = useState<boolean>(false);
    const [receipt, setReceipt] = useState<OrderProps | null>(null);

    useEffect(() => {
        getAllMenuItems({fetchAll: true, status: true});
        getAllTables();
        getAllCategories({fetchAll: true, status: true}).then(options => setCategories(options ?? []));

        // Evening = pub: default new orders to table service
        if (!cart.items.length && !cart.orderId && getCurrentSession() === SessionEnum.EVENING)
            onSetCartField({type: OrderTypeEnum.DINE_IN});

        // const timer = setInterval(() => setNow(new Date()), 30000);
        // return () => clearInterval(timer);
        // eslint-disable-next-line
    }, []);

    // /pos?table=<id> starts a tab for that table, /pos?order=<id> adds items to an open tab
    useEffect(() => {
        if (!router.isReady) return;
        const {table, order} = router.query;

        if (typeof order === "string")
            getOrderById(order).then(res => {
                if (res.status === OrderStatusEnum.OPEN)
                    onLoadOrder(res);
            }).catch(() => null);
        else if (typeof table === "string")
            onSetCartField({type: OrderTypeEnum.DINE_IN, tableId: table, orderId: "", orderNo: ""});

        if (order || table)
            router.replace("/pos", undefined, {shallow: true});
        // eslint-disable-next-line
    }, [router.isReady]);

    const cartQty = useMemo(() => {
        const qty: Record<string, number> = {};
        cart.items.forEach(item => qty[item.menuItem] = (qty[item.menuItem] ?? 0) + item.qty);
        return qty;
    }, [cart.items]);

    const visibleItems = useMemo(() => {
        const keyword = query.trim().toLowerCase();
        return (menuItems.data ?? []).filter(item => {
            const itemCategory = typeof item.category === "object" ? item.category?._id : item.category;
            if (categoryId !== ALL && itemCategory !== categoryId) return false;
            if (!showAll && !keyword && !item.sessions.includes(session)) return false;
            if (keyword && !`${item.name} ${item.nameKh}`.toLowerCase().includes(keyword)) return false;
            return true;
        });
    }, [menuItems.data, categoryId, session, showAll, query]);

    // Only show categories that have something to sell right now
    const visibleCategories = useMemo(() => {
        const used = new Set((menuItems.data ?? [])
            .filter(item => showAll || item.sessions.includes(session))
            .map(item => typeof item.category === "object" ? item.category?._id : item.category));
        return categories.filter(category => used.has(category.value));
    }, [categories, menuItems.data, session, showAll]);

    const onClickItem = (item: MenuItemProps) => {
        if (item.hasDrinkOptions || item.sizes?.length)
            setOptionItem(item);
        else
            onAddItem(item);
    }

    const onConfirmPayment = (payment: PaymentProps) => onCheckout(payment).then(order => {
        setReceipt(order);
        getAllTables();
    });

    const onSendToTable = () => onSaveTab().then(() => getAllTables()).catch(() => null);

    const activeSession = Sessions.find(item => item.key === session)!;

    // Old top bar (session tabs, switch, clock, search, category chips)
    // return <div className="flex flex-col lg:flex-row gap-4 lg:h-[calc(100dvh-160px)]">
    //     {/* Menu side */}
    //     <div className="grow min-w-0 flex flex-col gap-3 lg:h-full">
    //         <div className="flex flex-wrap items-center gap-3 justify-between">
    //             <div className="flex items-center gap-1 rounded-xl bg-muted p-1">
    //                 {Sessions.map(item => (
    //                     <Button key={item.key} type="button" variant="ghost" onClick={() => setSession(item.key)}
    //                             className={cn("h-10 rounded-lg", session === item.key && cn("border shadow-sm", item.className))}>
    //                         <span>{item.emoji}</span> {t(item.label)}
    //                     </Button>
    //                 ))}
    //             </div>
    //             <div className="flex items-center gap-3">
    //                 <div className="flex items-center gap-2">
    //                     <Switch id="showAll" checked={showAll} onCheckedChange={setShowAll}/>
    //                     <Label htmlFor="showAll" className="cursor-pointer">{t("pos.showAllMenu")}</Label>
    //                 </div>
    //                 <div className="text-right leading-tight hidden sm:block">
    //                     <p className="font-semibold">{format(now, "HH:mm")}</p>
    //                     <p className="text-stone-500 !text-xs">{format(now, "EEE dd MMM")}</p>
    //                 </div>
    //             </div>
    //         </div>
    // 
    //         <div className="flex flex-col sm:flex-row gap-3">
    //             <div className="relative sm:w-72 shrink-0">
    //                 <Search className="absolute left-3 top-1/2 -translate-y-1/2 size-4 text-stone-400"/>
    //                 <Input value={query} onChange={e => setQuery(e.target.value)} placeholder={t("pos.searchMenu")} className="pl-9 h-10 bg-white"/>
    //             </div>
    //             <div className="flex gap-2 overflow-x-auto pb-1">
    //                 {[{label: "pos.allCategories", value: ALL}, ...visibleCategories].map(category => (
    //                     <Button key={category.value} type="button" variant={categoryId === category.value ? "default" : "outline"} className="h-10 rounded-full whitespace-nowrap" onClick={() => setCategoryId(category.value)}>
    //                         {t(category.label)}
    //                     </Button>
    //                 ))}
    //             </div>
    //         </div>

    const countByCategory = (id: string) => (menuItems.data ?? []).filter(item =>
        (showAll || item.sessions.includes(session)) &&
        (id === ALL || (typeof item.category === "object" ? item.category?._id : item.category) === id)).length;

    return <div className="flex flex-col lg:flex-row gap-4 lg:h-[calc(100dvh-104px)]">
        {/* Menu side */}
        <div className="grow min-w-0 flex flex-col gap-3 lg:h-full">
            <div className="flex flex-wrap items-center gap-3 justify-between">
                {/* Session switch */}
                <div className="flex items-center gap-1 rounded-2xl bg-white p-1 ring-1 ring-black/[0.05] shadow-[0_1px_2px_rgba(16,24,40,0.04)]">
                    {Sessions.map(item => {
                        const isActive = session === item.key;
                        return <button key={item.key} type="button" onClick={() => setSession(item.key)}
                                       className={cn("h-10 px-3.5 rounded-xl flex items-center gap-2 font-medium transition-all",
                                           isActive ? cn("border shadow-sm", item.className) : "text-muted-foreground hover:bg-muted")}>
                            <span className={cn("!text-lg leading-none transition-transform", isActive && "scale-110")}>{item.emoji}</span>
                            <span className="hidden sm:inline lg:hidden xl:inline whitespace-nowrap">{t(item.label)}</span>
                        </button>
                    })}
                </div>
                <div className="flex items-center gap-2 rounded-full bg-white px-3 h-10 ring-1 ring-black/[0.05]">
                    <Switch id="showAll" checked={showAll} onCheckedChange={setShowAll}/>
                    <Label htmlFor="showAll" className="cursor-pointer font-normal">{t("pos.showAllMenu")}</Label>
                </div>
            </div>

            <div className="flex flex-col sm:flex-row lg:flex-col xl:flex-row gap-3 sm:items-center lg:items-stretch xl:items-center">
                <div className="relative sm:w-60 lg:w-full xl:w-72 shrink-0">
                    <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 size-4 text-muted-foreground"/>
                    <Input value={query} onChange={e => setQuery(e.target.value)} placeholder={t("pos.searchMenu")}
                           className="pl-10 pr-9 h-11 rounded-full bg-white border-transparent ring-1 ring-black/[0.06] shadow-[0_1px_2px_rgba(16,24,40,0.04)] focus-visible:ring-2 focus-visible:ring-primary/40"/>
                    {query && <button type="button" onClick={() => setQuery("")} className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"><X className="size-4"/></button>}
                </div>
                <div className="flex gap-2 overflow-x-auto pb-1 thin-scroll">
                    {[{label: "pos.allCategories", value: ALL}, ...visibleCategories].map(category => {
                        const isActive = categoryId === category.value;
                        const emoji = category.value === ALL ? "✨" : CategoryEmoji[String(category.label).toLowerCase()] ?? "🍽️";
                        return <button key={category.value} type="button" onClick={() => setCategoryId(category.value)}
                                       className={cn("h-11 pl-2 pr-4 rounded-full whitespace-nowrap flex items-center gap-2 font-medium transition-all ring-1",
                                           isActive ? "bg-primary text-white ring-primary shadow-md shadow-primary/25" : "bg-white ring-black/[0.06] hover:ring-primary/40")}>
                            <span className={cn("size-7 rounded-full flex items-center justify-center !text-base", isActive ? "bg-white/15" : "bg-muted")}>{emoji}</span>
                            {t(category.label)}
                            <span className={cn("!text-xs rounded-full px-1.5 min-w-5 text-center", isActive ? "bg-white/20" : "bg-muted text-muted-foreground")}>{countByCategory(category.value)}</span>
                        </button>
                    })}
                </div>
            </div>

            <div className="grow overflow-y-auto -mx-1 px-1 pt-1 pb-4 thin-scroll">
                {visibleItems.length ? <div className="grid grid-cols-2 sm:grid-cols-3 xl:grid-cols-4 2xl:grid-cols-5 gap-3">
                    {visibleItems.map(item => (
                        <MenuItemCard key={item._id} item={item} inSession={item.sessions.includes(session)} cartQty={cartQty[item._id!] ?? 0} onClick={onClickItem}/>
                    ))}
                </div> : <div className="h-full min-h-60 flex flex-col items-center justify-center text-muted-foreground gap-3 rounded-2xl border-2 border-dashed border-black/[0.06]">
                    <span className="!text-5xl size-20 rounded-full bg-white shadow-sm flex items-center justify-center">{activeSession.emoji}</span>
                    <p>{t("pos.noMenu")}</p>
                    {!showAll && <button type="button" className="text-primary font-medium hover:underline" onClick={() => setShowAll(true)}>{t("pos.showAllMenu")} →</button>}
                </div>}
            </div>
        </div>

        {/* Cart side */}
        <CartPanel tables={tables} onCharge={() => setPayOpen(true)} onSaveTab={onSendToTable} className="lg:w-[340px] xl:w-[400px] shrink-0 lg:h-full"/>

        <ItemOptionDialog item={optionItem} onClose={() => setOptionItem(null)} onAdd={onAddItem}/>
        <PaymentDialog open={payOpen} setOpen={setPayOpen} total={totals.total} onConfirm={onConfirmPayment}/>
        <ReceiptDialog order={receipt} onClose={() => setReceipt(null)}/>
    </div>
}

export default PosPage
