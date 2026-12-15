import { StrictMode, lazy, Suspense, Component } from 'react'
import { createRoot } from 'react-dom/client'
import { BrowserRouter, Routes, Route, Outlet, Navigate, useParams, useLocation } from 'react-router-dom'
import { Header } from './components/layout/Header'
import { Footer } from './components/layout/Footer'
import { Cursor } from './components/layout/Cursor'
import { SmoothScroll } from './components/layout/SmoothScroll'
import { PageTransition } from './components/layout/PageTransition'
import { SilkBackground } from './components/layout/SilkBackground'
import { Loading } from './components/ui/bits'
import { ErrorCard } from './components/ui/Skeleton'
import { ConnectionBar } from './components/layout/ConnectionBar'
import { usePathTitle } from './lib/useTitle'
import { HoverFX } from './components/layout/HoverFX'
import './components/layout/hovers.css'
// fonts are bundled with the site (no Google Fonts request)
import '@fontsource/poppins/400.css'
import '@fontsource/poppins/500.css'
import '@fontsource/poppins/600.css'
import '@fontsource/allison/400.css'
import './styles.css'
import './pages.css'

// pages are split into their own chunks so the first load stays fast
const Home = lazy(() => import('./pages/Home'))
const About = lazy(() => import('./pages/About'))
const Work = lazy(() => import('./pages/Work'))
const ProjectDetail = lazy(() => import('./pages/ProjectDetail'))
const Folders = lazy(() => import('./pages/Folders'))
const FolderDetail = lazy(() => import('./pages/FolderDetail'))
const Services = lazy(() => import('./pages/Services'))
const Skills = lazy(() => import('./pages/Skills'))
const Experience = lazy(() => import('./pages/Experience'))
const Education = lazy(() => import('./pages/Education'))
const Process = lazy(() => import('./pages/Process'))
const Resume = lazy(() => import('./pages/Resume'))
const Contact = lazy(() => import('./pages/Contact'))
const NotFound = lazy(() => import('./pages/NotFound'))

function OldCategory() {
  const { slug } = useParams()
  return <Navigate to={`/folders/${slug}`} replace />
}

/** If a page's code can't download (offline / very slow), show a Retry card instead of a blank screen */
class PageBoundary extends Component {
  state = { error: null }
  static getDerivedStateFromError(error) {
    return { error }
  }
  componentDidUpdate(prev) {
    if (prev.path !== this.props.path && this.state.error) this.setState({ error: null })
  }
  render() {
    if (!this.state.error) return this.props.children
    return (
      <div className="page">
        <ErrorCard error={this.state.error} onRetry={() => window.location.reload()} />
      </div>
    )
  }
}

function Layout() {
  const { pathname } = useLocation()
  usePathTitle(pathname)
  return (
    <>
      <SmoothScroll />
      <SilkBackground />
      <Header />
      <main id="main">
        <PageBoundary path={pathname}>
          <Suspense fallback={<Loading variant="page" label="Loading page" />}>
            <Outlet />
          </Suspense>
        </PageBoundary>
      </main>
      <Footer />
      <PageTransition />
      <Cursor />
      <HoverFX />
      <ConnectionBar />
      <div className="grain" aria-hidden />
    </>
  )
}

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <BrowserRouter>
      <Routes>
        <Route element={<Layout />}>
          <Route index element={<Home />} />
          <Route path="about" element={<About />} />
          <Route path="work" element={<Work />} />
          <Route path="work/:slug" element={<ProjectDetail />} />
          <Route path="folders" element={<Folders />} />
          <Route path="folders/:slug" element={<FolderDetail />} />
          {/* old links keep working */}
          <Route path="categories" element={<Navigate to="/folders" replace />} />
          <Route path="categories/:slug" element={<OldCategory />} />
          <Route path="services" element={<Services />} />
          <Route path="skills" element={<Skills />} />
          <Route path="experience" element={<Experience />} />
          <Route path="education" element={<Education />} />
          <Route path="process" element={<Process />} />
          <Route path="resume" element={<Resume />} />
          <Route path="contact" element={<Contact />} />
          <Route path="*" element={<NotFound />} />
        </Route>
      </Routes>
    </BrowserRouter>
  </StrictMode>,
)
