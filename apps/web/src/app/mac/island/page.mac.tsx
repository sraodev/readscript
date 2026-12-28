import { ClientOnly } from "@/components/mac/ClientOnly";
import { IslandView } from "@/components/mac/IslandView";

export default function IslandPage() {
  return (
    <ClientOnly>
      <IslandView />
    </ClientOnly>
  );
}
