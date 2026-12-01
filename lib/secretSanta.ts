import { Participant } from './types';

/**
 * Generates a random 4-digit PIN between 1000 and 9999.
 * Ensures all PINs in a batch are distinct.
 */
export function generateRandomPin(existingPins: Set<string> = new Set()): string {
  let pin = '';
  do {
    pin = Math.floor(1000 + Math.random() * 9000).toString();
  } while (existingPins.has(pin));
  return pin;
}

/**
 * Creates a single Hamiltonian cycle for N participants.
 * For N=5:
 * 1. Shuffles the list into a random order [P0, P1, P2, P3, P4].
 * 2. Assigns:
 *    P0 -> P1
 *    P1 -> P2
 *    P2 -> P3
 *    P3 -> P4
 *    P4 -> P0
 *
 * Mathematical guarantee:
 * - Cycle length is exactly 5.
 * - No fixed points (P(x) != x) -> Nobody gifts themselves.
 * - No 2-cycles (P(P(x)) != x) -> No mutual pairs A <-> B (since 2 != 5 and 5 is prime).
 */
export function generateSingleCycleDraw(participants: Participant[]): Participant[] {
  if (participants.length < 3) {
    throw new Error('Se requieren al menos 3 participantes para el sorteo.');
  }

  // Clone participants
  const list = [...participants];

  // Fisher-Yates shuffle
  for (let i = list.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [list[i], list[j]] = [list[j], list[i]];
  }

  const existingPins = new Set<string>();
  const updatedMap = new Map<string, Participant>();

  // Assign in single cycle
  for (let i = 0; i < list.length; i++) {
    const current = list[i];
    const next = list[(i + 1) % list.length];
    const pin = generateRandomPin(existingPins);
    existingPins.add(pin);

    updatedMap.set(current.id, {
      ...current,
      pin,
      targetId: next.id,
      hasEntered: false,
      discovered: false,
    });
  }

  // Preserve original ordering of participant list for display
  return participants.map((p) => updatedMap.get(p.id)!);
}

export function formatPhoneForWhatsApp(phone: string): string {
  let clean = (phone || '').replace(/\D/g, '');
  if (!clean) return '';
  // Convert Venezuelan numbers starting with 0 (e.g. 0424, 0412, 0414, 0416, 0426) to 58...
  if (clean.startsWith('0')) {
    clean = '58' + clean.slice(1);
  } else if (clean.length === 10 && clean.startsWith('4')) {
    clean = '58' + clean;
  }
  return clean;
}

/**
 * Builds WhatsApp share link with warm holiday message and user's private PIN
 */
export function buildWhatsAppLink(
  participant: Participant,
  appUrl: string = 'http://localhost:3000'
): string {
  const cleanPhone = formatPhoneForWhatsApp(participant.phone);

  const message = `🎄 *¡Hola ${participant.name}!* ✨\n\n` +
    `Ya se realizó el sorteo de nuestro *Intercambio Navideño Familiar* 🎁.\n\n` +
    `Entra en este enlace para descubrir a quién te tocó regalarle mediante la sopa de letras y ver el muro de pistas:\n` +
    `🔗 ${appUrl}\n\n` +
    `🔑 Tu PIN secreto de 4 dígitos es: *${participant.pin}*\n\n` +
    `*(Guarda este PIN y no se lo muestres a nadie)* 🤫❤️`;

  const encoded = encodeURIComponent(message);
  return cleanPhone ? `https://wa.me/${cleanPhone}?text=${encoded}` : `https://wa.me/?text=${encoded}`;
}
