import App from "@/components/app/App";
import { linkPreview } from "@/lib/preview";

export const generateMetadata = async ({ params }: { params: Promise<{ id: string }> }) => linkPreview("invite", (await params).id);

// The app reads the address itself (see boot() in components/app/logic.js).
export default function Page() {
  return <App />;
}
