function escapeHtml(value: string) {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

/** Renders admin details with **bold**, *italic*, and line breaks. HTML is escaped first. */
export function formatDetailsHtml(text: string) {
  const escaped = escapeHtml(text);
  return escaped
    .replace(/\*\*([^*]+)\*\*/g, "<strong>$1</strong>")
    .replace(/\*([^*]+)\*/g, "<em>$1</em>")
    .replace(/\n/g, "<br />");
}

export function FormattedDetails({ text }: { text: string }) {
  return (
    <p
      className="mt-3 text-sm leading-7 text-neutral-700 [&_em]:italic [&_strong]:font-semibold"
      dangerouslySetInnerHTML={{ __html: formatDetailsHtml(text) }}
    />
  );
}
