/** Đọc các tệp dữ liệu nén gzip do scripts/export_static.py tạo ra. */

const DATA_BASE = `${import.meta.env.BASE_URL}data/`;
const MAX_CACHED = 400;
const cache = new Map<string, Promise<unknown>>();

async function download<T>(path: string): Promise<T> {
  const res = await fetch(`${DATA_BASE}${path}.json.gz`);
  if (!res.ok) throw new Error(`Không tải được dữ liệu ${path} (${res.status})`);
  const bytes = new Uint8Array(await res.arrayBuffer());
  // Có máy chủ tự giải nén .gz trước khi trả về, nên phải nhìn vào nội dung thật
  if (bytes[0] !== 0x1f || bytes[1] !== 0x8b) {
    return JSON.parse(new TextDecoder().decode(bytes)) as T;
  }
  const stream = new Blob([bytes]).stream().pipeThrough(new DecompressionStream('gzip'));
  return (await new Response(stream).json()) as T;
}

export function loadData<T>(path: string): Promise<T> {
  const hit = cache.get(path);
  if (hit) return hit as Promise<T>;
  const pending = download<T>(path);
  cache.set(path, pending);
  pending.catch(() => cache.delete(path)); // mất mạng một lần không được nhớ mãi
  if (cache.size > MAX_CACHED) {
    const oldest = [...cache.keys()].find((k) => /^(en|vi)(-preview)?\/\d+$/.test(k));
    if (oldest) cache.delete(oldest);
  }
  return pending;
}
