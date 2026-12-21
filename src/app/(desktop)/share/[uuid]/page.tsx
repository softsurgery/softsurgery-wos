import { Windows98Desktop } from "@/components/desktop/Windows98Desktop";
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
    <Windows98Desktop
      userEmail={user?.email ?? null}
      isSharedMode={true}
      shareUuid={uuid}
    />
  );
}
