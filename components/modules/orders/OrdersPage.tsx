import {useState} from "react";
import {format} from "date-fns";
import DashboardWrapper from "@/components/layouts/shared/DashboardWrapper";
import TableContainer from "@/components/layouts/shared/TableContainer";
import SearchField from "@/components/partials/forms/SearchField";
import SelectForm from "@/components/partials/forms/SelectForm";
import InputForm from "@/components/partials/forms/InputForm";
import {useTranslate} from "@redux/hooks/langHook";
import {useOrder} from "@redux/hooks/orderHook";
import {OrderStatusOptions, SessionOptions} from "@constants/options";
import {orderColumns} from "@/components/modules/orders/table/orderColumns";
import OrderDetailDialog from "@/components/modules/orders/components/OrderDetailDialog";

const ALL = "all";

const OrdersPage = () => {
    const {t} = useTranslate();
    const {orders, getAllOrders} = useOrder();
    const [orderId, setOrderId] = useState<string | null>(null);
    const [filters, setFilters] = useState<Record<string, string>>({date: format(new Date(), "yyyy-MM-dd"), session: ALL, status: ALL});

    const toParams = (values: Record<string, string>) => Object.fromEntries(Object.entries(values).filter(([, value]) => value && value !== ALL));
    const fetchOrders = (params: Record<string, any> = {}) => getAllOrders({...toParams(filters), ...params});

    const onFilter = (key: string, value?: string) => {
        const next = {...filters, [key]: value ?? ""};
        setFilters(next);
        getAllOrders({...toParams(next), page: 1});
    }

    return <DashboardWrapper
        title="menus.orders"
        subTitle="pos.ordersSubTitle"
        action={<div className="flex flex-wrap gap-2 justify-end [&>div]:mb-0">
            <InputForm id="date" name="date" className="w-40" inputProps={{type: "date", value: filters.date}} onSelectDate={value => onFilter("date", value)}/>
            <SelectForm id="session" name="session" className="w-40" options={[{label: "pos.allTimes", value: ALL}, ...SessionOptions]} value={filters.session} onSelectChange={value => onFilter("session", value)}/>
            <SelectForm id="status" name="status" className="w-36" options={[{label: "pos.allStatus", value: ALL}, ...OrderStatusOptions]} value={filters.status} onSelectChange={value => onFilter("status", value)}/>
            <SearchField className="w-48 h-10" onSearch={params => fetchOrders(params)} placeholder="pos.searchOrder"/>
        </div>}>
        <TableContainer columns={orderColumns(t, setOrderId)} data={orders.data ?? []} meta={orders.meta} fetchMethod={fetchOrders}/>
        <OrderDetailDialog orderId={orderId} onClose={() => setOrderId(null)}/>
    </DashboardWrapper>
}

export default OrdersPage
