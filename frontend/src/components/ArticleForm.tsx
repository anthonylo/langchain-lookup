import { useState, useEffect, useCallback } from 'react'
import { Eye, Edit3, X, Plus, Loader2 } from 'lucide-react'
import ReactMarkdown from 'react-markdown'
import remarkGfm from 'remark-gfm'
import rehypeHighlight from 'rehype-highlight'
import type { ArticleRequest } from '../types'

function toSlug(title: string): string {
  return title
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\s-]/g, '')
    .replace(/\s+/g, '-')
    .replace(/-+/g, '-')
    .replace(/^-|-$/g, '')
}

interface Props {
  initialValues?: Partial<ArticleRequest>
  onSubmit: (data: ArticleRequest) => Promise<void>
  submitLabel: string
  lockSlug?: boolean
}

export function ArticleForm({ initialValues, onSubmit, submitLabel, lockSlug }: Props) {
  const [slug, setSlug] = useState(initialValues?.slug ?? '')
  const [category, setCategory] = useState(initialValues?.category ?? '')
  const [title, setTitle] = useState(initialValues?.title ?? '')
  const [tagInput, setTagInput] = useState((initialValues?.tags ?? []).join(', '))
  const [source, setSource] = useState(initialValues?.source ?? '')
  const [content, setContent] = useState(initialValues?.content ?? '')
  const [preview, setPreview] = useState(false)
  const [submitting, setSubmitting] = useState(false)
  const [errors, setErrors] = useState<Record<string, string>>({})
  const [slugManuallySet, setSlugManuallySet] = useState(!!initialValues?.slug)

  useEffect(() => {
    if (!lockSlug && !slugManuallySet && title) {
      setSlug(toSlug(title))
    }
  }, [title, lockSlug, slugManuallySet])

  const parseTags = (raw: string): string[] =>
    raw
      .split(',')
      .map((t) => t.trim().toLowerCase())
      .filter(Boolean)

  const validate = useCallback((): boolean => {
    const errs: Record<string, string> = {}
    if (!slug.trim()) errs.slug = 'Slug is required'
    else if (!/^[a-z0-9-]+$/.test(slug)) errs.slug = 'Slug must be lowercase letters, numbers, and hyphens'
    if (!category.trim()) errs.category = 'Category is required'
    if (!title.trim()) errs.title = 'Title is required'
    if (!content.trim()) errs.content = 'Content is required'
    setErrors(errs)
    return Object.keys(errs).length === 0
  }, [slug, category, title, content])

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!validate()) return
    setSubmitting(true)
    try {
      await onSubmit({
        slug: slug.trim(),
        category: category.trim(),
        title: title.trim(),
        tags: parseTags(tagInput),
        source: source.trim() || undefined,
        content: content.trim(),
      })
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      {/* Title + Slug row */}
      <div className="grid grid-cols-2 gap-4">
        <Field label="Title" error={errors.title} required>
          <input
            type="text"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="e.g. Introduction to RAG"
            className={inputCls(!!errors.title)}
          />
        </Field>

        <Field label="Slug" error={errors.slug} required hint="Auto-generated from title">
          <input
            type="text"
            value={slug}
            onChange={(e) => {
              setSlug(e.target.value)
              setSlugManuallySet(true)
            }}
            disabled={lockSlug}
            placeholder="e.g. intro-to-rag"
            className={inputCls(!!errors.slug, lockSlug)}
          />
        </Field>
      </div>

      {/* Category + Source row */}
      <div className="grid grid-cols-2 gap-4">
        <Field label="Category" error={errors.category} required>
          <input
            type="text"
            value={category}
            onChange={(e) => setCategory(e.target.value)}
            placeholder="e.g. RAG, NLP, ML"
            className={inputCls(!!errors.category)}
          />
        </Field>

        <Field label="Source" hint="Optional citation or URL">
          <input
            type="text"
            value={source}
            onChange={(e) => setSource(e.target.value)}
            placeholder="e.g. https://arxiv.org/..."
            className={inputCls(false)}
          />
        </Field>
      </div>

      {/* Tags */}
      <Field label="Tags" hint="Comma-separated">
        <TagInput value={tagInput} onChange={setTagInput} />
      </Field>

      {/* Content */}
      <Field label="Content" error={errors.content} required>
        <div className="rounded-xl border border-slate-700 overflow-hidden focus-within:border-indigo-500 transition-colors">
          {/* Toolbar */}
          <div className="flex items-center justify-between bg-slate-800/80 border-b border-slate-700 px-4 py-2">
            <span className="text-xs text-slate-400 font-mono">Markdown</span>
            <button
              type="button"
              onClick={() => setPreview(!preview)}
              className="flex items-center gap-1.5 text-xs text-slate-400 hover:text-slate-100 transition-colors"
            >
              {preview ? (
                <>
                  <Edit3 className="w-3.5 h-3.5" /> Write
                </>
              ) : (
                <>
                  <Eye className="w-3.5 h-3.5" /> Preview
                </>
              )}
            </button>
          </div>

          {preview ? (
            <div className="min-h-[360px] p-5 bg-slate-900/40 overflow-auto">
              {content ? (
                <div className="prose prose-invert prose-slate prose-sm max-w-none">
                  <ReactMarkdown remarkPlugins={[remarkGfm]} rehypePlugins={[rehypeHighlight]}>
                    {content}
                  </ReactMarkdown>
                </div>
              ) : (
                <p className="text-slate-500 text-sm italic">Nothing to preview yet.</p>
              )}
            </div>
          ) : (
            <textarea
              value={content}
              onChange={(e) => setContent(e.target.value)}
              placeholder="## Overview&#10;&#10;Write your article in Markdown..."
              rows={18}
              className="w-full bg-slate-900/40 text-slate-100 placeholder-slate-600 px-4 py-3 font-mono text-sm resize-none focus:outline-none"
            />
          )}
        </div>
      </Field>

      {/* Submit */}
      <div className="flex justify-end gap-3 pt-2">
        <button
          type="submit"
          disabled={submitting}
          className="flex items-center gap-2 px-6 py-2.5 bg-indigo-500 hover:bg-indigo-600 disabled:opacity-60 text-white font-medium text-sm rounded-lg transition-colors"
        >
          {submitting && <Loader2 className="w-4 h-4 animate-spin" />}
          {submitLabel}
        </button>
      </div>
    </form>
  )
}

