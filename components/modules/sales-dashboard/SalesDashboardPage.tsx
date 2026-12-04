import {useEffect, useState} from "react";
import {useRouter} from "next/router";
import {format} from "date-fns";
import {Armchair, DollarSign, ReceiptText, TrendingUp} from "lucide-react";
// import {CardTitle} from "@ui/card";
import {Card} from "@ui/card";
import DashboardWrapper from "@/components/layouts/shared/DashboardWrapper";
import TableContainer from "@/components/layouts/shared/TableContainer";
import InputForm from "@/components/partials/forms/InputForm";
import {useTranslate} from "@redux/hooks/langHook";
import {useOrder} from "@redux/hooks/orderHook";
import {Sessions, getSessionByHour, getSessionConfig} from "@constants/sessions";
import {PaymentMethodEnum} from "@/components/types/enums/pos.enum";
import {formatKhr, formatUsd, usdToKhr} from "@utils/currencyHelper";
import {orderColumns} from "@/components/modules/orders/table/orderColumns";
import OrderDetailDialog from "@/components/modules/orders/components/OrderDetailDialog";
import StatCard from "@/components/modules/sales-dashboard/components/StatCard";
import {cn} from "@/lib/utils";

// Business hours shown on the hourly chart (café opens 6am, pub closes 2am)
const ChartHours = [...Array.from({length: 18}, (_, i) => i + 6), 0, 1];

