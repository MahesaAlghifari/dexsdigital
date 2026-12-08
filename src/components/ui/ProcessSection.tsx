import type { ProcessStep } from '@/types'
import { Reveal } from './Reveal'
import { SectionTitle } from './SectionTitle'

export function ProcessSection({ steps }: { steps: ProcessStep[] }) {
  const fiveCols = steps.length === 5
  return (
    <section className="shell py-20 lg:py-[130px]">
      <SectionTitle eyebrow="OUR PROCESS" title="A clear process. A better outcome." />
      <div
        className={`mt-12 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:mt-16 lg:gap-6 ${
          fiveCols ? 'lg:grid-cols-5' : 'lg:grid-cols-4'
        }`}
      >
        {steps.map((step, i) => (
          <Reveal
            key={step.title}
            delay={i * 75}
            className="rounded-none border border-line/50 bg-ice/75 p-7 transition duration-300 hover:-translate-y-1 hover:bg-soft/45 sm:p-8"
          >
            <span className="inline-flex h-11 w-11 items-center justify-center rounded-none bg-white font-display text-sm font-bold text-blue shadow-xs">
              {step.number}
            </span>
            <h3 className="mt-6 font-display text-xl font-bold text-navy sm:text-2xl">{step.title}.</h3>
            <p className="mt-3 text-sm leading-relaxed text-slate">{step.description}</p>
          </Reveal>
        ))}
      </div>
    </section>
  )
}
