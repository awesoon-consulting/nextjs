import { siteConfig } from '@/src/config/site'

export type LeadEnv = {
  resendKey: string | null
  alertTo: string | null
  alertFrom: string
  noteFrom: string
  replyTo: string
  secret: string | null
  siteUrl: string
  senderAddress: string
}

export function readLeadEnv(): LeadEnv {
  const secret = process.env.LEAD_ACTION_SECRET ?? ''
  return {
    resendKey: process.env.RESEND_API_KEY || null,
    alertTo: process.env.LEAD_ALERT_TO || null,
    alertFrom: process.env.LEAD_ALERT_FROM || 'Awesoon leads <leads@awesoontechnologies.com>',
    noteFrom: process.env.LEAD_NOTE_FROM || `Ray Rasouli <${siteConfig.contact.email}>`,
    replyTo: siteConfig.contact.email,
    secret: secret.length >= 32 ? secret : null,
    siteUrl: (process.env.NEXT_PUBLIC_SITE_URL || siteConfig.url).replace(/\/$/, ''),
    senderAddress: siteConfig.contact.address,
  }
}
