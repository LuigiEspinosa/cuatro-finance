// FR-10: text PostgreSQL can store, so with no NUL character and no unpaired surrogate.
export const storable = (text: string): boolean => !/[\0\p{Cs}]/u.test(text);
