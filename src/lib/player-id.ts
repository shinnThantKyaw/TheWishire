/**
 * Lazily returns a persistent viewer ID for this browser (stored in
 * localStorage with sessionStorage fallback) for capping spin-wheel and
 * gift-box attempts without requiring login.
 */
export const getOrCreateWishPlayerId = (): string => {
  if (typeof window === "undefined") return "ssr";
  const key = "wish_player_id";
  try {
    let id = window.localStorage.getItem(key);
    if (!id) {
      id = window.sessionStorage.getItem(key) || crypto.randomUUID();
      window.localStorage.setItem(key, id);
    }
    return id;
  } catch {
    try {
      let id = window.sessionStorage.getItem(key);
      if (!id) {
        id = crypto.randomUUID();
        window.sessionStorage.setItem(key, id);
      }
      return id;
    } catch {
      return crypto.randomUUID();
    }
  }
};
