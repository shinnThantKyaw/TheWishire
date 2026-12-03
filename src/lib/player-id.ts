/**
 * Lazily returns a stable ephemeral viewer ID per browser session for
 * capping spin-wheel and gift-box attempts server-side without requiring login.
 */
export const getOrCreateWishPlayerId = (): string => {
  if (typeof window === "undefined") return "ssr";
  const key = "wish_player_id";
  let id = sessionStorage.getItem(key);
  if (!id) {
    id = crypto.randomUUID();
    sessionStorage.setItem(key, id);
  }
  return id;
};
