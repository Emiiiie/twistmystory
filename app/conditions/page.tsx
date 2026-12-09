import { LegalPage, legalMetadata } from "@/components/legal/LegalPage";

type Props = { searchParams: Promise<{ lang?: string }> };

export const generateMetadata = (p: Props) => legalMetadata("conditions", p);

export default function Page(p: Props) {
  return <LegalPage k="conditions" p={p} />;
}
