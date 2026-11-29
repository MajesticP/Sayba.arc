import type { Metadata } from "next"
import { sanggahan } from "@/lib/legal-data"
import LegalPage, { legalMetadata } from "@/components/legal-page"

// Halaman statis: isinya dari lib/legal-data.ts, tidak menyentuh database.
export const metadata: Metadata = legalMetadata(sanggahan)

export default function SanggahanPage() {
  return <LegalPage dok={sanggahan} />
}
