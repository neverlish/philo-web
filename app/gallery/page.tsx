import { redirect } from 'next/navigation'
import { gallery, galleryPath } from '@/lib/gallery'

export default function GalleryPage() {
  redirect(galleryPath(gallery[0]))
}
