import { ClientOnly } from "@/components/mac/ClientOnly";
import { SettingsView } from "@/components/mac/SettingsView";

export default function SettingsPage() {
  return (
    <ClientOnly>
      <SettingsView />
    </ClientOnly>
  );
}
