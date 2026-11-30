/**
 * Limite de tentativas de login em memória (protecção contra força bruta).
 *
 * Nota: num único processo Node. Se a aplicação escalar para várias
 * instâncias, substituir por Redis ou similar.
 */

type Bucket = {
  count: number;
  resetAt: number;
};

const buckets = new Map<string, Bucket>();
const MAX_BUCKETS = 500;

function purgeExpired(now: number) {
  if (buckets.size < MAX_BUCKETS) return;
  for (const [key, bucket] of buckets) {
    if (bucket.resetAt <= now) buckets.delete(key);
  }
}

/**
 * Regista uma tentativa. Devolve `false` quando o limite foi excedido.
 * @param limit máximo de tentativas por janela
 * @param windowMs duração da janela em milissegundos
 */
export function attempt(
  key: string,
  limit = 5,
  windowMs = 15 * 60 * 1000
): boolean {
  const now = Date.now();
  purgeExpired(now);

  const bucket = buckets.get(key);

  if (!bucket || bucket.resetAt <= now) {
    buckets.set(key, { count: 1, resetAt: now + windowMs });
    return true;
  }

  if (bucket.count >= limit) return false;

  bucket.count += 1;
  return true;
}

/** Limpa o contador (chamar após um login bem-sucedido). */
export function reset(key: string) {
  buckets.delete(key);
}
