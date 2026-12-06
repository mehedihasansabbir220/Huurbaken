/** Inline JSON-LD; "<" is escaped so the data can never close the script tag. */
export function JsonLd({ data, id }: { data: object; id: string }) {
  return (
    <script
      type="application/ld+json"
      data-schema={id}
      dangerouslySetInnerHTML={{ __html: JSON.stringify(data).replace(/</g, '\\u003c') }}
    />
  );
}
