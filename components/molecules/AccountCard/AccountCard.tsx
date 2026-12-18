"use client";

import Link from "next/link";
import { AccountBadge } from "@/components/atoms/AccountBadge/AccountBadge";
import { CurrencyDisplay } from "@/components/atoms/CurrencyDisplay/CurrencyDisplay";
import { formatUVR } from "@/lib/money";
import type { FinancialAccount } from "@/lib/db/accounts";

interface AccountCardProps {
  account: FinancialAccount;
  onClick?: () => void;
  href?: string;
}

const CARD_CLASS =
  "flex flex-col gap-3 rounded-xl border border-border bg-card p-4 text-left transition-colors hover:bg-accent/50 w-full";

export function AccountCard({ account, onClick, href }: AccountCardProps) {
  const isDebt =
    account.type === "CREDIT_CARD" ||
    account.type === "LOAN" ||
    account.type === "MORTGAGE";

  const content = (
    <>
      {/* Header row */}
      <div className="flex items-center">
        <AccountBadge type={account.type} />
      </div>

      {/* Account identity */}
      <div>
        <p className="text-sm font-semibold text-foreground">
          {account.institution}
        </p>
        <p className="text-xs text-muted-foreground">{account.name}</p>
      </div>

      {/* Balance */}
      <div>
        <CurrencyDisplay
          centavos={account.balance_centavos}
          currency={account.currency}
          colorCode={isDebt}
          className="text-base font-bold"
        />
        {account.is_uvr_mortgage && account.uvr_balance && (
          <p className="text-xs text-violet-400 mt-0.5">
            {formatUVR(account.uvr_balance.toString())}
          </p>
        )}
      </div>

      {/* Footer */}
      {account.is_afc && (
        <div className="flex items-center">
          <span className="rounded bg-emerald-950 px-1.5 py-0.5 text-[10px] font-semibold text-emerald-400">
            AFC
          </span>
        </div>
      )}
    </>
  );

  if (href) {
    return (
      <Link href={href} prefetch={false} className={CARD_CLASS}>
        {content}
      </Link>
    );
  }

  return (
    <button onClick={onClick} className={CARD_CLASS}>
      {content}
    </button>
  );
}
