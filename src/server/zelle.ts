// Zelle has no API for websites: the client sends the transfer from their bank app and the
// shop checks it. The site only shows where to send the money and the memo to use.
//   ZELLE_RECIPIENT - phone number or e-mail registered with Zelle (shown to clients).
//   ZELLE_NAME      - recipient name the client will see in their bank (optional).

export interface ZelleInstructions {
  recipient: string;
  name: string | null;
  amount: number;
  memo: string;
}

export function getZelleRecipient(): string | null {
  const value = process.env.ZELLE_RECIPIENT?.trim();
  return value ? value : null;
}

export function isZelleEnabled(): boolean {
  return getZelleRecipient() !== null;
}

export function zelleInstructions(amount: number, referenceCode: string): ZelleInstructions | null {
  const recipient = getZelleRecipient();
  if (!recipient) return null;
  return {
    recipient,
    name: process.env.ZELLE_NAME?.trim() || null,
    amount,
    memo: referenceCode,
  };
}
