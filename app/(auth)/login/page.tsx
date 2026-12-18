import { acceptReturnAddress } from "@/lib/access/session";
import { LoginForm } from "./LoginForm";

type Props = { searchParams: Promise<{ [key: string]: string | string[] | undefined }> };

export default async function LoginPage({ searchParams }: Props) {
  const returnTo = acceptReturnAddress((await searchParams).returnTo);
  // AD-4: the TOTP step carries the return address.
  const verifyAddress = returnTo ? `/verify-mfa?${new URLSearchParams({ returnTo })}` : "/verify-mfa";
  return (
    <div className="w-full max-w-md mx-auto">
      <LoginForm verifyAddress={verifyAddress} />
    </div>
  );
}
