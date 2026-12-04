// Dummy data for the café & pub POS (menu, tables, orders).
// Orders are generated for the last 7 days up to "now", so the dashboard
// and order history always have realistic data.
import {format, setHours, setMinutes, subDays, subMinutes} from "date-fns";
import {getSessionByHour} from "@constants/sessions";
import type {Doc} from "@/lib/mock/data";

const oid = (prefix: string, n: number) => (prefix + n.toString(16)).padStart(24, "0");
const stamps = (iso: string) => ({createdAt: iso, updatedAt: iso, __v: 0});
const RATE = 4000;

export const cafeCategories = (): Doc[] => [
    ["Drink", "Coffee, tea and fresh drinks"],
    ["Food", "Khmer breakfast, rice and snacks"],
    ["Beer", "Draft, bottles and buckets"]
].map(([name, description], i) => ({
    _id: oid("b1", i + 1), name, description, status: true, ...stamps(subDays(new Date(), 60 - i).toISOString())
}));

const M = "morning", A = "afternoon", E = "evening";

export const cafeMenu = (categories: Doc[]): Doc[] => {
    const cat = (name: string) => categories.find(c => c.name === name)!._id;
    // [name, nameKh, category, emoji, price, sessions, drinkOptions, sizes]
    const list: [string, string, string, string, number, string[], boolean, [string, number][]][] = [
        // 5 drinks
        ["Khmer Iced Coffee", "កាហ្វេទឹកដោះគោទឹកកក", "Drink", "🧋", 1.25, [M, A], true, []],
        ["Iced Latte", "ឡាតេទឹកកក", "Drink", "☕", 2.0, [M, A], true, [["M", 2.0], ["L", 2.5]]],
        ["Iced Matcha Latte", "ម៉ាចាឡាតេទឹកកក", "Drink", "🍵", 2.75, [M, A], true, []],
        ["Lemon Iced Tea", "តែក្រូចឆ្មារទឹកកក", "Drink", "🍋", 1.5, [M, A, E], true, []],
        ["Fresh Coconut", "ដូងស្រស់", "Drink", "🥥", 1.5, [M, A, E], false, []],
        // 5 food
        ["Pork & Rice (Bai Sach Chrouk)", "បាយសាច់ជ្រូក", "Food", "🍚", 2.5, [M], false, []],
        ["Kuy Teav Noodle Soup", "គុយទាវ", "Food", "🍜", 2.5, [M], false, []],
        ["Fried Rice", "បាយឆា", "Food", "🍛", 3.0, [A, E], false, []],
        ["Beef Lok Lak", "ឡុកឡាក់សាច់គោ", "Food", "🥩", 5.5, [A, E], false, []],
        ["French Fries", "ដំឡូងបារាំងបំពង", "Food", "🍟", 2.5, [A, E], false, []],
        // 5 beer
        ["Draft Beer", "ស្រាបៀរស្រស់", "Beer", "🍺", 1.25, [E], false, [["Glass", 1.25], ["Pitcher", 5.0], ["Tower 3L", 12.0]]],
        ["Bottled Beer", "ស្រាបៀរដប", "Beer", "🍾", 1.5, [E], false, []],
        ["Canned Beer", "ស្រាបៀរកំប៉ុង", "Beer", "🍺", 1.25, [E], false, []],
        ["Beer Bucket (6 cans)", "ធុងស្រាបៀរ (៦កំប៉ុង)", "Beer", "🍻", 7.5, [E], false, []],
        ["Craft IPA", "ស្រាបៀរ IPA", "Beer", "🍺", 4.0, [E], false, []]
    ];

    return list.map(([name, nameKh, category, emoji, price, sessions, hasDrinkOptions, sizes], i) => ({
        _id: oid("b2", i + 1), name, nameKh, category: cat(category), emoji, image: "", price,
        sizes: sizes.map(([sizeName, sizePrice]) => ({name: sizeName, price: sizePrice})),
        sessions, hasDrinkOptions, status: true, ...stamps(subDays(new Date(), 50 - i).toISOString())
    }));
};

export const cafeTables = (): Doc[] => {
    // [name, zone, seats, open]
    const list: [string, string, number, boolean][] = [
        ["T1", "Indoor", 2, true], ["T2", "Indoor", 4, true], ["T3", "Indoor", 4, true],
        ["O1", "Outdoor", 6, true],
        ["B1", "Bar", 2, true]
    ];
    return list.map(([name, zone, seats, status], i) => ({
        _id: oid("b3", i + 1), name, zone, seats, status, ...stamps(new Date(Date.UTC(2026, 0, 1, 0, i)).toISOString())
    }));
};

// ---------- orders ----------
export const orderTotals = (items: Doc[], discount: number = 0) => {
    const subtotal = Number(items.reduce((sum, item) => sum + Number(item.unitPrice) * Number(item.qty), 0).toFixed(2));
    return {subtotal, total: Number(Math.max(0, subtotal - Number(discount || 0)).toFixed(2))};
};

