import { ClientOnly } from "@/components/mac/ClientOnly";
import { ScriptWindow } from "@/components/mac/ScriptWindow";

export default function ScriptWindowPage() {
  return (
    <ClientOnly>
      <ScriptWindow />
    </ClientOnly>
  );
}
