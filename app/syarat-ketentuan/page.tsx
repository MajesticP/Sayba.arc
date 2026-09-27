import type { Metadata } from "next"
import { syaratKetentuan } from "@/lib/legal-data"
import LegalPage, { legalMetadata } from "@/components/legal-page"

// Halaman statis: isinya dari lib/legal-data.ts, tidak menyentuh database.
export const metadata: Metadata = legalMetadata(syaratKetentuan)

export default function SyaratKetentuanPage() {
  return <LegalPage dok={syaratKetentuan} />
}
