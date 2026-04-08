import type { SortOption } from '@/shared/types'
import { useTranslation } from '@/shared/i18n'
import { ArrowUpDown } from 'lucide-react'

interface SortDropdownProps {
  value: SortOption
  onChange: (sort: SortOption) => void
}

const sortOptions: SortOption[] = ['relevance', 'price-asc', 'price-desc', 'rating', 'name', 'release-date']

const sortKeys: Record<SortOption, string> = {
  'relevance': 'sort.relevance',
  'price-asc': 'sort.priceAsc',
  'price-desc': 'sort.priceDesc',
  'rating': 'sort.rating',
  'name': 'sort.name',
  'release-date': 'sort.releaseDate',
}

export function SortDropdown({ value, onChange }: SortDropdownProps) {
  const { t } = useTranslation()

  return (
    <div className="flex items-center gap-2">
      <ArrowUpDown className="w-4 h-4 text-surface-400 hidden sm:block" aria-hidden="true" />
      <label htmlFor="sort-select" className="text-sm text-surface-400 hidden sm:block whitespace-nowrap">
        {t('sort.label')}
      </label>
      <select
        id="sort-select"
        value={value}
        onChange={(e) => onChange(e.target.value as SortOption)}
        className="bg-surface-800 border border-surface-700 text-surface-200 text-sm rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-brand-500 cursor-pointer"
      >
        {sortOptions.map(option => (
          <option key={option} value={option}>
            {t(sortKeys[option])}
          </option>
        ))}
      </select>
    </div>
  )
}
