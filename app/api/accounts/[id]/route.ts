import { type NextRequest } from "next/server";
import { refusal } from "@/app/api/accounts/refusal";
import { guardRoute } from "@/lib/access/guard";
import { deleteAccount, updateAccount } from "@/lib/accounts/commands";
import { jsonResponse } from "@/lib/api-auth";
import { findAccount } from "@/lib/db/accounts";
import { listTransactions } from "@/lib/db/ledger";

export const runtime = "nodejs";

type Params = { params: Promise<{ id: string }> };

export async function GET(request: NextRequest, { params }: Params) {
  try {
    const actor = await guardRoute(request);
    const { id } = await params;
    const account = await findAccount(id, actor.ownerId);
    const transactions = await listTransactions(id, { limit: 20 });
    return jsonResponse({ account, transactions });
  } catch (err) {
    if (err instanceof Response) return err;
    if (err instanceof Error && err.message === "NOT_FOUND")
      return jsonResponse({ error: "Not found" }, { status: 404 });
    throw err;
  }
}

export async function PATCH(request: NextRequest, { params }: Params) {
  try {
    const actor = await guardRoute(request);
    const { id } = await params;
    const result = await updateAccount(actor, { ...(await request.json()), id });
    if (!result.ok) return refusal(result);
    const account = await findAccount(id, actor.ownerId);
    return jsonResponse({ account });
  } catch (err) {
    if (err instanceof Response) return err;
    if (err instanceof Error && err.message === "NOT_FOUND")
      return jsonResponse({ error: "Not found" }, { status: 404 });
    throw err;
  }
}

export async function DELETE(request: NextRequest, { params }: Params) {
  try {
    const actor = await guardRoute(request);
    const { id } = await params;
    // The version the screen read travels in the address, since a DELETE carries no body.
    const version = Number(request.nextUrl.searchParams.get("version"));
    const result = await deleteAccount(actor, { id, version });
    return result.ok ? new Response(null, { status: 204 }) : refusal(result);
  } catch (err) {
    if (err instanceof Response) return err;
    throw err;
  }
}
