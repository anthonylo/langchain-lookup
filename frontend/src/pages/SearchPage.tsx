import { useState, useRef } from 'react'
import { Link } from 'react-router-dom'
import { Search, Sparkles, ArrowRight, Loader2, BookOpen } from 'lucide-react'
import { api } from '../api/client'
import type { SearchResult } from '../types'
import { getCategoryColor } from '../utils/colors'

export function SearchPage() {
  const [query, setQuery] = useState('')
  const [results, setResults] = useState<SearchResult[] | null>(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [searched, setSearched] = useState(false)
  const inputRef = useRef<HTMLInputElement>(null)

  const handleSearch = async (e?: React.FormEvent) => {
    e?.preventDefault()
    const q = query.trim()
    if (!q) return

    setLoading(true)
    setError(null)
    setSearched(true)

    try {
      const data = await api.searchArticles(q, 10)
      setResults(data)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Search failed')
      setResults(null)
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="max-w-3xl mx-auto px-8 py-12">
      {/* Header */}
      <div className="text-center mb-10">
        <div className="inline-flex items-center justify-center w-14 h-14 bg-gradient-to-br from-indigo-500/30 to-violet-500/30 border border-indigo-500/30 rounded-2xl mb-4">
          <Sparkles className="w-7 h-7 text-indigo-400" />
        </div>
        <h1 className="text-3xl font-bold text-slate-100 mb-2">Semantic Search</h1>
        <p className="text-slate-400 max-w-md mx-auto leading-relaxed">
          Ask a question or describe a concept. The AI finds the most relevant articles using
          vector embeddings.
        </p>
      </div>

      {/* Search form */}
      <form onSubmit={handleSearch} className="mb-8">
        <div className="relative flex items-center">
          <Search className="absolute left-4 w-5 h-5 text-slate-400 pointer-events-none" />
          <input
            ref={inputRef}
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="e.g. How does RAG retrieval work?"
            className="flex-1 pl-12 pr-4 py-4 bg-slate-800 border border-slate-700 rounded-xl text-slate-100 placeholder-slate-500 focus:outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20 text-base transition-all"
            autoFocus
          />
          <button
            type="submit"
            disabled={loading || !query.trim()}
            className="absolute right-3 flex items-center gap-2 px-4 py-2 bg-indigo-500 hover:bg-indigo-600 disabled:opacity-40 text-white font-medium text-sm rounded-lg transition-colors"
          >
            {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Search className="w-4 h-4" />}
            Search
          </button>
        </div>
      </form>

      {/* Results */}
      {loading && (
        <div className="text-center py-12">
          <Loader2 className="w-8 h-8 text-indigo-400 animate-spin mx-auto mb-3" />
          <p className="text-slate-400">Searching with embeddings…</p>
        </div>
      )}

      {error && (
        <div className="text-center py-12">
          <p className="text-red-400 text-sm">{error}</p>
        </div>
      )}

      {!loading && results !== null && (
        <>
          <div className="flex items-center justify-between mb-4">
            <p className="text-sm text-slate-400">
              {results.length > 0 ? (
                <>
                  Found <span className="text-slate-200 font-medium">{results.length}</span> result
                  {results.length !== 1 ? 's' : ''} for{' '}
                  <span className="text-indigo-300">"{query}"</span>
                </>
              ) : (
                <>No results for "{query}"</>
              )}
            </p>
          </div>

          {results.length > 0 ? (
            <ul className="space-y-3">
              {results.map((result, i) => (
                <SearchResultCard key={result.slug} result={result} rank={i + 1} />
              ))}
            </ul>
          ) : (
            <div className="text-center py-16 bg-slate-800/40 border border-slate-700/40 rounded-xl">
              <BookOpen className="w-10 h-10 text-slate-600 mx-auto mb-3" />
              <p className="text-slate-400 font-medium mb-1">No matching articles</p>
              <p className="text-sm text-slate-500">
                Try rephrasing your query or{' '}
                <Link to="/articles/new" className="text-indigo-400 hover:text-indigo-300">
                  add more articles
                </Link>
                .
              </p>
            </div>
          )}
        </>
      )}

      {!searched && !loading && (
        <div className="mt-4">
          <p className="text-xs text-slate-500 text-center mb-4">Try searching for:</p>
          <div className="flex flex-wrap justify-center gap-2">
            {[
              'How does attention mechanism work?',
              'Vector embeddings explained',
              'Fine-tuning language models',
              'RAG pipeline architecture',
            ].map((suggestion) => (
              <button
                key={suggestion}
                onClick={() => {
                  setQuery(suggestion)
                  inputRef.current?.focus()
                }}
                className="px-3 py-1.5 bg-slate-800 border border-slate-700 text-slate-400 hover:text-slate-200 hover:border-slate-600 rounded-lg text-sm transition-colors"
              >
                {suggestion}
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  )
}

function SearchResultCard({ result, rank }: { result: SearchResult; rank: number }) {
  const color = getCategoryColor(result.category)
  const pct = Math.round(result.score * 100)

  return (
    <li>
      <Link
        to={`/articles/${result.slug}`}
        className="group block bg-slate-800/60 border border-slate-700/60 rounded-xl p-5 hover:border-indigo-500/40 hover:bg-slate-800 transition-all"
      >
        <div className="flex items-start justify-between gap-4">
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-2 mb-2">
              <span className="w-5 h-5 bg-slate-700 text-slate-400 text-xs rounded flex items-center justify-center font-mono flex-shrink-0">
                {rank}
              </span>
              <span
                className={`text-xs font-medium px-2 py-0.5 rounded-full border ${color.bg} ${color.text} ${color.border}`}
              >
                {result.category}
              </span>
            </div>
            <h3 className="font-semibold text-slate-100 group-hover:text-indigo-300 transition-colors mb-2">
              {result.title}
            </h3>
            <p className="text-sm text-slate-400 leading-relaxed line-clamp-3">{result.excerpt}</p>
          </div>
          <div className="flex-shrink-0 text-right">
            <div
              className={`text-lg font-bold mb-1 ${
                pct >= 80
                  ? 'text-emerald-400'
                  : pct >= 60
                  ? 'text-indigo-400'
                  : 'text-slate-400'
              }`}
            >
              {pct}%
            </div>
            <div className="w-16 h-1.5 bg-slate-700 rounded-full overflow-hidden">
              <div
                className={`h-full rounded-full transition-all ${
                  pct >= 80
                    ? 'bg-emerald-400'
                    : pct >= 60
                    ? 'bg-indigo-400'
                    : 'bg-slate-500'
                }`}
                style={{ width: `${pct}%` }}
              />
            </div>
            <p className="text-xs text-slate-500 mt-1">relevance</p>
          </div>
        </div>
        <div className="mt-3 flex items-center justify-end gap-1 text-xs text-slate-500 group-hover:text-indigo-400 transition-colors">
          Open article <ArrowRight className="w-3 h-3" />
        </div>
      </Link>
    </li>
  )
}
