import {FC, useEffect, useState} from "react";
import * as Yup from "yup";
import {useFormik} from "formik";
import {Plus, X} from "lucide-react";
import {Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle} from "@ui/dialog";
import {Button} from "@ui/button";
import {Input} from "@ui/input";
import {Label} from "@ui/label";
import {Switch} from "@ui/switch";
import {useTranslate} from "@redux/hooks/langHook";
import InputForm from "@/components/partials/forms/InputForm";
import SelectForm from "@/components/partials/forms/SelectForm";
import FileForm from "@/components/partials/forms/FileForm";
import UploadedImage from "@/components/modules/widgets/UploadedImage";
import {Status} from "@constants/options";
import {Sessions} from "@constants/sessions";
import {useMenuItem} from "@redux/hooks/menuItemHook";
import {useCategory} from "@redux/hooks/categoryHook";
import {InitialMenuItem, MenuSizeProps} from "@/components/types/menu-item";
import {SelectProps} from "@/components/types/select";
import {FileProps} from "@/components/types/file";
import {cn} from "@/lib/utils";
import PermissionRenderer from "@/components/partials/permission/PermissionRenderer";
import {PermissionEnum} from "@/components/types/enums/permission.enum";

interface Props {
    open: boolean;
    setOpen: (value: boolean) => void;
}

const EmojiChoices = ["☕", "🧋", "🍵", "🥤", "🧃", "🍹", "🍺", "🍻", "🍷", "🥃", "🍸", "🥐", "🍰", "🍜", "🍛", "🍚", "🍗", "🥩", "🍟", "🥗", "🍢", "🥜"];

const validationSchema = Yup.object().shape({
    name: Yup.string().required("Name is required"),
    categoryId: Yup.string().required("Category is required"),
    price: Yup.number().when("sizes", {
        is: (sizes: MenuSizeProps[]) => !sizes?.length,
        then: schema => schema.moreThan(0, "Price must be greater than 0").required("Price is required"),
        otherwise: schema => schema.notRequired()
    }),
    sessions: Yup.array().min(1, "Choose at least one time")
})

