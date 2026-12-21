import type { ErrorCode } from "@/lib/core/errors";

// AD-6, AD-24: each error code's one fixed es-CO string, keyed by code.
export const errorStrings: Record<ErrorCode, string> = {
  invalid_input: "Revisa los datos: alguno no es válido.",
  not_found: "No encontramos ese registro.",
  conflict: "Este registro cambió desde que abriste la página. Recárgala e inténtalo de nuevo.",
  refused: "No se puede hacer ese cambio; nada cambió.",
  ambiguous: "Hay más de un registro que coincide; elige uno.",
  needs_acknowledgement: "Esta acción necesita tu confirmación.",
  scope_missing: "Este acceso no tiene permiso para esa acción.",
  limit_reached: "Llegaste a un límite; intenta de nuevo más tarde.",
};

// FR-10: the reason a request body that is not JSON gets beside invalid_input.
export const notJsonReason = "La solicitud no trae un JSON válido.";

// FR-64: the sign-in screens' answer to an attempt refused past a limit (EXPERIENCE.md, Iniciar sesión).
export const attemptsRefused = "Demasiados intentos. Intenta de nuevo en 15 minutos.";
