type Props = {
  visible: boolean
}

export function OverLimitBanner({ visible }: Props) {
  if (!visible) return null

  return (
    <p className="over-banner" role="status">
      Bugünkü hakkını aştın
    </p>
  )
}
