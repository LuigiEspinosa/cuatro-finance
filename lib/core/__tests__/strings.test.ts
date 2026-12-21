import { expect, it } from "vitest";
import { attemptsRefused, errorStrings, notJsonReason } from "@/lib/core/strings";

// AD-6's table as reviewed, written out by hand.
it("gives each error code its one fixed es-CO string", () => {
  expect(errorStrings).toEqual({
    invalid_input: "Revisa los datos: alguno no es válido.",
    not_found: "No encontramos ese registro.",
    conflict: "Este registro cambió desde que abriste la página. Recárgala e inténtalo de nuevo.",
    refused: "No se puede hacer ese cambio; nada cambió.",
    ambiguous: "Hay más de un registro que coincide; elige uno.",
    needs_acknowledgement: "Esta acción necesita tu confirmación.",
    scope_missing: "Este acceso no tiene permiso para esa acción.",
    limit_reached: "Llegaste a un límite; intenta de nuevo más tarde.",
  });
});

it("gives a body that is not JSON its own reason (FR-10)", () => {
  expect(notJsonReason).toBe("La solicitud no trae un JSON válido.");
});

it("gives an attempt refused past a limit the sign-in screens' own answer (FR-64)", () => {
  expect(attemptsRefused).toBe("Demasiados intentos. Intenta de nuevo en 15 minutos.");
});
