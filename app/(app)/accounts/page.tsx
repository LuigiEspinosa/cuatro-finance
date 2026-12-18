import { guard } from "@/lib/access/guard";
import { listAccounts } from "@/lib/db/accounts";
import { AccountsClient } from "./AccountsClient";

export default async function AccountsPage() {
  const actor = await guard();

  const accounts = await listAccounts(actor.ownerId);

  return (
    <div className="space-y-6">
      <AccountsClient accounts={accounts} />
    </div>
  );
}
