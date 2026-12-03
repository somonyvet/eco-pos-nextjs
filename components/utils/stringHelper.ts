import {UnitProps} from "@/components/types/variant";
import {getResolvedUnits} from "@utils/unitHelper";

export const renderQty = (qty: number, units: UnitProps[]) => {
    if (!units.length) return "";

    const sorted = getResolvedUnits(units).sort((a, b) => b.value - a.value);

    let remaining = qty;
    const result: string[] = [];

    for (const unit of sorted) {
        const count = Math.floor(remaining / unit.value);

        if (count > 0) {
            result.push(`${count} ${unit.name}`);
            remaining = remaining % unit.value;
        }
    }

    return result.join(" ");
}
