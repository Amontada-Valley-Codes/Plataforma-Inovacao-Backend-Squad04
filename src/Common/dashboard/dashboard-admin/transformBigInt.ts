export function transformBigInt(obj: any): any {
  if (obj === null || obj === undefined) return obj;

  if (typeof obj === 'bigint') {
    return Number(obj); // converte BigInt em Number
  }

  if (Array.isArray(obj)) {
    return obj.map((item) => transformBigInt(item));
  }

  if (typeof obj === 'object') {
    const newObj: any = {};
    for (const key in obj) {
      if (Object.prototype.hasOwnProperty.call(obj, key)) {
        newObj[key] = transformBigInt(obj[key]);
      }
    }
    return newObj;
  }

  return obj;
}
