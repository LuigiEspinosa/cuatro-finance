function bigIntReplacer(_key: string, value: unknown): unknown {
  return typeof value === "bigint" ? value.toString() : value;
}

export function jsonResponse(data: unknown, init?: ResponseInit): Response {
  return new Response(JSON.stringify(data, bigIntReplacer), {
    ...init,
    headers: { "Content-Type": "application/json", ...init?.headers },
  });
}
