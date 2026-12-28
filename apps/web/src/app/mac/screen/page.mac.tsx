import { ClientOnly } from "@/components/mac/ClientOnly";
import { ScreenView } from "@/components/mac/ScreenView";

/** Full screen, and the mirrored output for a glass teleprompter. */
export default function ScreenPage() {
  return (
    <ClientOnly>
      <ScreenView />
    </ClientOnly>
  );
}
