import Form from "next/form";
import Link from "next/link";
import { sortOptions, type VideoListParams } from "@/lib/video-list-params";
import { buttonClass } from "../styles";

const fieldClass = "rounded border px-2 py-1";

export function FilterForm({
  params,
  tagNames,
}: {
  params: VideoListParams;
  tagNames: string[];
}) {
  return (
    <Form
      action="/videos"
      // Reset the inputs when the URL changes, for example with "Clear".
      key={JSON.stringify(params)}
      className="flex flex-col gap-4 rounded border p-4"
    >
      <div className="flex flex-wrap gap-4">
        <label className="flex flex-col gap-1">
          Created from
          <input
            type="date"
            name="from"
            defaultValue={params.from}
            className={fieldClass}
          />
        </label>
        <label className="flex flex-col gap-1">
          Created to
          <input
            type="date"
            name="to"
            defaultValue={params.to}
            className={fieldClass}
          />
        </label>
        <label className="flex flex-col gap-1">
          Sort by
          <select
            name="sort"
            defaultValue={params.sort}
            className={fieldClass}
          >
            {Object.entries(sortOptions).map(([value, label]) => (
              <option key={value} value={value}>
                {label}
              </option>
            ))}
          </select>
        </label>
      </div>
      {tagNames.length > 0 && (
        <fieldset className="flex flex-wrap gap-x-4 gap-y-2">
          <legend className="mb-1">Tags (match any)</legend>
          {tagNames.map((name) => (
            <label key={name} className="flex items-center gap-1">
              <input
                type="checkbox"
                name="tag"
                value={name}
                defaultChecked={params.tags.includes(name)}
              />
              {name}
            </label>
          ))}
        </fieldset>
      )}
      <div className="flex items-center gap-4">
        <button className={buttonClass}>Apply</button>
        <Link href="/videos" className="underline">
          Clear
        </Link>
      </div>
    </Form>
  );
}
