import { useState } from 'react'
import '../../styles/messages.css'
import type { MessageAttachment } from '../../types/messaging'
import { isImageType } from '../../utils/attachments'
import { AttachmentList } from '../messages/Attachments'
import { ImageViewer } from '../messages/ImageViewer'
import { EvidenceLinks } from './EvidenceLinks'

/** Displays submission evidence: project/simulator links, documents, and zoomable screenshots. */
export function EvidenceView({ links, files }: { links: string[]; files: MessageAttachment[] }) {
  const [viewing, setViewing] = useState<number>()
  const images = files.filter((item) => isImageType(item.mime))
  if (!links.length && !files.length) return null
  return (
    <div className="p-evidence-view">
      <EvidenceLinks links={links} />
      {files.length > 0 && (
        <AttachmentList
          attachments={files}
          onOpenImage={(item) => setViewing(images.findIndex((image) => image.id === item.id))}
        />
      )}
      {viewing !== undefined && viewing >= 0 && (
        <ImageViewer
          images={images.map((image) => ({ id: image.id, src: image.dataUrl, name: image.name }))}
          index={viewing}
          onIndex={setViewing}
          onClose={() => setViewing(undefined)}
        />
      )}
    </div>
  )
}
