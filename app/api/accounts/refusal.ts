import { jsonResponse } from "@/lib/api-auth";
import type { WriteResult } from "@/lib/db";

// A refused command as the old API's error body, whose text the old forms show.
export function refusal({ code, issues }: Extract<WriteResult, { ok: false }>): Response {
  if (code === "invalid_input") return jsonResponse({ error: issues?.[0]?.message ?? "Invalid Input" }, { status: 400 });
  if (code === "not_found") return jsonResponse({ error: "Not found" }, { status: 404 });
  const error =
    code === "conflict"
      ? "La cuenta cambió desde que abriste esta página. Recárgala e inténtalo de nuevo."
      : "La cuenta ya tiene transacciones, así que no se puede eliminar ni cambiar de tipo.";
  return jsonResponse({ error }, { status: 409 });
}
