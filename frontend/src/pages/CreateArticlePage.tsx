import { useNavigate, Link } from 'react-router-dom'
import { useMutation, useQueryClient } from '@tanstack/react-query'
import { ArrowLeft } from 'lucide-react'
import toast from 'react-hot-toast'
import { api } from '../api/client'
import { ArticleForm } from '../components/ArticleForm'
import type { ArticleRequest } from '../types'

export function CreateArticlePage() {
  const navigate = useNavigate()
  const qc = useQueryClient()

  const mutation = useMutation({
    mutationFn: api.createArticle,
    onSuccess: (article) => {
      qc.invalidateQueries({ queryKey: ['articles'] })
      qc.invalidateQueries({ queryKey: ['stats'] })
      qc.invalidateQueries({ queryKey: ['categories'] })
      qc.invalidateQueries({ queryKey: ['tags'] })
      toast.success('Article created!')
      navigate(`/articles/${article.slug}`)
    },
    onError: (e: Error) => toast.error(e.message),
  })

  const handleSubmit = async (data: ArticleRequest) => {
    await mutation.mutateAsync(data)
  }

  return (
    <div className="max-w-4xl mx-auto px-8 py-8">
      {/* Header */}
      <div className="mb-8">
        <Link
          to="/articles"
          className="flex items-center gap-2 text-slate-400 hover:text-slate-100 text-sm transition-colors mb-4"
        >
          <ArrowLeft className="w-4 h-4" />
          Articles
        </Link>
        <h1 className="text-3xl font-bold text-slate-100">New Article</h1>
        <p className="text-slate-400 mt-1">
          Create a new entry in your LangChain knowledge base
        </p>
      </div>

      <div className="bg-slate-800/60 border border-slate-700/60 rounded-2xl p-6">
        <ArticleForm onSubmit={handleSubmit} submitLabel="Create Article" />
      </div>
    </div>
  )
}
