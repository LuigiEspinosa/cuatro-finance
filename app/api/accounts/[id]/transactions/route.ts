import { type NextRequest } from "next/server";
import { refusal } from "@/app/api/accounts/refusal";
import { guardRoute } from "@/lib/access/guard";
import { jsonResponse } from "@/lib/api-auth";
import { findAccount } from "@/lib/db/accounts";
import { findTransaction, listTransactions } from "@/lib/db/ledger";
import { createTransaction } from "@/lib/ledger/commands";

export const runtime = "nodejs";

type Params = { params: Promise<{ id: string }> };

export async function GET(request: NextRequest, { params }: Params) {
  try {
    const actor = await guardRoute(request);
    const { id } = await params;
    await findAccount(id, actor.ownerId);
    const { searchParams } = new URL(request.url);
    const limit = Number(searchParams.get("limit") ?? "50");
    const cursor = searchParams.get("cursor") ?? undefined;
    const transactions = await listTransactions(id, { limit, cursor });
    const nextCursor =
      transactions.length === limit
        ? transactions[transactions.length - 1]?.transaction_date
        : null;
    return jsonResponse({ transactions, nextCursor });
  } catch (err) {
    if (err instanceof Response) return err;
    if (err instanceof Error && err.message === "NOT_FOUND")
      return jsonResponse({ error: "Not found" }, { status: 404 });
    throw err;
  }
}

export async function POST(request: NextRequest, { params }: Params) {
  try {
    const actor = await guardRoute(request);
    const { id } = await params;
    const result = await createTransaction(actor, { ...(await request.json()), account_id: id });
    if (!result.ok) return refusal(result);
    const transaction = await findTransaction(result.id, actor.ownerId);
    return jsonResponse({ transaction }, { status: 201 });
  } catch (err) {
    if (err instanceof Response) return err;
    throw err;
  }
}