const SalesDashboardPage = () => {
    const {t} = useTranslate();
    const router = useRouter();
    const {salesSummary, orders, getSalesSummary, getAllOrders} = useOrder();
    const [date, setDate] = useState<string>(format(new Date(), "yyyy-MM-dd"));
    const [orderId, setOrderId] = useState<string | null>(null);

    useEffect(() => {
        getSalesSummary(date);
        // eslint-disable-next-line
    }, []);

    const onSelectDate = (value?: string) => {
        if (!value) return;
        setDate(value);
        getSalesSummary(value);
        getAllOrders({date: value, page: 1, size: 5});
    }

    const {totalSales, orderCount, averageOrder, openTables, openTabsTotal, bySession, byPayment, bestSellers, byHour} = salesSummary;
    const maxHour = Math.max(1, ...byHour.map(item => item.total));
    const maxBest = Math.max(1, ...bestSellers.map(item => item.qty));
    const cashTotal = byPayment.find(item => item.method === PaymentMethodEnum.CASH)?.total ?? 0;
    const khqrTotal = byPayment.find(item => item.method === PaymentMethodEnum.KHQR)?.total ?? 0;
    const cashPercent = totalSales ? Math.round(cashTotal / totalSales * 100) : 0;

    return <div className="space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
            {/* <CardTitle className="!text-xl">{t("pos.dashboardTitle")}</CardTitle> */}
            <div>
                <h2 className="!text-2xl font-bold tracking-tight">{t(`pos.layout.greeting.${getSessionByHour(new Date().getHours())}`)} 👋</h2>
                <p className="text-muted-foreground">{t("pos.dashboardTitle")} · {format(new Date(`${date}T00:00:00`), "EEEE dd MMM yyyy")}</p>
            </div>
            <InputForm id="date" name="date" className="mb-0 w-44 bg-white rounded-xl" inputProps={{type: "date", value: date}} onSelectDate={onSelectDate}/>
        </div>

        <div className="grid gap-5 grid-cols-1 sm:grid-cols-2 xl:grid-cols-4">
            {/* <StatCard title={t("pos.stats.sales")} value={totalSales} prefix="$" decimals={2} subText={formatKhr(usdToKhr(totalSales))} icon={<DollarSign/>} className="text-emerald-600 border-emerald-500 border-2" route="/orders"/> */}
            {/* <StatCard title={t("pos.stats.orders")} value={orderCount} subText={t("pos.stats.paidOrders")} icon={<ReceiptText/>} className="text-blue-600 border-blue-500 border-2" route="/orders"/> */}
            {/* <StatCard title={t("pos.stats.average")} value={averageOrder} prefix="$" decimals={2} subText={formatKhr(usdToKhr(averageOrder))} icon={<TrendingUp/>} className="text-amber-600 border-amber-500 border-2"/> */}
            {/* <StatCard title={t("pos.stats.openTables")} value={openTables} subText={`${t("pos.openTabsTotal")}: ${formatUsd(openTabsTotal)}`} icon={<Armchair/>} className="text-indigo-600 border-indigo-500 border-2" route="/tables"/> */}
            <StatCard title={t("pos.stats.sales")} value={totalSales} prefix="$" decimals={2} subText={formatKhr(usdToKhr(totalSales))} icon={<DollarSign/>} tone="bg-emerald-50 text-emerald-600" route="/orders"
                      className="bg-gradient-to-br from-primary to-[#2a6a8f] text-white [&_p]:text-white/70 [&>div>span]:bg-white/15 [&>div>span]:text-white [&_svg.lucide-arrow-up-right]:text-white"/>
            <StatCard title={t("pos.stats.orders")} value={orderCount} subText={t("pos.stats.paidOrders")} icon={<ReceiptText/>} tone="bg-sky-50 text-sky-600" route="/orders"/>
            <StatCard title={t("pos.stats.average")} value={averageOrder} prefix="$" decimals={2} subText={formatKhr(usdToKhr(averageOrder))} icon={<TrendingUp/>} tone="bg-amber-50 text-amber-600"/>
            <StatCard title={t("pos.stats.openTables")} value={openTables} subText={`${t("pos.openTabsTotal")}: ${formatUsd(openTabsTotal)}`} icon={<Armchair/>} tone="bg-violet-50 text-violet-600" route="/tables"/>
        </div>

        {/* Sales by time of day */}
        <div className="grid gap-5 grid-cols-1 md:grid-cols-3">
            {Sessions.map(session => {
                const data = bySession.find(item => item.session === session.key);
                const percent = totalSales ? Math.round((data?.total ?? 0) / totalSales * 100) : 0;
                // return <div key={session.key} className={cn("rounded-xl border-2 p-4 bg-white", session.className)}>
                //     <div className="flex items-center justify-between">
                //         <p className="font-semibold">{session.emoji} {t(session.label)}</p>
                //         <span className="!text-xs opacity-75">{String(session.start).padStart(2, "0")}:00 – {String(session.end).padStart(2, "0")}:00</span>
                //     </div>
                //     <p className="font-bold !text-2xl mt-2 text-stone-900">{formatUsd(data?.total ?? 0)}</p>
                //     <p className="text-stone-500 !text-xs">{data?.count ?? 0} {t("pos.stats.orders").toLowerCase()} · {percent}%</p>
                //     <div className="h-2 rounded-full bg-white/80 mt-3 overflow-hidden border">
                //         <div className={cn("h-full rounded-full transition-all duration-700", session.barClassName)} style={{width: `${percent}%`}}/>
                //     </div>
                // </div>
                return <Card key={session.key} className="gap-0 p-5">
                    <div className="flex items-center gap-3">
                        <span className={cn("size-11 rounded-xl border flex items-center justify-center !text-xl", session.className)}>{session.emoji}</span>
                        <div className="leading-tight">
                            <p className="font-semibold">{t(session.label)}</p>
                            <span className="!text-xs text-muted-foreground">{String(session.start).padStart(2, "0")}:00 – {String(session.end).padStart(2, "0")}:00</span>
                        </div>
                        <span className="ml-auto !text-xs font-semibold rounded-full bg-muted px-2 py-1">{percent}%</span>
                    </div>
                    <div className="flex items-end justify-between mt-4">
                        <p className="font-bold !text-2xl tabular-nums">{formatUsd(data?.total ?? 0)}</p>
                        <p className="text-muted-foreground !text-xs pb-1">{data?.count ?? 0} {t("pos.stats.orders").toLowerCase()}</p>
                    </div>
                    <div className="h-2 rounded-full bg-muted mt-3 overflow-hidden">
                        <div className={cn("h-full rounded-full transition-all duration-700", session.barClassName)} style={{width: `${percent}%`}}/>
                    </div>
                </Card>
            })}
        </div>

        <div className="grid gap-5 grid-cols-1 xl:grid-cols-3">
            {/* Hourly chart */}
            <DashboardWrapper title="pos.stats.byHour" className="xl:col-span-2 mb-0">
                <div className="h-56 flex items-end gap-1 pt-6 pb-1">
                    {ChartHours.map(hour => {
                        const total = byHour.find(item => item.hour === hour)?.total ?? 0;
                        const session = getSessionConfig(getSessionByHour(hour));
                        return <div key={hour} className="group flex-1 h-full flex flex-col justify-end items-center gap-1 min-w-0">
                            <span className="!text-[10px] text-stone-500 opacity-0 group-hover:opacity-100 whitespace-nowrap">{total ? formatUsd(total) : ""}</span>
                            <div className={cn("w-full max-w-7 rounded-t-lg min-h-0.5 transition-all duration-700", total ? session.barClassName : "bg-stone-100")} style={{height: `${total / maxHour * 100}%`}} title={`${hour}:00 · ${formatUsd(total)}`}/>
                            <span className="!text-[10px] text-stone-400">{hour}</span>
                        </div>
                    })}
                </div>
            </DashboardWrapper>

            {/* Payment split */}
            <DashboardWrapper title="pos.stats.payments" className="mb-0">
                <div className="space-y-4 pt-2">
                    <div className="h-3 rounded-full overflow-hidden flex gap-1 bg-stone-100">
                        <div className="bg-emerald-500 h-full" style={{width: `${cashPercent}%`}}/>
                        <div className="bg-[#e1232e] h-full" style={{width: `${totalSales ? 100 - cashPercent : 0}%`}}/>
                    </div>
                    <div className="flex justify-between"><span>💵 {t("pos.payment.cash")}</span><span className="font-semibold">{formatUsd(cashTotal)} <span className="text-stone-400">({cashPercent}%)</span></span></div>
                    <div className="flex justify-between"><span>📱 {t("pos.payment.khqr")}</span><span className="font-semibold">{formatUsd(khqrTotal)} <span className="text-stone-400">({totalSales ? 100 - cashPercent : 0}%)</span></span></div>
                    <p className="text-stone-500 !text-xs border-t pt-3">{t("pos.stats.cashInDrawer")}: <span className="font-semibold text-stone-800">{formatUsd(cashTotal)} / {formatKhr(usdToKhr(cashTotal))}</span></p>
                </div>
            </DashboardWrapper>
        </div>

        <div className="grid gap-5 grid-cols-1 xl:grid-cols-3">
            {/* Best sellers */}
            <DashboardWrapper title="pos.stats.bestSellers" className="mb-0">
                {!bestSellers.length ? <p className="text-stone-400 text-center py-8">{t("noData")}</p> : <ul className="space-y-3">
                    {bestSellers.map((item, index) => (
                        <li key={item.name} className="flex items-center gap-3">
                            <span className="w-5 text-stone-400 font-semibold">{index + 1}</span>
                            <span className="!text-2xl">{item.emoji}</span>
                            <div className="grow min-w-0">
                                <div className="flex justify-between gap-2">
                                    <span className="font-medium truncate">{item.name}</span>
                                    <span className="text-stone-500 whitespace-nowrap">{item.qty} · {formatUsd(item.total)}</span>
                                </div>
                                <div className="h-1.5 rounded-full bg-stone-100 mt-1 overflow-hidden">
                                    <div className="h-full bg-primary rounded-full" style={{width: `${item.qty / maxBest * 100}%`}}/>
                                </div>
                            </div>
                        </li>
                    ))}
                </ul>}
            </DashboardWrapper>

            {/* Latest orders */}
            <DashboardWrapper title="pos.stats.latestOrders" className="xl:col-span-2 mb-0">
                <TableContainer
                    columns={orderColumns(t, setOrderId).filter(col => ["orderNo", "type", "total", "payment", "status", "actions"].includes(col.accessorKey))}
                    data={orders.data ?? []}
                    meta={orders.meta}
                    activePage={orders.meta.page}
                    fetchMethod={() => getAllOrders({date, page: 1, size: 5})}
                    onClickPagination={page => getAllOrders({date, page, size: 5})}
                />
                <button type="button" className="text-primary font-medium my-3 hover:underline" onClick={() => router.push("/orders")}>{t("pos.viewAllOrders")} →</button>
            </DashboardWrapper>
        </div>

        <OrderDetailDialog orderId={orderId} onClose={() => setOrderId(null)}/>
    </div>
}

export default SalesDashboardPage
