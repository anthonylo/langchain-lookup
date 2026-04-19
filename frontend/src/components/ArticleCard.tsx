import { Link } from 'react-router-dom'
import { Clock, ChevronRight } from 'lucide-react'
import type { Article } from '../types'
import { getCategoryColor } from '../utils/colors'

function stripMarkdown(md: string): string {
  return md
    .replace(/```[\s\S]*?```/g, '')
    .replace(/^#+\s+.+$/gm, '')
    .replace(/[*_`~\[\]()#>|]/g, '')
    .replace(/\n+/g, ' ')
    .trim()
}

export function ArticleCard({ article }: { article: Article }) {
  const color = getCategoryColor(article.category)
  const preview = stripMarkdown(article.content).slice(0, 130)
  const date = new Date(article.updatedAt).toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  })

  return (
    <Link
      to={`/articles/${article.slug}`}
      className="group block bg-slate-800/60 border border-slate-700/60 rounded-xl p-5 hover:border-indigo-500/40 hover:bg-slate-800 transition-all duration-200"
    >
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0 flex-1">
          {/* Category badge */}
          <span
            className={`inline-block text-xs font-medium px-2.5 py-0.5 rounded-full border mb-2.5 ${color.bg} ${color.text} ${color.border}`}
          >
            {article.category}
          </span>

          {/* Title */}
          <h3 className="font-semibold text-slate-100 group-hover:text-indigo-300 transition-colors leading-snug line-clamp-2 mb-2">
            {article.title}
          </h3>

          {/* Preview */}
          {preview && (
            <p className="text-sm text-slate-400 line-clamp-2 leading-relaxed">{preview}</p>
          )}
        </div>

        <ChevronRight className="w-4 h-4 text-slate-600 group-hover:text-indigo-400 flex-shrink-0 mt-1 transition-colors" />
      </div>

      {/* Footer */}
      <div className="mt-4 flex items-center justify-between gap-2">
        <div className="flex flex-wrap gap-1.5 min-w-0">
          {article.tags.slice(0, 3).map((tag) => (
            <span
              key={tag}
              className="text-xs px-2 py-0.5 bg-slate-700/80 text-slate-400 rounded-md border border-slate-600/40"
            >
              #{tag}
            </span>
          ))}
          {article.tags.length > 3 && (
            <span className="text-xs px-2 py-0.5 bg-slate-700/80 text-slate-500 rounded-md border border-slate-600/40">
              +{article.tags.length - 3}
            </span>
          )}
        </div>
        <span className="text-xs text-slate-500 flex items-center gap-1 flex-shrink-0">
          <Clock className="w-3 h-3" />
          {date}
        </span>
      </div>
    </Link>
  )
}
