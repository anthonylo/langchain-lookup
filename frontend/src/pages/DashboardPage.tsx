import { useQuery } from '@tanstack/react-query'
import { Link } from 'react-router-dom'
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Cell,
} from 'recharts'
import { BookOpen, Tag, LayoutGrid, Search, PlusCircle, ArrowRight } from 'lucide-react'
import { api } from '../api/client'
import { getCategoryChartColor, getCategoryColor } from '../utils/colors'

export function DashboardPage() {
  const { data: stats, isLoading: statsLoading } = useQuery({
    queryKey: ['stats'],
    queryFn: api.getStats,
  })
  const { data: articles } = useQuery({
    queryKey: ['articles'],
    queryFn: () => api.getArticles(),
  })

  const chartData = stats
    ? Object.entries(stats.articlesByCategory)
        .map(([name, count]) => ({ name, count }))
        .sort((a, b) => b.count - a.count)
    : []

  const recent = articles?.slice(-5).reverse() ?? []

  return (
    <div className="p-8 max-w-6xl mx-auto">
      {/* Header */}
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-slate-100">Dashboard</h1>
        <p className="text-slate-400 mt-1">
          Your LangChain knowledge base at a glance
        </p>
      </div>

      {/* Stats cards */}
      <div className="grid grid-cols-3 gap-4 mb-8">
        <StatCard
          icon={<BookOpen className="w-5 h-5" />}
          label="Total Articles"
          value={statsLoading ? '—' : (stats?.totalArticles ?? 0).toString()}
          gradient="from-indigo-500/20 to-indigo-600/5"
          iconColor="text-indigo-400"
          borderColor="border-indigo-500/20"
        />
        <StatCard
          icon={<LayoutGrid className="w-5 h-5" />}
          label="Categories"
          value={statsLoading ? '—' : (stats?.totalCategories ?? 0).toString()}
          gradient="from-emerald-500/20 to-emerald-600/5"
          iconColor="text-emerald-400"
          borderColor="border-emerald-500/20"
        />
        <StatCard
          icon={<Tag className="w-5 h-5" />}
          label="Unique Tags"
          value={statsLoading ? '—' : (stats?.totalTags ?? 0).toString()}
          gradient="from-violet-500/20 to-violet-600/5"
          iconColor="text-violet-400"
          borderColor="border-violet-500/20"
        />
      </div>

      {/* Quick actions */}
      <div className="grid grid-cols-2 gap-4 mb-8">
        <Link
          to="/search"
          className="group flex items-center gap-4 p-4 bg-slate-800/60 border border-slate-700/60 rounded-xl hover:border-indigo-500/40 transition-all"
        >
          <div className="w-10 h-10 bg-indigo-500/20 rounded-lg flex items-center justify-center flex-shrink-0">
            <Search className="w-5 h-5 text-indigo-400" />
          </div>
          <div className="flex-1">
            <p className="font-medium text-slate-200 group-hover:text-indigo-300 transition-colors">
              Semantic Search
            </p>
            <p className="text-sm text-slate-500 mt-0.5">
              AI-powered search across all articles
            </p>
          </div>
          <ArrowRight className="w-4 h-4 text-slate-600 group-hover:text-indigo-400 transition-colors" />
        </Link>

        <Link
          to="/articles/new"
          className="group flex items-center gap-4 p-4 bg-slate-800/60 border border-slate-700/60 rounded-xl hover:border-emerald-500/40 transition-all"
        >
          <div className="w-10 h-10 bg-emerald-500/20 rounded-lg flex items-center justify-center flex-shrink-0">
            <PlusCircle className="w-5 h-5 text-emerald-400" />
          </div>
          <div className="flex-1">
            <p className="font-medium text-slate-200 group-hover:text-emerald-300 transition-colors">
              New Article
            </p>
            <p className="text-sm text-slate-500 mt-0.5">
              Add a new entry to the knowledge base
            </p>
          </div>
          <ArrowRight className="w-4 h-4 text-slate-600 group-hover:text-emerald-400 transition-colors" />
        </Link>
      </div>

      {/* Chart + Recent */}
      <div className="grid grid-cols-5 gap-6">
        {/* Bar chart */}
        <div className="col-span-3 bg-slate-800/60 border border-slate-700/60 rounded-xl p-6">
          <h2 className="font-semibold text-slate-100 mb-5">Articles by Category</h2>
          {chartData.length > 0 ? (
            <ResponsiveContainer width="100%" height={260}>
              <BarChart data={chartData} barCategoryGap="30%">
                <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" vertical={false} />
                <XAxis
                  dataKey="name"
                  tick={{ fill: '#94a3b8', fontSize: 12 }}
                  axisLine={{ stroke: '#334155' }}
                  tickLine={false}
                />
                <YAxis
                  tick={{ fill: '#94a3b8', fontSize: 12 }}
                  axisLine={false}
                  tickLine={false}
                  allowDecimals={false}
                />
                <Tooltip
                  cursor={{ fill: '#1e293b' }}
                  contentStyle={{
                    background: '#1e293b',
                    border: '1px solid #334155',
                    borderRadius: '8px',
                    color: '#f1f5f9',
                  }}
                  labelStyle={{ color: '#e2e8f0', fontWeight: 600 }}
                  itemStyle={{ color: '#94a3b8' }}
                />
                <Bar dataKey="count" radius={[4, 4, 0, 0]} name="Articles">
                  {chartData.map((entry) => (
                    <Cell key={entry.name} fill={getCategoryChartColor(entry.name)} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          ) : (
            <div className="h-[260px] flex flex-col items-center justify-center text-slate-500">
              <LayoutGrid className="w-10 h-10 mb-3 opacity-20" />
              <p className="text-sm">No data yet</p>
            </div>
          )}
        </div>

        {/* Recent articles */}
        <div className="col-span-2 bg-slate-800/60 border border-slate-700/60 rounded-xl p-6 flex flex-col">
          <div className="flex items-center justify-between mb-4">
            <h2 className="font-semibold text-slate-100">Recent Articles</h2>
            <Link
              to="/articles"
              className="text-xs text-indigo-400 hover:text-indigo-300 transition-colors flex items-center gap-1"
            >
              View all <ArrowRight className="w-3 h-3" />
            </Link>
          </div>

          {recent.length > 0 ? (
            <ul className="space-y-1 flex-1">
              {recent.map((article) => {
                const color = getCategoryColor(article.category)
                return (
                  <li key={article.slug}>
                    <Link
                      to={`/articles/${article.slug}`}
                      className="flex items-start gap-3 -mx-2 px-2 py-2.5 rounded-lg hover:bg-slate-700/40 transition-colors group"
                    >
                      <span
                        className={`mt-0.5 text-xs font-medium px-2 py-0.5 rounded-full flex-shrink-0 ${color.bg} ${color.text}`}
                      >
                        {article.category}
                      </span>
                      <p className="text-sm text-slate-300 group-hover:text-slate-100 transition-colors line-clamp-1 leading-snug pt-0.5">
                        {article.title}
                      </p>
                    </Link>
                  </li>
                )
              })}
            </ul>
          ) : (
            <div className="flex-1 flex flex-col items-center justify-center text-center py-8">
              <BookOpen className="w-10 h-10 text-slate-600 mb-3" />
              <p className="text-sm text-slate-500">No articles yet</p>
              <Link
                to="/articles/new"
                className="mt-2 text-xs text-indigo-400 hover:text-indigo-300 transition-colors"
              >
                Create your first article →
              </Link>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}

function StatCard({
  icon,
  label,
  value,
  gradient,
  iconColor,
  borderColor,
}: {
  icon: React.ReactNode
  label: string
  value: string
  gradient: string
  iconColor: string
  borderColor: string
}) {
  return (
    <div
      className={`relative overflow-hidden rounded-xl p-5 border bg-gradient-to-br ${gradient} ${borderColor}`}
    >
      <div className={`flex items-center gap-2 mb-3 ${iconColor}`}>{icon}</div>
      <p className="text-4xl font-bold text-slate-100 mb-1">{value}</p>
      <p className="text-sm text-slate-400">{label}</p>
    </div>
  )
}
