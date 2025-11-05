export const flattenObject = (obj: any, prefix = '', separator = '.') => {
  const flattened: any = {};

  for (const key in obj) {
    if (obj.hasOwnProperty(key)) {
      const newKey = prefix ? `${prefix}${separator}${key}` : key;

      if (
        typeof obj[key] === 'object' &&
        obj[key] !== null &&
        !Array.isArray(obj[key])
      ) {
        // Si es un objeto, llamada recursiva
        Object.assign(flattened, flattenObject(obj[key], newKey, separator));
      } else {
        // Si no es un objeto, asignar directamente
        flattened[newKey] = obj[key];
      }
    }
  }

  return flattened;
};

export const flattenArray = (arr: any[]) => arr.flat(Infinity);
