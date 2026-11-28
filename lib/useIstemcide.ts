// Sahibi: Mert Can (B: Ekranlar)
// Sunucuda false, tarayıcıda (hidrasyondan sonra) true döner.
// localStorage, URL ve "bugün" gibi tarayıcıya özel değerleri okumadan önce bunu kontrol edin.
import { useSyncExternalStore } from "react";

const abonelikYok = () => () => {};

export function useIstemcide(): boolean {
  return useSyncExternalStore(abonelikYok, () => true, () => false);
}
