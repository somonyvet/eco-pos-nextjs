import {UnitProps} from "@/components/types/variant";

export const hydrateVariantUnits = (units: UnitProps[] = [], baseUnit: string) => {
    return units.map((unit, index) => ({
        ...unit,
        value: index === 0 ? 1 : Number(unit.value ?? 0),
        compareUnit: index === 0 ? baseUnit : unit.compareUnit || baseUnit
    }));
}

export const getUnitBaseValue = (unit: UnitProps | undefined, units: UnitProps[] = [], visited = new Set<string>()): number => {
    if (!unit)
        return 0;

    const rawValue = Number(unit.value ?? 0);
    if (!unit.compareUnit || unit.compareUnit === unit.name)
        return rawValue;

    const unitKey = unit.name || `${rawValue}`;
    if (visited.has(unitKey))
        return rawValue;

    const comparedUnit = units.find(item => item.name === unit.compareUnit);
    if (!comparedUnit)
        return rawValue;

    visited.add(unitKey);
    const resolvedValue: number = rawValue * getUnitBaseValue(comparedUnit, units, visited);
    visited.delete(unitKey);

    return resolvedValue;
}

export const getResolvedUnit = (unit: UnitProps | undefined, units: UnitProps[] = []) => {
    if (!unit)
        return undefined;

    return {
        ...unit,
        value: getUnitBaseValue(unit, units)
    };
}

export const getResolvedUnits = (units: UnitProps[] = []) => {
    return units.map(unit => ({
        ...unit,
        value: getUnitBaseValue(unit, units)
    }));
}
