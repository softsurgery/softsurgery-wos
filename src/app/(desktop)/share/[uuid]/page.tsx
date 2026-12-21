import { DesktopShell } from "@/desktop/DesktopShell";
import { getPayloadUser } from "@/lib/payload-auth";

export const dynamic = "force-dynamic";

export default async function SharePage({
  params,
}: {
  params: Promise<{ uuid: string }>;
}) {
  const { uuid } = await params;
  const user = await getPayloadUser();

  return (
    <DesktopShell
      userEmail={user?.email ?? null}
      initialAppId="web-visualizer"
      initialAppMaximize={true}
      launchParams={{ isSharedMode: true, shareUuid: uuid }}
    />
  );
}
