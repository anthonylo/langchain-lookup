import { useState } from 'react'
import { useParams, useNavigate, Link } from 'react-router-dom'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import ReactMarkdown from 'react-markdown'
import remarkGfm from 'remark-gfm'
import rehypeHighlight from 'rehype-highlight'
import {
  ArrowLeft,
  Edit,
  Trash2,
  Clock,
  ExternalLink,
  AlertTriangle,
  Loader2,
  Calendar,
} from 'lucide-react'
import toast from 'react-hot-toast'
import { api } from '../api/client'
import { getCategoryColor } from '../utils/colors'

export function ArticleDetailPage() {
  const { slug } = useParams<{ slug: string }>()
  const navigate = useNavigate()
  const qc = useQueryClient()
  const [showDelete, setShowDelete] = useState(false)

  const {
    data: article,
    isLoading,
    error,
  } = useQuery({
    queryKey: ['article', slug],
    queryFn: () => api.getArticle(slug!),
    enabled: !!slug,
  })

  const deleteMutation = useMutation({
    mutationFn: () => api.deleteArticle(slug!),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['articles'] })
      qc.invalidateQueries({ queryKey: ['stats'] })
      qc.invalidateQueries({ queryKey: ['categories'] })
      qc.invalidateQueries({ queryKey: ['tags'] })
      toast.success('Article deleted successfully')
      navigate('/articles')
    },
    onError: (e: Error) => toast.error(e.message),
  })

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-full py-32">
        <Loader2 className="w-6 h-6 text-indigo-400 animate-spin" />
      </div>
    )
  }

  if (error || !article) {
    return (
      <div className="flex flex-col items-center justify-center py-32 text-center">
        <AlertTriangle className="w-10 h-10 text-amber-400 mb-4" />
        <h2 className="text-xl font-semibold text-slate-200 mb-2">Article not found</h2>
        <p className="text-slate-400 mb-6">
          {error instanceof Error ? error.message : 'This article does not exist.'}
        </p>
        <Link
          to="/articles"
          className="flex items-center gap-2 px-4 py-2 bg-slate-700 hover:bg-slate-600 text-slate-200 rounded-lg text-sm transition-colors"
        >
          <ArrowLeft className="w-4 h-4" />
          Back to Articles
        </Link>
      </div>
    )
  }

  const color = getCategoryColor(article.category)
  const createdDate = new Date(article.createdAt).toLocaleDateString('en-US', {
    month: 'long',
    day: 'numeric',
    year: 'numeric',
  })
  const updatedDate = new Date(article.updatedAt).toLocaleDateString('en-US', {
    month: 'long',
    day: 'numeric',
    year: 'numeric',
  })

  return (
    <div className="max-w-4xl mx-auto px-8 py-8">
      {/* Breadcrumb + actions */}
      <div className="flex items-center justify-between mb-8">
        <Link
          to="/articles"
          className="flex items-center gap-2 text-slate-400 hover:text-slate-100 text-sm transition-colors"
        >
          <ArrowLeft className="w-4 h-4" />
          Articles
        </Link>
        <div className="flex items-center gap-2">
          <Link
            to={`/articles/${slug}/edit`}
            className="flex items-center gap-2 px-3.5 py-2 text-sm text-slate-300 bg-slate-700/80 hover:bg-slate-700 border border-slate-600/60 rounded-lg transition-colors"
          >
            <Edit className="w-3.5 h-3.5" />
            Edit
          </Link>
          <button
            onClick={() => setShowDelete(true)}
            className="flex items-center gap-2 px-3.5 py-2 text-sm text-red-400 bg-slate-700/80 hover:bg-red-500/15 border border-slate-600/60 hover:border-red-500/30 rounded-lg transition-colors"
          >
            <Trash2 className="w-3.5 h-3.5" />
            Delete
          </button>
        </div>
      </div>

      {/* Article header */}
      <header className="mb-8 pb-8 border-b border-slate-700/60">
        <div className="flex items-center gap-3 mb-4">
          <span
            className={`text-sm font-medium px-3 py-1 rounded-full border ${color.bg} ${color.text} ${color.border}`}
          >
            {article.category}
          </span>
          <span className="text-slate-600">·</span>
          <span className="text-sm text-slate-500 flex items-center gap-1.5">
            <Calendar className="w-3.5 h-3.5" />
            {createdDate}
          </span>
          {createdDate !== updatedDate && (
            <>
              <span className="text-slate-600">·</span>
              <span className="text-sm text-slate-500 flex items-center gap-1.5">
                <Clock className="w-3.5 h-3.5" />
                Updated {updatedDate}
              </span>
            </>
          )}
        </div>

        <h1 className="text-4xl font-bold text-slate-100 leading-tight mb-5">
          {article.title}
        </h1>

        {article.tags.length > 0 && (
          <div className="flex flex-wrap gap-2 mb-5">
            {article.tags.map((tag) => (
              <span
                key={tag}
                className="px-2.5 py-1 bg-slate-800 text-slate-300 rounded-lg text-sm border border-slate-700/60"
              >
                #{tag}
              </span>
            ))}
          </div>
        )}

        {article.source && (
          <div className="flex items-start gap-3 text-sm bg-slate-800/80 border border-slate-700/60 rounded-xl px-4 py-3">
            <ExternalLink className="w-4 h-4 text-slate-400 flex-shrink-0 mt-0.5" />
            <div>
              <span className="font-medium text-slate-300 mr-2">Source:</span>
              {article.source.startsWith('http') ? (
                <a
                  href={article.source}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-indigo-400 hover:text-indigo-300 break-all transition-colors"
                >
                  {article.source}
                </a>
              ) : (
                <span className="text-slate-300">{article.source}</span>
              )}
            </div>
          </div>
        )}
      </header>

      {/* Markdown content */}
      <div className="prose prose-invert prose-slate max-w-none prose-headings:text-slate-100 prose-p:text-slate-300 prose-li:text-slate-300 prose-strong:text-slate-200 prose-a:text-indigo-400 prose-a:no-underline hover:prose-a:text-indigo-300 prose-th:text-slate-200 prose-td:text-slate-300 prose-hr:border-slate-700">
        <ReactMarkdown remarkPlugins={[remarkGfm]} rehypePlugins={[rehypeHighlight]}>
          {article.content}
        </ReactMarkdown>
      </div>

      {/* Delete confirmation modal */}
      {showDelete && (
        <div className="fixed inset-0 bg-black/70 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <div className="bg-slate-800 border border-slate-700 rounded-2xl p-6 max-w-md w-full shadow-2xl">
            <div className="flex items-center gap-3 mb-4">
              <div className="w-10 h-10 bg-red-500/15 rounded-xl flex items-center justify-center">
                <AlertTriangle className="w-5 h-5 text-red-400" />
              </div>
              <h2 className="text-lg font-semibold text-slate-100">Delete Article</h2>
            </div>
            <p className="text-slate-400 mb-6 leading-relaxed">
              Are you sure you want to delete{' '}
              <strong className="text-slate-200">"{article.title}"</strong>? This will also remove
              the markdown file from the wiki. This action cannot be undone.
            </p>
            <div className="flex gap-3 justify-end">
              <button
                onClick={() => setShowDelete(false)}
                disabled={deleteMutation.isPending}
                className="px-4 py-2 text-sm text-slate-300 bg-slate-700 hover:bg-slate-600 rounded-lg transition-colors"
              >
                Cancel
              </button>
              <button
                onClick={() => deleteMutation.mutate()}
                disabled={deleteMutation.isPending}
                className="flex items-center gap-2 px-4 py-2 text-sm text-white bg-red-500 hover:bg-red-600 disabled:opacity-60 rounded-lg transition-colors"
              >
                {deleteMutation.isPending && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
                Delete Article
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
