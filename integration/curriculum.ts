export const firstLesson = ['setup','rook','bishop','queen','king','knight','pawn','castling','enpassant','stalemate','checkmate1'];
export const secondLesson = ['capture','protection','combat','check1','outOfCheck','value','check2'];
export const lessonKeys = (second: boolean) => second ? secondLesson : firstLesson;
export const mapHash = (second: boolean) => second ? '#lesson2' : '#lesson1';
export const isSecondMap = () => location.hash === '#lesson2';
export const belongsToSecond = (key: string) => secondLesson.includes(key);
