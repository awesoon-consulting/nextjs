export type SiteLegalSection = {
  id: string
  h: string
  p?: string[]
  list?: string[]
  table?: { head: string[]; rows: string[][] }
  after?: string[]
  manageButton?: string
}

export type SiteLegalDoc = {
  title: string
  updated: string
  lead: string
  sections: SiteLegalSection[]
}

export type SiteLegalSet = {
  privacy: SiteLegalDoc
  terms: SiteLegalDoc
  cookies: SiteLegalDoc
}
