import { type NextRequest, NextResponse } from "next/server";
import { guardRoute } from "@/lib/access/guard";
import { findAccount } from "@/lib/db/accounts";
import { listTransactions, createTransaction } from "@/lib/db/ledger";
import { CreateTransactionSchema } from "@/lib/validators/transactions";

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
    return NextResponse.json({ transactions, nextCursor });
  } catch (err) {
    if (err instanceof Response) return err;
    if (err instanceof Error && err.message === "NOT_FOUND")
      return NextResponse.json({ error: "Not found" }, { status: 404 });
    throw err;
  }
}

export async function POST(request: NextRequest, { params }: Params) {
  try {
    const actor = await guardRoute(request);
    const { id } = await params;
    const account = await findAccount(id, actor.ownerId);

    const body = await request.json();
    const parsed = CreateTransactionSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message ?? "Invalid Input" },
        { status: 400 },
      );
    }

    const transaction = await createTransaction(account, { ...parsed.data, direction: parsed.data.type });

    return NextResponse.json({ transaction }, { status: 201 });
  } catch (err) {
    if (err instanceof Response) return err;
    if (err instanceof Error && err.message === "NOT_FOUND")
      return NextResponse.json({ error: "Not found" }, { status: 404 });
    throw err;
  }
}
