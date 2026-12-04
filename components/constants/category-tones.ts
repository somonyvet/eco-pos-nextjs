// Soft colour per menu category, used for menu cards and chips
export interface CategoryToneProps {
    thumb: string;
    chip: string;
}

const Tones: Record<string, CategoryToneProps> = {
    drink: {thumb: "from-amber-50 via-orange-50 to-amber-100", chip: "bg-amber-100 text-amber-800"},
    food: {thumb: "from-rose-50 via-orange-50 to-rose-100", chip: "bg-rose-100 text-rose-700"},
    beer: {thumb: "from-yellow-50 via-amber-50 to-yellow-100", chip: "bg-yellow-100 text-yellow-800"}
};

const Palette: CategoryToneProps[] = [
    {thumb: "from-sky-50 via-cyan-50 to-sky-100", chip: "bg-sky-100 text-sky-700"},
    {thumb: "from-emerald-50 via-teal-50 to-emerald-100", chip: "bg-emerald-100 text-emerald-700"},
    {thumb: "from-violet-50 via-fuchsia-50 to-violet-100", chip: "bg-violet-100 text-violet-700"}
];

export const getCategoryTone = (name?: string): CategoryToneProps => {
    const key = String(name ?? "").trim().toLowerCase();
    if (Tones[key]) return Tones[key];
    const hash = [...key].reduce((sum, char) => sum + char.charCodeAt(0), 0);
    return Palette[hash % Palette.length];
};

export const CategoryEmoji: Record<string, string> = {drink: "🧋", food: "🍜", beer: "🍺"};
