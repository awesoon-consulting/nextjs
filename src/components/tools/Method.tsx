import { getMessages, getTranslations } from 'next-intl/server'

type Msgs = { tools: Record<'calc' | 'finder', { method: { steps: string[] } }> }

export default async function Method({ locale, tool, values }: { locale: string; tool: 'calc' | 'finder'; values?: Record<string, string> }) {
  const t = await getTranslations({ locale, namespace: `tools.${tool}.method` })
  const { steps } = ((await getMessages({ locale })) as unknown as Msgs).tools[tool].method
  const h2 = 'font-heading text-2xl font-bold tracking-tight text-white sm:text-3xl'
  const text = 'mt-4 text-lg leading-relaxed text-neutral-300'
  return (
    <section className="mx-auto max-w-3xl space-y-12 px-4 pb-20 sm:px-6">
      <div>
        <h2 className={h2}>{t('title')}</h2>
        <ol className="mt-4 list-decimal space-y-3 pl-6 text-lg leading-relaxed text-neutral-300 marker:text-[#7D9CCB]">
          {steps.map((s) => (
            <li key={s}>{s}</li>
          ))}
        </ol>
      </div>
      <div>
        <h2 className={h2}>{t('exTitle')}</h2>
        <p className={text}>{t('ex', values)}</p>
      </div>
      <div>
        <h2 className={h2}>{t('useTitle')}</h2>
        <p className={text}>{t('use')}</p>
      </div>
    </section>
  )
}
