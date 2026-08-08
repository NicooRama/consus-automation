// Helpers for reading/writing values on nested objects via a dot-delimited path
// (e.g. 'auth.token'). Used to map dynamic form-builder fields, whose keys may
// be nested, to and from the stored params/credentials objects.

export const getNestedValue = (obj: Record<string, any>, path: string): any =>
    path.split('.').reduce((acc, key) => acc?.[key], obj);

export const setNestedValue = (obj: Record<string, any>, path: string, value: any): void => {
    const keys = path.split('.');
    let current = obj;
    for (let i = 0; i < keys.length - 1; i++) {
        if (!current[keys[i]] || typeof current[keys[i]] !== 'object') {
            current[keys[i]] = {};
        }
        current = current[keys[i]];
    }
    current[keys[keys.length - 1]] = value;
};
