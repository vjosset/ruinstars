export const GAME = {
  NAME: 'Ruinstars',
  DICE_BASIS: 6,
  ROOT_URL: 'https://ruinstars.com'
} as const

// Account rules, shared by the API routes and the forms that check them first
export const MIN_PASSWORD_LENGTH = 8
export const MIN_USERNAME_LENGTH = 4
export const MAX_USERNAME_LENGTH = 50
// Usernames appear in URLs (/users/<name>), so keep them to URL-safe characters
export const USERNAME_PATTERN = /^[a-zA-Z0-9_-]+$/
export const USERNAME_RULES = `${MIN_USERNAME_LENGTH}-${MAX_USERNAME_LENGTH} characters: letters, numbers, dashes and underscores`

/** Returns why a new username is not allowed, or null if it is fine. */
export function getUserNameError(userName: string): string | null {
  if (userName.length < MIN_USERNAME_LENGTH || userName.length > MAX_USERNAME_LENGTH || !USERNAME_PATTERN.test(userName)) {
    return `User name must be ${USERNAME_RULES}.`
  }
  return null
}
