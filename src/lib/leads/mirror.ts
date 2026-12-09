import { appendLeadRow, type LeadFormData } from '@/src/lib/sheets'

export async function mirrorLeadToSheet(data: LeadFormData) {
  if (process.env.LEADS_SHEET_MIRROR !== 'true') return
  const { GOOGLE_SHEETS_CLIENT_EMAIL, GOOGLE_SHEETS_PRIVATE_KEY, GOOGLE_SHEETS_SPREADSHEET_ID } = process.env
  if (!GOOGLE_SHEETS_CLIENT_EMAIL || !GOOGLE_SHEETS_PRIVATE_KEY || !GOOGLE_SHEETS_SPREADSHEET_ID) return
  await appendLeadRow(data)
}
