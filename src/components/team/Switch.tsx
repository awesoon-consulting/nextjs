'use client'

export default function Switch({ on, label, onChange, disabled }: { on: boolean; label: string; onChange: (on: boolean) => void; disabled?: boolean }) {
  return (
    <button type="button" role="switch" aria-checked={on} aria-label={label} disabled={disabled} onClick={() => onChange(!on)} className="h-12 w-[84px] shrink-0 cursor-pointer rounded-full outline-offset-4 focus-visible:outline-2 focus-visible:outline-[#7D9CCB] disabled:opacity-45">
      <span className={`flex h-12 w-[84px] rounded-full p-1.5 transition-colors motion-reduce:transition-none ${on ? 'justify-end bg-[#7D9CCB]' : 'justify-start bg-[#2B3445]'}`}>
        <span className={`size-9 rounded-full ${on ? 'bg-[#0A0A0A]' : 'bg-[#D4D4D4]'}`} />
      </span>
    </button>
  )
}
