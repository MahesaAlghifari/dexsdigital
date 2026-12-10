import { isRouteErrorResponse, Link, useNavigate, useRouteError } from 'react-router'
import { useLanguage } from '@/i18n'
import { ArrowIcon } from './ArrowIcon'

export function RouteErrorBoundary({ homeTo = '/' }: { homeTo?: string }) {
  const error = useRouteError()
  const navigate = useNavigate()
  const { t } = useLanguage()

  let code = t.system.errorCodeFallback
  let title = t.system.errorTitle
  let description = t.system.errorDescription

  if (isRouteErrorResponse(error)) {
    code = String(error.status)
    title = error.status === 404 ? t.system.errorNotFoundTitle : error.statusText || title
  } else if (error instanceof Error && error.message) {
    description = error.message
  }

  return (
    <section className="shell py-28 lg:py-36">
      <div className="max-w-2xl border border-line bg-white p-8 sm:p-12">
        <p className="mb-4 text-xs font-semibold tracking-[0.15em] text-blue">{code}</p>
        <h1 className="text-[36px] sm:text-[48px]">{title}</h1>
        <p className="mt-5 text-base text-slate">{description}</p>
        <div className="mt-8 flex flex-wrap gap-3">
          <button
            type="button"
            onClick={() => navigate(0)}
            className="btn-lift inline-flex min-h-11 items-center justify-center gap-3 border border-blue bg-blue px-6 text-sm font-semibold text-white hover:bg-blue-hover"
          >
            {t.system.tryAgain} <ArrowIcon />
          </button>
          <Link
            to={homeTo}
            className="btn-lift inline-flex min-h-11 items-center justify-center gap-3 border border-line bg-white px-6 text-sm font-semibold text-navy hover:border-navy"
          >
            {t.system.returnHome} <ArrowIcon />
          </Link>
        </div>
      </div>
    </section>
  )
}