function Field({
  label,
  children,
  error,
  hint,
  required,
}: {
  label: string
  children: React.ReactNode
  error?: string
  hint?: string
  required?: boolean
}) {
  return (
    <div>
      <label className="block mb-1.5">
        <span className="text-sm font-medium text-slate-300">
          {label}
          {required && <span className="text-indigo-400 ml-0.5">*</span>}
        </span>
        {hint && <span className="text-xs text-slate-500 ml-2">{hint}</span>}
      </label>
      {children}
      {error && <p className="mt-1.5 text-xs text-red-400">{error}</p>}
    </div>
  )
}

function inputCls(hasError: boolean, disabled?: boolean): string {
  return [
    'w-full px-3.5 py-2.5 bg-slate-800 border rounded-lg text-sm text-slate-100 placeholder-slate-500',
    'focus:outline-none focus:ring-1 transition-colors',
    hasError
      ? 'border-red-500 focus:border-red-500 focus:ring-red-500/20'
      : 'border-slate-700 focus:border-indigo-500 focus:ring-indigo-500/20',
    disabled ? 'opacity-50 cursor-not-allowed' : '',
  ]
    .filter(Boolean)
    .join(' ')
}

function TagInput({ value, onChange }: { value: string; onChange: (v: string) => void }) {
  const tags = value
    .split(',')
    .map((t) => t.trim())
    .filter(Boolean)

  const removeTag = (tag: string) => {
    const next = tags.filter((t) => t !== tag).join(', ')
    onChange(next ? next + ', ' : '')
  }

  return (
    <div className="bg-slate-800 border border-slate-700 rounded-lg focus-within:border-indigo-500 transition-colors">
      {tags.length > 0 && (
        <div className="flex flex-wrap gap-1.5 px-3 pt-2.5">
          {tags.map((tag) => (
            <span
              key={tag}
              className="inline-flex items-center gap-1 px-2 py-0.5 bg-indigo-500/20 text-indigo-300 text-xs rounded-md border border-indigo-500/30"
            >
              #{tag}
              <button type="button" onClick={() => removeTag(tag)}>
                <X className="w-3 h-3 hover:text-white" />
              </button>
            </span>
          ))}
        </div>
      )}
      <div className="flex items-center px-3 py-2">
        <Plus className="w-3.5 h-3.5 text-slate-500 mr-2 flex-shrink-0" />
        <input
          type="text"
          value={value}
          onChange={(e) => onChange(e.target.value)}
          placeholder="rag, embeddings, langchain4j"
          className="flex-1 bg-transparent text-sm text-slate-100 placeholder-slate-500 focus:outline-none"
        />
      </div>
    </div>
  )
}
