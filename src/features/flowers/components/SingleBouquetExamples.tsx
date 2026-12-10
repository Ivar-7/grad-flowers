import { BOUQUET_EXAMPLES } from '../api/bouquet-photos'
import { BouquetPhotoPreview } from './BouquetPhotoPreview'

const SINGLE_EXAMPLES = [
  {
    title: 'Single red rose',
    ...BOUQUET_EXAMPLES.singleRed,
  },
  {
    title: 'Single blush-pink rose',
    ...BOUQUET_EXAMPLES.singlePink,
  },
]

export function SingleBouquetExamples() {
  return (
    <ul className="grid max-w-xl grid-cols-2 gap-3 sm:gap-5">
      {SINGLE_EXAMPLES.map((example) => (
        <li key={example.imageUrl}>
          <BouquetPhotoPreview {...example} />
        </li>
      ))}
    </ul>
  )
}
