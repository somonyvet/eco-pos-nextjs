import {useEffect, useRef} from "react";
import {useRouter} from "next/router";
import {toast} from "sonner";
import {useOrder} from "@redux/hooks/orderHook";
import {useTranslate} from "@redux/hooks/langHook";
import {formatUsd} from "@utils/currencyHelper";

const STORAGE_KEY = "_qr_feed_after";
const POLL_MS = 8000;
export const QR_ORDER_EVENT = "qr-order";

// Short two-tone chime (no sound file needed). Browsers may block it until staff click the page once.
const playChime = () => {
    try {
        const context = new AudioContext();
        [880, 1320].forEach((frequency, index) => {
            const oscillator = context.createOscillator();
            const gain = context.createGain();
            oscillator.frequency.value = frequency;
            gain.gain.setValueAtTime(0.0001, context.currentTime + index * 0.18);
            gain.gain.exponentialRampToValueAtTime(0.25, context.currentTime + index * 0.18 + 0.02);
            gain.gain.exponentialRampToValueAtTime(0.0001, context.currentTime + index * 0.18 + 0.35);
            oscillator.connect(gain).connect(context.destination);
            oscillator.start(context.currentTime + index * 0.18);
            oscillator.stop(context.currentTime + index * 0.18 + 0.4);
        });
    } catch {
        // no audio, ignore
    }
}

// Lives in the admin layout: tells staff when a customer orders from a table QR code
const QrOrderNotifier = () => {
    const router = useRouter();
    const {t} = useTranslate();
    const {getQrFeed} = useOrder();
    const busy = useRef<boolean>(false);

    useEffect(() => {
        let stopped = false;

        const poll = async () => {
            if (busy.current || stopped) return;
            busy.current = true;
            try {
                const after = sessionStorage.getItem(STORAGE_KEY);
                // First run: only start listening from now (server time)
                const {events, now} = await getQrFeed(after ?? "9999");
                if (after && events.length) {
                    playChime();
                    events.forEach(event => toast(`📱 ${t("pos.table")} ${event.tableName} · ${t("qr.staff.newOrder")}`, {
                        description: `${event.items.join(", ")} · ${formatUsd(event.total)}`,
                        duration: 15000,
                        position: "top-right",
                        action: {label: t("qr.staff.view"), onClick: () => router.push("/tables")}
                    }));
                    window.dispatchEvent(new CustomEvent(QR_ORDER_EVENT, {detail: events}));
                }
                const latest = events.length ? events[events.length - 1].at : now;
                if (latest) sessionStorage.setItem(STORAGE_KEY, after && latest < after ? after : latest);
            } catch {
                // offline or logged out: try again next time
            } finally {
                busy.current = false;
            }
        }

        poll();
        const timer = setInterval(poll, POLL_MS);
        return () => {
            stopped = true;
            clearInterval(timer);
        }
        // eslint-disable-next-line
    }, []);

    return null;
}

export default QrOrderNotifier
