import { useParams, useNavigate, Link } from 'react-router-dom'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { ArrowLeft, Loader2, AlertTriangle } from 'lucide-react'
import toast from 'react-hot-toast'
import { api } from '../api/client'
import { ArticleForm } from '../components/ArticleForm'
import type { ArticleRequest } from '../types'

export function EditArticlePage() {
  const { slug } = useParams<{ slug: string }>()
  const navigate = useNavigate()
  const qc = useQueryClient()

  const { data: article, isLoading, error } = useQuery({
    queryKey: ['article', slug],
    queryFn: () => api.getArticle(slug!),
    enabled: !!slug,
  })

  const mutation = useMutation({
    mutationFn: (data: ArticleRequest) => api.updateArticle(slug!, data),
    onSuccess: (updated) => {
      qc.invalidateQueries({ queryKey: ['articles'] })
      qc.invalidateQueries({ queryKey: ['article', slug] })
      qc.invalidateQueries({ queryKey: ['stats'] })
      qc.invalidateQueries({ queryKey: ['categories'] })
      qc.invalidateQueries({ queryKey: ['tags'] })
      toast.success('Article updated!')
      navigate(`/articles/${updated.slug}`)
    },
    onError: (e: Error) => toast.error(e.message),
  })

  const handleSubmit = async (data: ArticleRequest) => {
    await mutation.mutateAsync(data)
  }

  if (isLoading) {
    return (
      <div className="flex items-center justify-center py-32">
        <Loader2 className="w-6 h-6 text-indigo-400 animate-spin" />
      </div>
    )
  }

  if (error || !article) {
    return (
      <div className="flex flex-col items-center justify-center py-32 text-center">
        <AlertTriangle className="w-10 h-10 text-amber-400 mb-4" />
        <h2 className="text-xl font-semibold text-slate-200 mb-2">Article not found</h2>
        <Link
          to="/articles"
          className="flex items-center gap-2 px-4 py-2 bg-slate-700 hover:bg-slate-600 text-slate-200 rounded-lg text-sm transition-colors mt-2"
        >
          <ArrowLeft className="w-4 h-4" />
          Back to Articles
        </Link>
      </div>
    )
  }

  return (
    <div className="max-w-4xl mx-auto px-8 py-8">
      {/* Header */}
      <div className="mb-8">
        <Link
          to={`/articles/${slug}`}
          className="flex items-center gap-2 text-slate-400 hover:text-slate-100 text-sm transition-colors mb-4"
        >
          <ArrowLeft className="w-4 h-4" />
          {article.title}
        </Link>
        <h1 className="text-3xl font-bold text-slate-100">Edit Article</h1>
        <p className="text-slate-400 mt-1">
          Update the content and metadata for{' '}
          <span className="text-slate-300 font-medium">{article.title}</span>
        </p>
      </div>

      <div className="bg-slate-800/60 border border-slate-700/60 rounded-2xl p-6">
        <ArticleForm
          initialValues={article}
          onSubmit={handleSubmit}
          submitLabel="Save Changes"
          lockSlug
        />
      </div>
    </div>
  )
}
