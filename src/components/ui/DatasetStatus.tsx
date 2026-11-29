import PageContainer from './PageContainer'

export function LoadingState() {
  return (
    <PageContainer className="py-24">
      <p className="animate-pulse text-center text-xs uppercase tracking-widest text-ink-muted">
        Loading the archive…
      </p>
    </PageContainer>
  )
}

export function ErrorState({ message }: { message: string }) {
  return (
    <PageContainer className="py-24">
      <div className="mx-auto max-w-lg border border-line bg-white p-8 text-center">
        <p className="font-serif text-xl text-charcoal">
          The archive could not be loaded
        </p>
        <p className="mt-2 text-sm text-ink-secondary">{message}</p>
        <p className="mt-4 text-xs text-ink-muted">
          Reload the page to try again.
        </p>
      </div>
    </PageContainer>
  )
}
