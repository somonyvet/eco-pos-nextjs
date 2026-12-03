export const filterObj = (keys: string[], obj: Record<string, any> = {}) => {
    keys.forEach(key => delete obj[key]);

    return obj;
}