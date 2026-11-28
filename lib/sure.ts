// Sahibi: Mert Can (B: Ekranlar)
// Kalan gün sayısını kullanıcıya gösterilecek metne çevirir. Eksi gün yazmaz.
export function kalanGunMetni(kalanGun: number): string {
  if (kalanGun < 0) return "Süre geçti, bir avukata danışın";
  if (kalanGun === 0) return "Son gün bugün";
  return `${kalanGun} gün kaldı`;
}
