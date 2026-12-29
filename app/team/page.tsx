import Image from 'next/image'

export default function TeamHome() {
  return (
    <main className="flex min-h-screen flex-col items-center justify-center gap-8 p-6">
      <Image src="/images/team/cube.png" alt="Awesoon" width={96} height={96} priority />
    </main>
  )
}
