import { type NextRequest } from "next/server";
import { answer, jsonBody, refusal } from "@/app/api/accounts/refusal";
import { guardRoute } from "@/lib/access/guard";
import { createAccount } from "@/lib/accounts/commands";
import { jsonResponse } from "@/lib/api-auth";
import { findAccount, listAccounts } from "@/lib/db/accounts";

export const runtime = "nodejs";

export async function GET(request: NextRequest) {
  try {
    const actor = await guardRoute(request);
    const { searchParams } = request.nextUrl;
    const { items: accounts, ...page } = await listAccounts(actor.ownerId, { limit: searchParams.get("limit"), cursor: searchParams.get("cursor") });
    return jsonResponse({ accounts, ...page });
  } catch (err) {
    if (err instanceof Response) return err;
    return answer(err);
  }
}

export async function POST(request: NextRequest) {
  try {
    const actor = await guardRoute(request);
    const result = await createAccount(actor, await jsonBody(request));
    if (!result.ok) return refusal(result);
    const account = await findAccount(result.id, actor.ownerId);
    return jsonResponse({ account }, { status: 201 });
  } catch (err) {
    if (err instanceof Response) return err;
    return answer(err);
  }
}
