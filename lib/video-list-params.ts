export const sortOptions = {
  "created-desc": "Created (newest first)",
  "created-asc": "Created (oldest first)",
  "updated-desc": "Updated (newest first)",
  "updated-asc": "Updated (oldest first)",
  "tag-asc": "Tag (A to Z)",
  "tag-desc": "Tag (Z to A)",
};

export type VideoSort = keyof typeof sortOptions;

export type VideoListParams = {
  from?: string;
  to?: string;
  tags: string[];
  sort: VideoSort;
  page: number;
};

type SearchParams = Record<string, string | string[] | undefined>;

// Invalid values are ignored so that a hand-edited URL still shows a list.
export function parseVideoListParams(params: SearchParams): VideoListParams {
  const sort = first(params.sort);
  const page = Number(first(params.page));

  return {
    from: parseDate(first(params.from)),
    to: parseDate(first(params.to)),
    tags: [params.tag ?? []].flat().filter(Boolean),
    sort: sort && Object.hasOwn(sortOptions, sort)
      ? (sort as VideoSort)
      : "created-desc",
    page: Number.isSafeInteger(page) && page > 0 ? page : 1,
  };
}

export function videoListHref({ from, to, tags, sort, page }: VideoListParams) {
  const query = new URLSearchParams();
  if (from) query.set("from", from);
  if (to) query.set("to", to);
  for (const tag of tags) query.append("tag", tag);
  query.set("sort", sort);
  query.set("page", String(page));
  return `/videos?${query}`;
}

function first(value: string | string[] | undefined) {
  return Array.isArray(value) ? value[0] : value;
}

function parseDate(value: string | undefined) {
  if (!value || !/^[1-9]\d{3}-\d{2}-\d{2}$/.test(value)) return undefined;
  const date = new Date(`${value}T00:00:00Z`);
  // Reject dates that do not exist, such as February 30.
  return !Number.isNaN(date.getTime()) && date.toISOString().startsWith(value)
    ? value
    : undefined;
}
