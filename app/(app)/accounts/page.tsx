import { guard } from "@/lib/access/guard";
import { listAccounts } from "@/lib/db/accounts";
import { AccountsClient } from "./AccountsClient";

export default async function AccountsPage() {
  const actor = await guard();

  // ponytail: one page of 200 accounts is this old screen's ceiling; Epic 3's screen pages the list.
  const accounts = (await listAccounts(actor.ownerId, { limit: 200 })).items;

  return (
    <div className="space-y-6">
      <AccountsClient accounts={accounts} />
    </div>
  );
}