export const cashPayment = (total: number, random: () => number) => {
    const dueKhr = Math.round(total * RATE / 100) * 100;
    // Customers pay with a USD note, riel, or a mix
    const style = random();
    let receivedUsd = 0, receivedKhr = 0;
    if (style < 0.45) receivedUsd = [1, 5, 10, 20].find(note => note >= total) ?? Math.ceil(total);
    else if (style < 0.8) receivedKhr = [5000, 10000, 20000, 50000, 100000].find(note => note >= dueKhr) ?? dueKhr;
    else {
        receivedUsd = Math.floor(total);
        receivedKhr = Math.ceil((dueKhr - receivedUsd * RATE) / 1000) * 1000;
    }
    const changeKhr = Math.max(0, Math.round((receivedUsd * RATE + receivedKhr - dueKhr) / 100) * 100);
    return {method: "cash", receivedUsd, receivedKhr, changeKhr, changeUsd: Number((changeKhr / RATE).toFixed(2))};
};

export const cafeOrders = (menu: Doc[], tables: Doc[]): Doc[] => {
    let seed = 20261203;
    const random = () => (seed = (seed * 9301 + 49297) % 233280) / 233280;
    const pick = <T, >(list: T[]) => list[Math.floor(random() * list.length)];
    const now = new Date();
    const orders: Doc[] = [];
    const openTables = tables.filter(table => table.status);
    const perDay: Record<string, number> = {};
    let n = 0;

    const makeItems = (session: string, count: number) => {
        const available = menu.filter(item => item.sessions.includes(session));
        const items: Doc[] = [];
        for (let i = 0; i < count; i++) {
            const item = pick(available);
            const size = item.sizes.length ? pick(item.sizes as Doc[]) : null;
            const sugar = item.hasDrinkOptions ? pick(["50%", "75%", "100%", "100%"]) : undefined;
            const ice = item.hasDrinkOptions ? pick(["Normal ice", "Normal ice", "Less ice"]) : undefined;
            const key = [item._id, size?.name, sugar, ice, ""].join("|");
            const existing = items.find(line => line.key === key);
            if (existing) {
                existing.qty += 1;
                continue;
            }
            items.push({
                key, menuItem: item._id, name: item.name, nameKh: item.nameKh, emoji: item.emoji,
                size: size?.name, sugar, ice, note: "", qty: session === "evening" ? 1 + Math.floor(random() * 3) : 1,
                unitPrice: size?.price ?? item.price
            });
        }
        return items;
    };

    const addOrder = (date: Date, status: string, forceTable?: Doc) => {
        const session = getSessionByHour(date.getHours());
        const isPub = session === "evening";
        const type = forceTable || (isPub ? random() < 0.85 : random() < 0.25) ? "dine_in" : "takeaway";
        const table = type === "dine_in" ? forceTable ?? pick(openTables) : null;
        const items = makeItems(session, isPub ? 2 + Math.floor(random() * 4) : 1 + Math.floor(random() * 3));
        const discount = random() < 0.08 ? 0.5 : 0;
        const {subtotal, total} = orderTotals(items, discount);
        const iso = date.toISOString();
        const paidTime = Math.min(date.getTime() + (type === "dine_in" ? 40 + random() * 80 : 2) * 60000, now.getTime() - 60000);
        const paidAt = status === "paid" ? new Date(paidTime).toISOString() : undefined;
        const payment = status === "paid"
            ? (random() < 0.32 ? {method: "khqr", receivedUsd: total, receivedKhr: 0, changeKhr: 0, changeUsd: 0} : cashPayment(total, random))
            : null;
        n++;
        const dayKey = format(date, "yyMMdd");
        perDay[dayKey] = (perDay[dayKey] ?? 0) + 1;
        orders.push({
            _id: oid("b4", n), orderNo: `${dayKey}-${String(perDay[dayKey]).padStart(3, "0")}`,
            type, table: table?._id ?? null, session, items, subtotal, discount, total, note: "",
            status, payment, cashier: "Axiom", paidAt, ...stamps(iso)
        });
    };

    // Paid orders for the last 7 days (today only up to now)
    for (let d = 6; d >= 0; d--) {
        const day = subDays(now, d);
        const slots: [number, number, number][] = [[6, 11, 11], [11, 17, 9], [17, 24, 8]]; // [fromHour, toHour, orders]
        for (const [from, to, count] of slots) {
            const total = Math.round(count * (0.7 + random() * 0.6));
            for (let i = 0; i < total; i++) {
                const hour = from + Math.floor(random() * (to - from));
                const date = setMinutes(setHours(day, hour), Math.floor(random() * 60));
                if (date > subMinutes(now, 15)) continue;
                addOrder(date, random() < 0.03 ? "cancelled" : "paid");
            }
        }
    }

    // A few tables with open orders right now
    [1, 3].forEach((tableIndex, i) => addOrder(subMinutes(now, 20 + i * 25), "open", openTables[tableIndex]));

    return orders;
};
