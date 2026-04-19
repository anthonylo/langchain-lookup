import { useState } from 'react'
import { useQuery } from '@tanstack/react-query'
import { Link } from 'react-router-dom'
import { Search, Plus, BookOpen, X } from 'lucide-react'
import { api } from '../api/client'
import { ArticleCard } from '../components/ArticleCard'
import { getCategoryColor } from '../utils/colors'

export function ArticlesPage() {
  const [selectedCategory, setSelectedCategory] = useState<string | null>(null)
  const [selectedTag, setSelectedTag] = useState<string | null>(null)
  const [search, setSearch] = useState('')

  const { data: articles, isLoading } = useQuery({
    queryKey: ['articles', selectedCategory, selectedTag],
    queryFn: () =>
      api.getArticles({
        category: selectedCategory ?? undefined,
        tag: selectedTag ?? undefined,
      }),
  })

  const { data: categories } = useQuery({
    queryKey: ['categories'],
    queryFn: api.getCategories,
  })

  const { data: tags } = useQuery({
    queryKey: ['tags'],
    queryFn: api.getTags,
  })

  const filtered =
    articles?.filter((a) =>
      search
        ? a.title.toLowerCase().includes(search.toLowerCase()) ||
          a.category.toLowerCase().includes(search.toLowerCase())
        : true,
    ) ?? []

  const hasFilters = selectedCategory || selectedTag

  return (
    <div className="p-8">
      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-3xl font-bold text-slate-100">Articles</h1>
          <p className="text-slate-400 text-sm mt-1">
            {isLoading ? 'Loading…' : `${filtered.length} article${filtered.length !== 1 ? 's' : ''}`}
          </p>
        </div>
        <Link
          to="/articles/new"
          className="flex items-center gap-2 px-4 py-2.5 bg-indigo-500 hover:bg-indigo-600 text-white rounded-lg text-sm font-medium transition-colors shadow-lg shadow-indigo-500/20"
        >
          <Plus className="w-4 h-4" />
          New Article
        </Link>
      </div>

      {/* Search */}
      <div className="relative mb-5">
        <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500" />
        <input
          type="text"
          placeholder="Filter by title or category…"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="w-full pl-10 pr-4 py-2.5 bg-slate-800 border border-slate-700 rounded-lg text-slate-100 placeholder-slate-500 focus:outline-none focus:border-indigo-500 text-sm transition-colors"
        />
        {search && (
          <button
            onClick={() => setSearch('')}
            className="absolute right-3.5 top-1/2 -translate-y-1/2 text-slate-500 hover:text-slate-300"
          >
            <X className="w-4 h-4" />
          </button>
        )}
      </div>

      {/* Category tabs */}
      {categories && categories.length > 0 && (
        <div className="flex flex-wrap gap-2 mb-4">
          <button
            onClick={() => setSelectedCategory(null)}
            className={`px-3 py-1.5 rounded-lg text-sm font-medium transition-colors ${
              !selectedCategory
                ? 'bg-indigo-500 text-white shadow-sm shadow-indigo-500/30'
                : 'bg-slate-800 text-slate-400 hover:text-slate-100 border border-slate-700 hover:border-slate-600'
            }`}
          >
            All
          </button>
          {categories.map((cat) => {
            const color = getCategoryColor(cat)
            const active = selectedCategory === cat
            return (
              <button
                key={cat}
                onClick={() => setSelectedCategory(active ? null : cat)}
                className={`px-3 py-1.5 rounded-lg text-sm font-medium border transition-colors ${
                  active
                    ? `${color.bg} ${color.text} ${color.border}`
                    : 'bg-slate-800 text-slate-400 hover:text-slate-100 border-slate-700 hover:border-slate-600'
                }`}
              >
                {cat}
              </button>
            )
          })}
        </div>
      )}

      {/* Tag filter chips */}
      {tags && tags.length > 0 && (
        <div className="flex flex-wrap gap-1.5 mb-6">
          {tags.slice(0, 20).map((tag) => (
            <button
              key={tag}
              onClick={() => setSelectedTag(selectedTag === tag ? null : tag)}
              className={`px-2.5 py-0.5 rounded-md text-xs transition-colors border ${
                selectedTag === tag
                  ? 'bg-indigo-500/25 text-indigo-300 border-indigo-500/40'
                  : 'bg-slate-800/80 text-slate-400 border-slate-700 hover:border-slate-600 hover:text-slate-300'
              }`}
            >
              #{tag}
            </button>
          ))}
        </div>
      )}

      {/* Active filter indicator */}
      {hasFilters && (
        <div className="flex items-center gap-2 mb-4 text-sm text-slate-400">
          <span>Filtering by:</span>
          {selectedCategory && (
            <span className="flex items-center gap-1 px-2 py-0.5 bg-slate-700 rounded-md">
              {selectedCategory}
              <button onClick={() => setSelectedCategory(null)}>
                <X className="w-3 h-3 hover:text-white" />
              </button>
            </span>
          )}
          {selectedTag && (
            <span className="flex items-center gap-1 px-2 py-0.5 bg-slate-700 rounded-md">
              #{selectedTag}
              <button onClick={() => setSelectedTag(null)}>
                <X className="w-3 h-3 hover:text-white" />
              </button>
            </span>
          )}
          <button
            onClick={() => {
              setSelectedCategory(null)
              setSelectedTag(null)
            }}
            className="text-indigo-400 hover:text-indigo-300 ml-1"
          >
            Clear all
          </button>
        </div>
      )}

      {/* Grid */}
      {isLoading ? (
        <div className="grid grid-cols-2 gap-4">
          {Array.from({ length: 6 }).map((_, i) => (
            <div
              key={i}
              className="h-48 bg-slate-800/60 rounded-xl animate-pulse border border-slate-700/40"
            />
          ))}
        </div>
      ) : filtered.length > 0 ? (
        <div className="grid grid-cols-2 gap-4">
          {filtered.map((article) => (
            <ArticleCard key={article.slug} article={article} />
          ))}
        </div>
      ) : (
        <div className="text-center py-24">
          <BookOpen className="w-12 h-12 mx-auto mb-4 text-slate-700" />
          <p className="text-lg font-medium text-slate-400">No articles found</p>
          <p className="text-sm text-slate-500 mt-1.5">
            {hasFilters || search ? (
              <>
                Try adjusting your filters.{' '}
                <button
                  onClick={() => {
                    setSelectedCategory(null)
                    setSelectedTag(null)
                    setSearch('')
                  }}
                  className="text-indigo-400 hover:text-indigo-300"
                >
                  Clear all
                </button>
              </>
            ) : (
              <>
                Get started by{' '}
                <Link to="/articles/new" className="text-indigo-400 hover:text-indigo-300">
                  creating your first article
                </Link>
                .
              </>
            )}
          </p>
        </div>
      )}
    </div>
  )
}
