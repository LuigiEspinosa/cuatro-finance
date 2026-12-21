import { type NextRequest } from "next/server";
import { answer, jsonBody, refusal } from "@/app/api/accounts/refusal";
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
    const { searchParams } = request.nextUrl;
    const { items: transactions, ...page } = await listTransactions(actor.ownerId, id, { limit: searchParams.get("limit"), cursor: searchParams.get("cursor") });
    return jsonResponse({ transactions, ...page });
  } catch (err) {
    if (err instanceof Response) return err;
    return answer(err);
  }
}

export async function POST(request: NextRequest, { params }: Params) {
  try {
    const actor = await guardRoute(request);
    const { id } = await params;
    const result = await createTransaction(actor, { ...((await jsonBody(request)) as object), account_id: id });
    if (!result.ok) return refusal(result);
    const transaction = await findTransaction(result.id, actor.ownerId);
    return jsonResponse({ transaction }, { status: 201 });
  } catch (err) {
    if (err instanceof Response) return err;
    return answer(err);
  }
}
