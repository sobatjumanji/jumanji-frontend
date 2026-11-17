import { SectionHeading } from '@/components/ui/section-heading'
import { CampusGrid } from '@/features/campuses/components/campus-grid'

export function CampusSection() {
  return (
    <section id="kampus" className="section-pad">
      <div className="container-page">
        <SectionHeading
          index="01"
          eyebrow="Kampus"
          title={
            <>
              Pilih
              <br />
              kampusmu.
            </>
          }
          note="24 delegasi. Satu lapangan. Klik kartu untuk buka dossier delegasinya."
        />
        <CampusGrid />
      </div>
    </section>
  )
}
