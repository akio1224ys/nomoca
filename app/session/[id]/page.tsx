import { SessionView } from "@/components/SessionView";

export default async function SessionPage({ params }: PageProps<"/session/[id]">) {
  const { id } = await params;
  return <SessionView sessionId={id} />;
}
