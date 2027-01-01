export function TagList({ tags }: { tags: string[] }) {
  if (tags.length === 0) return null;

  return (
    <ul aria-label="Tags" className="flex flex-wrap gap-2 text-sm">
      {tags.map((tag) => (
        <li key={tag} className="rounded bg-gray-200 px-2 py-0.5 text-gray-900">
          {tag}
        </li>
      ))}
    </ul>
  );
}
