import { Routes, Route, Navigate } from 'react-router-dom'
import { Layout } from './components/Layout'
import { DashboardPage } from './pages/DashboardPage'
import { ArticlesPage } from './pages/ArticlesPage'
import { ArticleDetailPage } from './pages/ArticleDetailPage'
import { SearchPage } from './pages/SearchPage'
import { CreateArticlePage } from './pages/CreateArticlePage'
import { EditArticlePage } from './pages/EditArticlePage'

export default function App() {
  return (
    <Layout>
      <Routes>
        <Route path="/" element={<DashboardPage />} />
        <Route path="/articles" element={<ArticlesPage />} />
        <Route path="/articles/new" element={<CreateArticlePage />} />
        <Route path="/articles/:slug/edit" element={<EditArticlePage />} />
        <Route path="/articles/:slug" element={<ArticleDetailPage />} />
        <Route path="/search" element={<SearchPage />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </Layout>
  )
}
