// ============================================
// BARBERKING - Gerador de PIX (EMV BR Code)
// Gera o payload "copia e cola" do PIX sem
// precisar de gateway — 100% gratuito.
// ============================================

export interface PixSettings {
  key: string; // chave PIX: CPF, CNPJ, email, celular ou UUID
  name: string; // nome do recebedor (máx 25 chars)
  city: string; // cidade do recebedor (máx 15 chars)
}

export const PIX_SETTINGS_STORAGE_KEY = "barberking_pix_settings";

// ==================== CRC16-CCITT ====================

function crc16(payload: string): string {
  let crc = 0xffff;
  for (let i = 0; i < payload.length; i++) {
    crc ^= payload.charCodeAt(i) << 8;
    for (let j = 0; j < 8; j++) {
      crc = crc & 0x8000 ? ((crc << 1) ^ 0x1021) & 0xffff : (crc << 1) & 0xffff;
    }
  }
  return crc.toString(16).toUpperCase().padStart(4, "0");
}

// ==================== Campos EMV ====================

function emv(id: string, value: string): string {
  const len = value.length.toString().padStart(2, "0");
  return `${id}${len}${value}`;
}

function sanitize(text: string, maxLen: number, allowPlus = false): string {
  // Remove acentos e caracteres especiais; EMV aceita apenas ASCII imprimível.
  // allowPlus: chaves PIX de telefone incluem o "+" (ex: +5511988887777)
  const allowed = allowPlus ? "[^A-Za-z0-9 +.\-@_]" : "[^A-Za-z0-9 .\-@_]";
  const cleaned = text
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(new RegExp(allowed, "g"), " ")
    .replace(/\s+/g, " ")
    .trim();
  return cleaned.slice(0, maxLen);
}

// ==================== GERAÇÃO DO PIX ====================

export interface PixPaymentParams {
  settings: PixSettings;
  amount: number; // em reais (ex: 55)
  txid?: string; // identificador do agendamento (máx 25 chars)
}

/**
 * Gera o payload PIX "copia e cola" (EMV BR Code).
 * Ex: 00020126580014br.gov.bcb.pix0136...6304XXXX
 */
export function generatePixPayload({
  settings,
  amount,
  txid = "***",
}: PixPaymentParams): string {
  // Chave: remove TODOS os espaços (telefones formatados como "+55 (11) 98888-7777"
  // viram "+551198888-7777" — banco rejeita chave com espaços)
  const key = sanitize(settings.key.trim(), 77, true).replace(/\s+/g, "");
  const name = sanitize(settings.name, 25).toUpperCase();
  const city = sanitize(settings.city, 15).toUpperCase();

  if (!key || !name || !city) {
    throw new Error("Chave PIX, nome e cidade são obrigatórios");
  }

  const amountStr = amount.toFixed(2);

  // Merchant Account Information (campo 26) com GUI do BCB.
  // Conforme o padrão PIX BR Code, o campo 26 contém apenas:
  // 00 = GUI "br.gov.bcb.pix" e 01 = chave PIX.
  const merchantAccount = emv("00", "br.gov.bcb.pix") + emv("01", key);

  // Additional Data (campo 62): TXID
  const txidClean = sanitize(txid, 25) || "***";
  const additionalData = emv("05", txidClean);

  const payload =
    emv("00", "01") + // Payload Format Indicator
    emv("26", merchantAccount) + // Merchant Account Info
    emv("52", "0000") + // Merchant Category Code
    emv("53", "986") + // BRL
    emv("54", amountStr) + // Amount
    emv("58", "BR") + // Country
    emv("59", name) + // Merchant Name
    emv("60", city) + // Merchant City
    emv("62", additionalData); // TXID

  const crc = crc16(payload + "6304");
  return payload + emv("63", crc);
}

// ==================== PERSISTÊNCIA (localStorage) ====================

export function getPixSettings(): PixSettings | null {
  if (typeof window === "undefined") return null;
  try {
    const raw = localStorage.getItem(PIX_SETTINGS_STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    if (parsed && parsed.key && parsed.name && parsed.city) {
      return { key: parsed.key, name: parsed.name, city: parsed.city };
    }
    return null;
  } catch {
    return null;
  }
}

export function savePixSettings(settings: PixSettings): void {
  if (typeof window === "undefined") return;
  localStorage.setItem(PIX_SETTINGS_STORAGE_KEY, JSON.stringify(settings));
}

/**
 * Formata o PIX "copia e cola" em grupos de 4 caracteres para melhor legibilidade.
 */
export function formatPixCopyPaste(payload: string): string {
  return payload.replace(/(.{4})/g, "$1 ").trim();
}
