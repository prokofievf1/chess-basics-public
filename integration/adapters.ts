export const prop = <T>(initial: T) => {
  let value = initial;
  return (...args: [T?]) => {
    if (args.length) value = args[0]!;
    return value;
  };
};
export const propWithEffect = <T>(initial: T, effect: (value: T) => void) => {
  const value = prop(initial);
  return (...args: [T?]) => {
    if (args.length) {
      value(args[0]);
      effect(value());
    }
    return value();
  };
};
export const Coords = { None: 0, Inside: 1, All: 2 };
export const isSafari = () => false;
export const fenColor = (fen: string) => fen.split(' ')[1] === 'b' ? 'black' : 'white';

export const storage = {
  get: (name: string) => localStorage.getItem(name),
  set: (name: string,value: string) => localStorage.setItem(name,value),
  remove: (name: string) => localStorage.removeItem(name),
};

export const form = (data: Record<string,string>) => new URLSearchParams(data);
export const jsonAnyResponse = () => Promise.reject(new Error('Online Learn storage is unavailable offline'));
export const profileUrl = () => '/index.html';
