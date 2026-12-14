import { PageHead, NextLink } from '../components/ui/bits'
import { FolderStage } from '../components/folder/FolderStage'

export default function Folders() {
  return (
    <div className="page">
      <PageHead pageKey="folders" />
      <section className="section">
        {/* pinned: scroll fills the folders */}
        <FolderStage />
      </section>
      <NextLink to="/work" eyebrow="Prefer a list? ◖" title="All work" />
    </div>
  )
}
