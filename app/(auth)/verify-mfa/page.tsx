import { acceptReturnAddress } from "@/lib/access/session";
import { VerifyMFAForm } from "./VerifyMFAForm";

type Props = { searchParams: Promise<{ [key: string]: string | string[] | undefined }> };

export default async function verifyMFAPage({ searchParams }: Props) {
  const { returnTo } = await searchParams;
  return <VerifyMFAForm target={acceptReturnAddress(returnTo) ?? "/dashboard"} />;
}
