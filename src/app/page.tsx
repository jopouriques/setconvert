import { AppShell } from "@/components/AppShell";
import { ConverterApp } from "@/features/converter/ConverterApp";

export default function Home() {
  return (
    <AppShell>
      <ConverterApp />
    </AppShell>
  );
}
