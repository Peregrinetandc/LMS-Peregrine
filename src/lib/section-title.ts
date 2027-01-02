/**
 * Section titles are typed by instructors and some carry Markdown heading marks ("### MODULE 1").
 * They are shown as plain text, so strip the marks for display. Stored titles are never changed.
 */
export function cleanSectionTitle(title: string | null | undefined): string {
  return (title ?? '').replace(/^[\s#]+/, '').replace(/[\s#]+$/, '').trim()
}
