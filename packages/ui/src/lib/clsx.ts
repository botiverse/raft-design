// Joins class values the way clsx does: strings and numbers as they are (a bigint or true is dropped),
// arrays flattened, object keys whose value is truthy; falsy values dropped.
// Kept here instead of a package: cnfast (where it came from) ships its whole
// tailwind-merge engine in one module that bundlers can't tree-shake, so
// importing only its clsx put a second copy of that engine in every app's
// first-load chunk.
export interface ClassDictionary {
  [key: string]: unknown;
}
export interface ClassArray extends Array<ClassValue> {}
export type ClassValue =
  | string
  | number
  | bigint
  | boolean
  | null
  | undefined
  | ClassArray
  | ClassDictionary;

function toClassName(value: ClassValue): string {
  if (!value) return "";
  if (typeof value === "string") return value;
  if (typeof value === "number") return `${value}`;
  let out = "";
  if (Array.isArray(value)) {
    for (const item of value) {
      const part = toClassName(item);
      if (part) out = out ? `${out} ${part}` : part;
    }
    return out;
  }
  if (typeof value === "object") {
    for (const key in value) {
      if (value[key]) out = out ? `${out} ${key}` : key;
    }
  }
  return out;
}

export function clsx(...inputs: ClassValue[]): string {
  return toClassName(inputs);
}
