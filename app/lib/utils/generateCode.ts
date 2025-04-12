type CodeType = 'alphanumeric' | 'alpha' | 'digit';

const charSets = {
  alphanumeric: '123456789ABCDEFGHJKLMNPRSTUVWXYZ',
  alpha: 'ABCDEFGHJKLMNPRSTUVWXYZ',
  digit: '1234567890',
};

/**
 * generateCode
 * Creates a random string of alphanumerical characters
 * @param length The length of characters in the code
 * @param type The type of characters to be added in the code
 * @returns The generated code
 */
export const generateCode = (
  length: number,
  type: CodeType = 'alphanumeric'
) => {
  const chars = charSets[type];

  return Array.from(
    { length },
    () => chars[Math.floor(Math.random() * chars.length)]
  ).join('');
};