const MenuItemForm: FC<Props> = ({open, setOpen}) => {
    const {t} = useTranslate();
    const {menuItemObj, createMenuItem, updateMenuItem} = useMenuItem();
    const {getAllCategories} = useCategory();
    const [categories, setCategories] = useState<SelectProps[]>([]);
    const isUpdated = !!menuItemObj._id;

    useEffect(() => {
        if (open)
            getAllCategories({fetchAll: true}).then(options => setCategories(options ?? []));
        // eslint-disable-next-line
    }, [open]);

    const form = useFormik({
        initialValues: menuItemObj,
        validationSchema,
        enableReinitialize: true,
        validateOnMount: true,
        onSubmit: (values, {resetForm}) => {
            const payload = {...values, sizes: values.sizes.filter(size => size.name.trim() && Number(size.price) > 0).map(size => ({name: size.name.trim(), price: Number(size.price)}))};
            if (isUpdated)
                updateMenuItem(payload).then(() => setOpen(false));
            else
                createMenuItem(payload).then(() => {
                    resetForm({values: InitialMenuItem});
                    setOpen(false);
                });
        }
    })

    const {values} = form;

    const toggleSession = (session: string) => {
        const sessions = values.sessions.includes(session) ? values.sessions.filter(item => item !== session) : [...values.sessions, session];
        form.setFieldValue("sessions", Sessions.map(item => item.key).filter(key => sessions.includes(key)));
    }

    const setSize = (index: number, key: keyof MenuSizeProps, value: string) =>
        form.setFieldValue("sizes", values.sizes.map((size, i) => i === index ? {...size, [key]: value} : size));

    return <Dialog open={open}>
        <DialogContent showCloseButton={false} className="sm:max-w-2xl max-h-[92vh] overflow-y-auto">
            <form onSubmit={form.handleSubmit}>
                <DialogHeader className="mb-3">
                    <DialogTitle>{t(isUpdated ? "pos.menuForm.updateText" : "pos.menuForm.createText")}</DialogTitle>
                    <DialogDescription></DialogDescription>
                </DialogHeader>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-4">
                    <InputForm id="name" title="pos.menuForm.nameEn" form={form} name="name" required inputProps={{placeholder: "Iced Latte"}}/>
                    <InputForm id="nameKh" title="pos.menuForm.nameKh" form={form} name="nameKh" inputProps={{placeholder: "ឡាតេទឹកកក"}}/>
                    <SelectForm id="categoryId" name="categoryId" title="form.input.category" options={categories} form={form} placeholder="form.input.category" required/>
                    <InputForm id="price" title="pos.menuForm.priceUsd" form={form} name="price" required={!values.sizes.length} inputProps={{type: "number", min: 0, step: 0.25, disabled: !!values.sizes.length}}/>
                </div>

                {/* Picture: photo or emoji */}
                <div className="mb-4 space-y-2">
                    <Label>{t("pos.menuForm.picture")}</Label>
                    <div className="flex gap-4 items-start">
                        {values.image
                            ? <UploadedImage src={values.image} onRemoveImage={() => form.setFieldValue("image", "")}/>
                            : <FileForm id="image" callback={(files: FileProps[]) => form.setFieldValue("image", files[0]?.url ?? "")}/>}
                        <div className="grow">
                            <p className="text-stone-500 !text-xs mb-2">{t("pos.menuForm.emojiHint")}</p>
                            <div className="flex flex-wrap gap-1">
                                {EmojiChoices.map(emoji => (
                                    <button key={emoji} type="button" onClick={() => form.setFieldValue("emoji", emoji)}
                                            className={cn("size-9 rounded-lg border !text-xl hover:bg-stone-100", values.emoji === emoji && "border-primary ring-1 ring-primary bg-primary/5")}>
                                        {emoji}
                                    </button>
                                ))}
                            </div>
                        </div>
                    </div>
                </div>

                {/* When it is sold */}
                <div className="mb-4 space-y-2">
                    <Label>{t("pos.sellTime")} <span className="text-destructive">*</span></Label>
                    <div className="flex flex-wrap gap-2">
                        {Sessions.map(session => {
                            const active = values.sessions.includes(session.key);
                            return <button key={session.key} type="button" onClick={() => toggleSession(session.key)}
                                           className={cn("rounded-xl border-2 px-4 py-2 text-left transition-all", active ? session.className + " border-current" : "border-dashed text-stone-400")}>
                                <span className="mr-1">{session.emoji}</span>{t(session.label)}
                                <span className="block !text-xs opacity-75">{String(session.start).padStart(2, "0")}:00 – {String(session.end).padStart(2, "0")}:00</span>
                            </button>
                        })}
                    </div>
                </div>

                {/* Sizes */}
                <div className="mb-4 space-y-2">
                    <div className="flex items-center justify-between">
                        <Label>{t("pos.menuForm.sizes")}</Label>
                        <Button type="button" size="sm" variant="outline" onClick={() => form.setFieldValue("sizes", [...values.sizes, {name: "", price: ""}])}><Plus/> {t("pos.menuForm.addSize")}</Button>
                    </div>
                    {!values.sizes.length && <p className="text-stone-500 !text-xs">{t("pos.menuForm.sizesHint")}</p>}
                    {values.sizes.map((size, index) => (
                        <div key={index} className="flex gap-2">
                            <Input placeholder="S / M / L / Glass / Bucket" value={size.name} onChange={e => setSize(index, "name", e.target.value)} className="h-10"/>
                            <Input type="number" min={0} step={0.25} placeholder="$" value={size.price} onChange={e => setSize(index, "price", e.target.value)} className="h-10 w-32"/>
                            <Button type="button" size="icon-lg" variant="ghost" onClick={() => form.setFieldValue("sizes", values.sizes.filter((_, i) => i !== index))}><X/></Button>
                        </div>
                    ))}
                </div>

                <div className="flex items-center justify-between rounded-xl border p-3 mb-4">
                    <div>
                        <Label htmlFor="hasDrinkOptions">{t("pos.menuForm.drinkOptions")}</Label>
                        <p className="text-stone-500 !text-xs">{t("pos.menuForm.drinkOptionsHint")}</p>
                    </div>
                    <Switch id="hasDrinkOptions" checked={values.hasDrinkOptions} onCheckedChange={value => form.setFieldValue("hasDrinkOptions", value)}/>
                </div>

                {isUpdated && <SelectForm id="status" name="status" options={Status} form={form} placeholder="table.columns.status" value={String(Number(values.status))} title="table.columns.status" onSelectChange={value => form.setFieldValue("status", !!Number(value))} required/>}

                <DialogFooter>
                    <Button variant="ghost" type="button" onClick={() => setOpen(false)}>{t("crud.cancel")}</Button>
                    <PermissionRenderer permission={isUpdated ? PermissionEnum.MENU.UPDATE : PermissionEnum.MENU.CREATE}>
                        <Button disabled={!form.isValid || (isUpdated && !form.dirty)} type="submit">{t(isUpdated ? "crud.update" : "crud.create")}</Button>
                    </PermissionRenderer>
                </DialogFooter>
            </form>
        </DialogContent>
    </Dialog>
}

export default MenuItemForm
