type SocialMediaKey = keyof EnjuFolioSocialLinksConfig

interface SocialMediaDataItem {
  url: string | null | undefined
  Icon: React.ComponentType<{ size: number, className?: string }>
  label: string
}

type SocialData = Record<SocialMediaKey, SocialMediaDataItem>
