// FR-2, AD-16: the host command that creates the one owner account, run in a terminal as
// pnpm provision-owner. It asks for the email and the password twice, reads neither from its arguments
// or the environment, and logs nothing. It connects with the app's database login in DATABASE_URL,
// never the migration role's (AD-30).
import "@/lib/config/load-env";
import { provisionFromTerminal } from "@/lib/access/provision";
import { installEffects } from "@/lib/ops/effects";

installEffects();
provisionFromTerminal(process.stdin, process.stdout).then((code) => process.exit(code));
