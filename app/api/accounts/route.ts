import { type NextRequest } from "next/server";
import { refusal } from "@/app/api/accounts/refusal";
import { guardRoute } from "@/lib/access/guard";
import { createAccount } from "@/lib/accounts/commands";
import { jsonResponse } from "@/lib/api-auth";
import { findAccount, listAccounts } from "@/lib/db/accounts";

export const runtime = "nodejs";

export async function GET(request: NextRequest) {
  try {
    const actor = await guardRoute(request);
    const accounts = await listAccounts(actor.ownerId);
    return jsonResponse({ accounts });
  } catch (err) {
    if (err instanceof Response) return err;
    throw err;
  }
}

export async function POST(request: NextRequest) {
  try {
    const actor = await guardRoute(request);
    const result = await createAccount(actor, await request.json());
    if (!result.ok) return refusal(result);
    const account = await findAccount(result.id, actor.ownerId);
    return jsonResponse({ account }, { status: 201 });
  } catch (err) {
    if (err instanceof Response) return err;
    throw err;
  }
}
