import { brand } from '../config/brand'

export function BrandMark({ className }: { className?: string }) {
  return <img className={className} src={brand.svg} alt="" />
}
