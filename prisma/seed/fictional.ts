// Seeds convention: the fictional seed, which prisma db seed runs in development and CI only. Valeria
// Prueba, a made-up owner, is made by the provisioning command with a password made at run time, and
// her ledger through the commands, under a session actor as the int fixtures write. Every name and
// amount is fictional.
import "@/lib/config/load-env";
import { randomBytes } from "node:crypto";
import { provisionOwner } from "@/lib/access/provision";
import { createAccount } from "@/lib/accounts/commands";
import { ConfigError, provisioningConfig } from "@/lib/config";
import { createTransaction } from "@/lib/ledger/commands";
import { errorCode } from "@/lib/log";
import { installEffects } from "@/lib/ops/effects";

const email = "valeria.prueba@example.test";

const stopped = (code: string): number => {
  console.log(`La semilla no se completó (${code}).`);
  return 1;
};

async function seed(): Promise<number> {
  if (process.env.APP_ENV !== "development" && process.env.APP_ENV !== "ci") {
    console.log("La semilla ficticia corre solo con APP_ENV development o ci; no se escribió nada.");
    return 1;
  }
  // AD-30: the provisioning command's variables, checked before any database work.
  try {
    provisioningConfig();
  } catch (error) {
    if (!(error instanceof ConfigError)) throw error;
    console.log(`La configuración no es válida: ${error.variables.join(", ")}.`);
    return 1;
  }
  installEffects();
  // 18 random bytes, 24 base64url characters.
  const password = randomBytes(18).toString("base64url");
  const owner = await provisionOwner(email, password);
  if (!owner.ok) return stopped(owner.code);
  // Printed once the owner exists, so a developer can sign in even if the ledger stops partway.
  console.log(`Titular ficticia: ${email}`);
  console.log(`Contraseña: ${password}`);
  const actor = { kind: "session", ownerId: owner.ownerId } as const;
  const opened = { institution: "Entidad de prueba", currency: "COP" };
  const savings = await createAccount(actor, { ...opened, name: "Ahorros de Valeria", type: "SAVINGS", balance_centavos: "325000000" });
  if (!savings.ok) return stopped(savings.code);
  const card = await createAccount(actor, { ...opened, name: "Tarjeta de Valeria", type: "CREDIT_CARD", balance_centavos: "-84750000" });
  if (!card.ok) return stopped(card.code);
  for (const entry of [
    { account_id: savings.id, type: "CREDIT", description: "Ingreso de prueba", amount_centavos: "280000000", transaction_date: "2026-12-01" },
    { account_id: savings.id, type: "DEBIT", description: "Mercado de prueba", amount_centavos: "18650000", transaction_date: "2026-12-03" },
    { account_id: card.id, type: "DEBIT", description: "Restaurante de prueba", amount_centavos: "9800000", transaction_date: "2026-12-05" },
    { account_id: savings.id, type: "DEBIT", description: "Servicios de prueba", amount_centavos: "21430000", transaction_date: "2026-12-10" },
  ]) {
    const posted = await createTransaction(actor, entry);
    if (!posted.ok) return stopped(posted.code);
  }
  return 0;
}

// Any other failure, an unreachable database included, ends with its code alone.
seed().then(
  (code) => process.exit(code),
  (error: unknown) => process.exit(stopped(errorCode(error) ?? "unknown")),
);
