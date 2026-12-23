import { usePhotoUrl } from '../hooks/usePhoto'

/** Small square preview of a workout photo (History list). */
export default function PhotoThumb({ workoutId, slot }: { workoutId: string; slot?: string }) {
  const url = usePhotoUrl(workoutId)
  return (
    <div className="photo-thumb" slot={slot}>
      {url && <img src={url} alt="" />}
    </div>
  )
}
