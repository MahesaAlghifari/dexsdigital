import { lazy, Suspense } from 'react'
import { createBrowserRouter, Navigate } from 'react-router'
import { RootLayout } from '@/components/layout/RootLayout'
import { RouteErrorBoundary } from '@/components/ui/RouteErrorBoundary'
import { RouteFallback } from '@/components/ui/RouteFallback'
import { getInsightBySlug, getInsights } from '@/services/insightsService'
import { getProjectBySlug, getProjects, getPublishedProjectsWithSections } from '@/services/projectsService'
import {
  getAboutData,
  getContactData,
  getHomeData,
  getInsightsPageData,
  getServicesOverview,
  getSiteSettings,
  getWorkPageData,
} from '@/services/siteService'

const HomePage = lazy(() => import('@/pages/HomePage'))
const ServicesPage = lazy(() => import('@/pages/ServicesPage'))
const WorkPage = lazy(() => import('@/pages/WorkPage'))
const CaseStudyPage = lazy(() => import('@/pages/CaseStudyPage'))
const AboutPage = lazy(() => import('@/pages/AboutPage'))
const InsightsPage = lazy(() => import('@/pages/InsightsPage'))
const InsightDetailPage = lazy(() => import('@/pages/InsightDetailPage'))
const ContactPage = lazy(() => import('@/pages/ContactPage'))
const PrivacyPolicyPage = lazy(() => import('@/pages/PrivacyPolicyPage'))
const TermsPage = lazy(() => import('@/pages/TermsPage'))
const NotFoundPage = lazy(() => import('@/pages/NotFoundPage'))

// Isolated lazy admin bundle — never included in public route chunks
const AdminGuard = lazy(() => import('@/components/admin/AdminGuard'))
const AdminLoginPage = lazy(() => import('@/pages/admin/AdminLoginPage'))
const AdminOverviewPage = lazy(() => import('@/pages/admin/AdminOverviewPage'))
const AdminLeadsPage = lazy(() => import('@/pages/admin/AdminLeadsPage'))
const AdminProjectsPage = lazy(() => import('@/pages/admin/AdminProjectsPage'))
const AdminInsightsPage = lazy(() => import('@/pages/admin/AdminInsightsPage'))
const AdminServicesPage = lazy(() => import('@/pages/admin/AdminServicesPage'))
const AdminPagesPage = lazy(() => import('@/pages/admin/AdminPagesPage'))
const AdminMediaPage = lazy(() => import('@/pages/admin/AdminMediaPage'))
const AdminSettingsPage = lazy(() => import('@/pages/admin/AdminSettingsPage'))
const AdminUsersPage = lazy(() => import('@/pages/admin/AdminUsersPage'))

function withSuspense(node: React.ReactNode) {
  return <Suspense fallback={<RouteFallback />}>{node}</Suspense>
}

export const router = createBrowserRouter(
  [
    {
      id: 'root',
      path: '/',
      loader: () => getSiteSettings(),
      element: <RootLayout />,
      errorElement: <RouteErrorBoundary />,
      hydrateFallbackElement: <RouteFallback />,
      children: [
        {
          index: true,
          loader: async () => {
            const [home, projects] = await Promise.all([getHomeData(), getProjects()])
            return { home, projects }
          },
          element: withSuspense(<HomePage />),
        },
        {
          path: 'services',
          loader: async () => {
            const [services, projects] = await Promise.all([
              getServicesOverview(),
              getPublishedProjectsWithSections(),
            ])
            return { services, projects }
          },
          element: withSuspense(<ServicesPage />),
        },
        {
          path: 'web-development',
          element: <Navigate to="/services#web-development" replace />,
        },
        {
          path: 'performance-marketing',
          element: <Navigate to="/services#performance-marketing" replace />,
        },
        {
          path: 'work',
          loader: async () => {
            const [projects, page] = await Promise.all([getProjects(), getWorkPageData()])
            return { projects, page }
          },
          shouldRevalidate: ({ currentUrl, nextUrl }) => currentUrl.pathname !== nextUrl.pathname,
          element: withSuspense(<WorkPage />),
        },
        {
          path: 'work/:slug',
          loader: ({ params }) => getProjectBySlug(params.slug ?? ''),
          element: withSuspense(<CaseStudyPage />),
        },
        {
          path: 'about',
          loader: () => getAboutData(),
          element: withSuspense(<AboutPage />),
        },
        {
          path: 'insights',
          loader: async () => {
            const [articles, page] = await Promise.all([getInsights(), getInsightsPageData()])
            return { articles, page }
          },
          shouldRevalidate: ({ currentUrl, nextUrl }) => currentUrl.pathname !== nextUrl.pathname,
          element: withSuspense(<InsightsPage />),
        },
        {
          path: 'insights/:slug',
          loader: ({ params }) => getInsightBySlug(params.slug ?? ''),
          element: withSuspense(<InsightDetailPage />),
        },
        {
          path: 'contact',
          loader: () => getContactData(),
          element: withSuspense(<ContactPage />),
        },
        {
          path: 'privacy-policy',
          element: withSuspense(<PrivacyPolicyPage />),
        },
        {
          path: 'terms',
          element: withSuspense(<TermsPage />),
        },
        {
          path: '*',
          element: withSuspense(<NotFoundPage />),
        },
      ],
    },
    {
      path: '/admin/login',
      element: withSuspense(<AdminLoginPage />),
      errorElement: <RouteErrorBoundary homeTo="/admin/login" />,
    },
    {
      path: '/admin',
      element: withSuspense(<AdminGuard />),
      errorElement: <RouteErrorBoundary homeTo="/admin" />,
      children: [
        {
          index: true,
          element: withSuspense(<AdminOverviewPage />),
        },
        {
          path: 'leads',
          element: withSuspense(<AdminLeadsPage />),
        },
        {
          path: 'projects',
          element: withSuspense(<AdminProjectsPage />),
        },
        {
          path: 'insights',
          element: withSuspense(<AdminInsightsPage />),
        },
        {
          path: 'services',
          element: withSuspense(<AdminServicesPage />),
        },
        {
          path: 'pages',
          element: withSuspense(<AdminPagesPage />),
        },
        {
          path: 'media',
          element: withSuspense(<AdminMediaPage />),
        },
        {
          path: 'settings',
          element: withSuspense(<AdminSettingsPage />),
        },
        {
          path: 'users',
          element: withSuspense(<AdminUsersPage />),
        },
        {
          path: '*',
          element: <Navigate to="/admin" replace />,
        },
      ],
    },
  ],
  {
    basename: import.meta.env.BASE_URL,
  },
)
