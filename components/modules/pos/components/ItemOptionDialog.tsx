import {FC, ReactNode, useEffect, useState} from "react";
import {Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle} from "@ui/dialog";
import {Button} from "@ui/button";
import {Input} from "@ui/input";
import {Label} from "@ui/label";
import {Minus, Plus} from "lucide-react";
import {MenuItemProps} from "@/components/types/menu-item";
import {getItemPrice, ItemOptions} from "@redux/hooks/posHook";
import {IceLevels, SugarLevels} from "@constants/options";
import {formatKhr, formatUsd, usdToKhr} from "@utils/currencyHelper";
import MenuThumb from "@/components/modules/widgets/MenuThumb";
import {useTranslate} from "@redux/hooks/langHook";

interface Props {
    item: MenuItemProps | null;
    onClose: () => void;
    onAdd: (item: MenuItemProps, options: ItemOptions) => void;
}

const ChipGroup: FC<{label: string; options: {value: string; label: ReactNode}[]; value?: string; onChange: (value: string) => void}> = ({label, options, value, onChange}) => (
    <div className="space-y-2">
        <Label>{label}</Label>
        <div className="flex flex-wrap gap-2">
            {options.map(option => (
                <Button key={option.value} type="button" variant={value === option.value ? "default" : "outline"} className="h-10 min-w-16" onClick={() => onChange(option.value)}>
                    {option.label}
                </Button>
            ))}
        </div>
    </div>
)

const ItemOptionDialog: FC<Props> = ({item, onClose, onAdd}) => {
    const {t} = useTranslate();
    const [options, setOptions] = useState<ItemOptions>({});

    useEffect(() => {
        if (item)
            setOptions({
                size: item.sizes?.[0]?.name,
                sugar: item.hasDrinkOptions ? "100%" : undefined,
                ice: item.hasDrinkOptions ? "Normal ice" : undefined,
                note: "",
                qty: 1
            });
    }, [item]);

    if (!item)
        return null;

    const qty = options.qty ?? 1;
    const lineTotal = getItemPrice(item, options.size) * qty;
    const setOption = (key: keyof ItemOptions, value: any) => setOptions(prev => ({...prev, [key]: value}));

    const onSubmit = () => {
        onAdd(item, {...options, note: options.note?.trim()});
        onClose();
    }

    return <Dialog open={!!item} onOpenChange={value => !value && onClose()}>
        <DialogContent className="sm:max-w-lg">
            <DialogHeader>
                <div className="flex items-center gap-3">
                    <MenuThumb image={item.image} emoji={item.emoji} className="size-16 shrink-0"/>
                    <div className="text-left">
                        <DialogTitle>{item.name}</DialogTitle>
                        <DialogDescription>{item.nameKh}</DialogDescription>
                    </div>
                </div>
            </DialogHeader>

            <div className="space-y-4">
                {!!item.sizes?.length && <ChipGroup
                    label={t("pos.size")}
                    value={options.size}
                    onChange={value => setOption("size", value)}
                    options={item.sizes.map(size => ({value: size.name, label: <span>{size.name} <span className="opacity-70">{formatUsd(size.price)}</span></span>}))}
                />}
                {item.hasDrinkOptions && <>
                    <ChipGroup label={t("pos.sugar")} value={options.sugar} onChange={value => setOption("sugar", value)} options={SugarLevels.map(level => ({value: level, label: level}))}/>
                    <ChipGroup label={t("pos.ice")} value={options.ice} onChange={value => setOption("ice", value)} options={IceLevels.map(level => ({value: level, label: t(`pos.iceLevel.${level}`)}))}/>
                </>}
                <div className="space-y-2">
                    <Label htmlFor="itemNote">{t("pos.note")}</Label>
                    <Input id="itemNote" value={options.note ?? ""} onChange={e => setOption("note", e.target.value)} placeholder={t("pos.notePlaceholder")} className="h-10"/>
                </div>
                <div className="flex items-center justify-between">
                    <Label>{t("pos.qty")}</Label>
                    <div className="flex items-center gap-3">
                        <Button type="button" size="icon-lg" variant="outline" onClick={() => setOption("qty", Math.max(1, qty - 1))}><Minus/></Button>
                        <span className="w-8 text-center font-bold !text-lg">{qty}</span>
                        <Button type="button" size="icon-lg" variant="outline" onClick={() => setOption("qty", qty + 1)}><Plus/></Button>
                    </div>
                </div>
            </div>

            <DialogFooter>
                <Button type="button" variant="ghost" onClick={onClose}>{t("crud.cancel")}</Button>
                <Button type="button" className="h-11 min-w-48" onClick={onSubmit}>
                    {t("pos.addToOrder")} · {formatUsd(lineTotal)} <span className="opacity-75">({formatKhr(usdToKhr(lineTotal))})</span>
                </Button>
            </DialogFooter>
        </DialogContent>
    </Dialog>
}

export default ItemOptionDialog
