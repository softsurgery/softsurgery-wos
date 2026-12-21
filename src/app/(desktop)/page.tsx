import { redirect } from "next/navigation";
import { DesktopShell } from "@/desktop/DesktopShell";
import { getPayloadUser, loginRedirectPath } from "@/lib/payload-auth";

export const dynamic = "force-dynamic";

export default async function HomePage({
  searchParams,
}: {
  searchParams: Promise<{ group?: string }>;
}) {
  const params = await searchParams;
  const user = await getPayloadUser();

  if (!user && params?.group) {
    redirect(`/share/${encodeURIComponent(params.group)}`);
  }

  if (!user) {
    redirect(loginRedirectPath("/"));
  }

  return <DesktopShell userEmail={user.email} />;
}
