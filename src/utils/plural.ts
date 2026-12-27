/** The word that goes with a count, which may be text such as "5+". */
export const plural = (count: string | number, one: string, many = one + 's') =>
  String(count) === '1' ? one : many
