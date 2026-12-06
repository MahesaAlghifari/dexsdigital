import { ArrowIcon } from './ArrowIcon'
import { Button } from './Button'

export function CtaSection({ title = 'Your next digital advantage starts here.' }: { title?: string }) {
  return (
    <section className="bg-soft py-16 md:py-24">
      <div className="shell flex flex-col items-start justify-between gap-10 lg:flex-row lg:items-end lg:gap-[70px]">
        <div>
          <p className="mb-6 text-xs font-semibold tracking-[0.15em] text-blue">LET'S WORK TOGETHER</p>
          <h2 className="max-w-[800px] text-[clamp(34px,5vw,68px)]">{title}</h2>
          <p className="mt-5 text-slate">Have a business challenge or a project in mind? Let's explore what's possible.</p>
        </div>
        <Button to="/contact" className="flex-none">
          Start a Project <ArrowIcon />
        </Button>
      </div>
    </section>
  )
}
