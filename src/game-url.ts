/**
 * Build the game client address that hands the game login token to the game.
 *
 * The token goes after "#". Browsers never send that part of an address to a
 * server, so the token stays out of web server access logs and out of Referer
 * headers. The game client moves it into its own storage and removes it from
 * the address before anything else on the page runs (the game's index.html).
 *
 * Never put the token in the query string ("?"): the server's web log records
 * the whole request line, and the game client refuses such links.
 */
export const TOKEN_PARAM = "matrixToken";

export function buildGameUrl(base: string, token: string): string {
  const withoutHash = base.split("#")[0];
  return `${withoutHash}#${TOKEN_PARAM}=${encodeURIComponent(token)}`;
}
