import type { Metadata } from "next"
import { kebijakanPrivasi } from "@/lib/legal-data"
import LegalPage, { legalMetadata } from "@/components/legal-page"

// Halaman statis: isinya dari lib/legal-data.ts, tidak menyentuh database.
export const metadata: Metadata = legalMetadata(kebijakanPrivasi)

export default function KebijakanPrivasiPage() {
  return <LegalPage dok={kebijakanPrivasi} />
}
