import Link from "next/link";
import { notFound } from "next/navigation";
import { guard } from "@/lib/access/guard";
import { findAccount } from "@/lib/db/accounts";
import { listTransactions } from "@/lib/db/ledger";
import { bogotaDate, groupByDate } from "@/lib/core/dates";
import { AccountBadge } from "@/components/atoms/AccountBadge/AccountBadge";
import { CurrencyDisplay } from "@/components/atoms/CurrencyDisplay/CurrencyDisplay";
import { AccountDetailClient } from "./AccountDetailClient";
import { formatUVR } from "@/lib/money";

type Params = { params: Promise<{ id: string }> };

export default async function AccountDetailPage({ params }: Params) {
  const actor = await guard();

  const { id } = await params;

  let account;
  try {
    account = await findAccount(id, actor.ownerId);
  } catch {
    notFound();
  }

  const transactions = (await listTransactions(actor.ownerId, id)).items;
  const groups = groupByDate(transactions, bogotaDate(new Date()));

  return (
    <div className="space-y-6">
      <Link
        href="/accounts"
        prefetch={false}
        className="text-sm text-muted-foreground hover:text-foreground"
      >
        ← Cuentas
      </Link>

      <div className="rounded-xl border border-border bg-card p-5">
        <div className="flex items-start justify-between">
          <div className="space-y-2">
            <div className="flex items-center gap-2">
              <AccountBadge type={account.type} />
              {account.is_afc && (
                <span className="rounded bg-emerald-950 px-1.5 py-0.5 text-[10px] font-semibold text-emerald-400">
                  AFC
                </span>
              )}
            </div>
            <h1 className="text-lg font-semibold">{account.institution}</h1>
            <p className="text-sm text-muted-foreground">{account.name}</p>
          </div>
          <div className="text-right">
            <CurrencyDisplay
              centavos={account.balance_centavos}
              currency={account.currency}
              colorCode={
                account.type === "CREDIT_CARD" ||
                account.type === "LOAN" ||
                account.type === "MORTGAGE"
              }
              className="text-xl font-bold"
            />
            {account.is_uvr_mortgage && account.uvr_balance && (
              <p className="text-sm text-violet-400 mt-1">
                {formatUVR(account.uvr_balance.toString())}
              </p>
            )}
          </div>
        </div>
      </div>

      <AccountDetailClient account={account} groups={groups} />
    </div>
  );
}
