import { ListMusic } from "lucide-react";
import { tracklistSourceName } from "../lib/tracklist";
import type { Item } from "../lib/model";

export function TrackList({ record }: { record: Item }) {
  const sides = Object.entries(record.tracks ?? {}).filter(
    ([, titles]) => titles.length,
  );
  const reference = sides.length ? null : record.reference_tracklist;
  const groups =
    reference?.groups ??
    sides.map(([side, titles]) => ({
      label: "Lado " + side,
      positions: titles.map((_, index) => side + (index + 1)),
      titles,
    }));
  const count = groups.reduce((total, group) => total + group.titles.length, 0);

  return (
    <section className="track-list" aria-labelledby="track-list-title">
      <h3 id="track-list-title">
        <ListMusic aria-hidden="true" /> Canciones
      </h3>
      {count ? (
        <>
          <p className="track-list-summary">
            {count} {count === 1 ? "canción" : "canciones"}
            {reference && " · Edición de referencia"}
          </p>
          {groups.map((group, index) => (
            <div className="track-group" key={index}>
              {group.label && <h4>{group.label}</h4>}
              <ol>
                {group.titles.map((title, index) => (
                  <li key={index}>
                    <span aria-hidden="true">{group.positions[index]}</span>
                    {title}
                  </li>
                ))}
              </ol>
            </div>
          ))}
          {reference && (
            <a
              className="source"
              href={reference.source}
              target="_blank"
              rel="noreferrer"
            >
              Ver edición en {tracklistSourceName(reference.source)}
            </a>
          )}
        </>
      ) : (
        <p>Todavía no hay un listado de canciones verificado.</p>
      )}
    </section>
  );
}
