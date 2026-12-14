import { StrictMode, lazy, Suspense } from 'react'
import { createRoot } from 'react-dom/client'
import { BrowserRouter, Routes, Route, Outlet, Navigate, useParams } from 'react-router-dom'
import { Header } from './components/layout/Header'
import { Footer } from './components/layout/Footer'
import { Cursor } from './components/layout/Cursor'
import { SmoothScroll } from './components/layout/SmoothScroll'
import { PageTransition } from './components/layout/PageTransition'
import { SilkBackground } from './components/layout/SilkBackground'
import { Loading } from './components/ui/bits'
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

function Layout() {
  return (
    <>
      <SmoothScroll />
      <SilkBackground />
      <Header />
      <main id="main">
        <Suspense fallback={<div className="page"><Loading /></div>}>
          <Outlet />
        </Suspense>
      </main>
      <Footer />
      <PageTransition />
      <Cursor />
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
