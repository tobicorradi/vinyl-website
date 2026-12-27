"use client";
import Link from "next/link";
import {
  useEffect,
  useState,
  useRef,
  useTransition,
  type CSSProperties,
} from "react";
import {
  ArrowLeft,
  Plus,
  Pencil,
  ArrowUpDown,
  ChevronDown,
  ChevronRight,
  Disc3,
  Grid2X2,
  LibraryBig,
  List,
  LockKeyhole,
  LogOut,
  Moon,
  Search,
  SlidersHorizontal,
  Sun,
  X,
  Square,
  DiscAlbum,
} from "lucide-react";
import * as Dialog from "./ui/dialog";
import { motion, MotionConfig } from "motion/react";
import {
  art,
  compare,
  decade,
  empty,
  filter,
  matchingTracks,
  genre,
  initial,
  orders,
  type Item,
  type View,
} from "../lib/model";
import { TrackList } from "./track-list";
import { Cover, palette } from "./cover";
import { logout, review } from "../app/actions";
const number = (x: Item) => String(x.shelfPosition).padStart(3, "0");
function Source({ x }: { x: Item }) {
  const c = art(x);
  const host = c ? new URL(c.source).hostname.replace(/^www\./, "") : "";
  return c ? (
    <a className="source" href={c.source} target="_blank" rel="noreferrer">
      {c.key.startsWith("d")
        ? "Data provided by Discogs."
        : host === "musicbrainz.org"
          ? "MusicBrainz · Cover Art Archive"
          : "Tapa de " + (host === "deezer.com" ? "Deezer" : host)}
    </a>
  ) : null;
}
function Review({ x }: { x: Item }) {
  const [message, setMessage] = useState(""),
    [busy, start] = useTransition();
  function run(action: string) {
    start(async () => {
      try {
        setMessage((await review(x.id, action)) || "Listo.");
      } catch {
        setMessage("No se pudo guardar. Volvé a intentar.");
      }
    });
  }
  return (
    <section className="review">
      <h2>Revisar tapa</h2>
      <fieldset disabled={busy}>
        <div className="flex gap-2 flex-wrap">
          {!x.locked &&
            (x.status === "manual" ? (
              <button onClick={() => run("clear")}>Quitar selección</button>
            ) : (
              <button onClick={() => run("retry")}>
                {x.status ? "Volver a buscar" : "Buscar tapas"}
              </button>
            ))}
          {x.status && (
            <button onClick={() => run(x.locked ? "unlock" : "lock")}>
              {x.locked ? "Desbloquear" : "Bloquear cambios"}
            </button>
          )}
        </div>
        {x.status === "failed" && (
          <p>No se pudo completar la búsqueda. Volvé a intentar.</p>
        )}
        {x.selected && !art(x) && (
          <p>
            La tapa venció. Para renovarla, desbloqueá los cambios si hace
            falta, quitá la selección y volvé a buscar.
          </p>
        )}
        {x.status === "empty" && <p>No encontramos coincidencias.</p>}
        {x.status === "review" && (
          <p>Elegí la tapa que corresponde a tu ejemplar.</p>
        )}
        {x.candidates?.map((c) => (
          <div key={c.key} className="candidate">
            <Cover x={{ ...x, selected: c.key }} />
            <div>
              {c.title} · {c.key.slice(1, 9)}
              <p>
                {c.confidence}% · {c.evidence.join(", ") || "Sin confirmar"}
              </p>
              <Source x={{ ...x, selected: c.key }} />
            </div>
            <button
              disabled={x.locked || c.key === x.selected}
              onClick={() => run(c.key)}
            >
              {c.key === x.selected ? "Elegida" : "Elegir"}
            </button>
          </div>
        ))}
      </fieldset>
      <p role="status">{busy ? "Buscando y guardando…" : message}</p>
    </section>
  );
}
function Details({
  x,
  rows,
  local,
}: {
  x: Item;
  rows: Item[];
  local: boolean;
}) {
  const i = rows.indexOf(x);
  const related = rows.filter((y) => x.artist === y.artist && x !== y);
  return (
    <motion.article
      initial={{ opacity: 0.65 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.16 }}
    >
      <Link prefetch={false} className="back" href="/">
        <ArrowLeft /> Volver a la colección
      </Link>
      {!local && (
        <Link className="control edit-record" href={`/disco/${x.id}/editar`}>
          <Pencil /> Editar disco
        </Link>
      )}
      <div
        className="detail"
        style={{ "--tint": palette(x)[2] } as CSSProperties}
      >
        <div>
          <Cover x={x} large />
          <p className="caption">
            {art(x)?.image
              ? "Tapa de referencia · edición sin verificar"
              : "Diseño provisional · sin tapa confirmada"}
          </p>
          <Source x={x} />
        </div>
        <div className="info">
          <span className="tag">
            <LibraryBig /> Estante {number(x)}
          </span>
          <h1>{x.coverTitle}</h1>
          <h2>{x.artist}</h2>
          <p>
            {x.releaseYear ?? "Año sin confirmar"} ·{" "}
            {x.format === "Vinyl" ? "Vinilo" : x.format} ·{" "}
            {x.editionYear
              ? "Edición " + x.editionYear
              : "Edición sin confirmar"}
          </p>
          {x.album !== x.coverTitle && <p>Título original · {x.album}</p>}
          {genre(x) !== "Sin género" && <p>{genre(x)}</p>}
          {x.notes && <blockquote>{x.notes}</blockquote>}
          {Object.entries(x.details || {}).map(([k, v]) => (
            <p key={k}>
              {k} · {v}
            </p>
          ))}
          <TrackList record={x} />
          <h3>En el estante</h3>
          {[rows[i - 1], rows[i + 1]].map(
            (y) =>
              y && (
                <a key={y.id} className="neighbor" href={"/disco/" + y.id}>
                  <Cover x={y} />
                  <span>{number(y)}</span>
                  <div>
                    {y.coverTitle}
                    <p>{y.artist}</p>
                  </div>
                  <ChevronRight />
                </a>
              ),
          )}
          <details>
            <summary>Datos de inventario</summary>
            <p>
              Inventario {x.inventoryNumber} · {x.id}
            </p>
            {x.photo && (
              <p>
                Foto {x.photo} · Posición {x.position} ·{" "}
                {x.sourceFile ?? "Sin nombre de archivo"}
              </p>
            )}
          </details>
          {!local && <Review x={x} />}
        </div>
      </div>
      {!!related.length && (
        <>
          <h2 className="my-6">Más de {x.artist}</h2>
          <div className="shelves">
            {related.map((y) => (
              <Card key={y.id} x={y} rows={rows} />
            ))}
          </div>
        </>
      )}
    </motion.article>
  );
}
function Card({
  x,
  rows,
  remember,
  query = "",
}: {
  x: Item;
  rows: Item[];
  remember?: () => void;
  query?: string;
}) {
  const songMatches = query ? matchingTracks(x, query) : [];
  const group = rows.filter(
    (y) => y.artist === x.artist && y.album === x.album,
  );
  return (
    <div className="record">
      <a id={x.id} className="entry" href={"/disco/" + x.id} onClick={remember}>
        <Cover x={x} />
        <span className="position" aria-label={"Estante " + x.shelfPosition}>
          {number(x)}
        </span>
        <div className="title">
          {x.coverTitle}
          {group.length > 1 && (
            <small>
              {x.notes?.split(" · ")[0] || "Copia " + (group.indexOf(x) + 1)}
            </small>
          )}
        </div>
        <span className="artist">{x.artist}</span>
        {songMatches.length > 0 && (
          <small className="track-match">
            <span>Canción{songMatches.length === 1 ? "" : "es"} · </span>
            {songMatches.slice(0, 2).join(" · ")}
            {songMatches.length > 2 && ` · +${songMatches.length - 2}`}
          </small>
        )}
        <span className="year">{x.releaseYear ?? "Sin confirmar"}</span>
      </a>
      {!x.selected?.startsWith("preview-") && <Source x={x} />}
    </div>
  );
}
export function Collection({
  rows,
  id,
  owner,
}: {
  rows: Item[];
  id?: string;
  owner: string;
}) {
  const [v, set] = useState(initial),
    search = useRef<HTMLInputElement>(null);
  const key = "33/" + owner,
    local = owner === "local" || owner === "snapshot";
  function update(change: Partial<View>) {
    const next = { ...v, ...change };
    set(next);
    try {
      const { size, list, light, sort } = next;
      localStorage.setItem(
        key,
        JSON.stringify({ size, list, light, sort, themeVersion: 2 }),
      );
      sessionStorage.setItem(key, JSON.stringify({ ...next, themeVersion: 2 }));
    } catch {
      /* in-memory preferences */
    }
  }
  useEffect(() => {
    let saved = initial;
    try {
      const stored = JSON.parse(
        sessionStorage.getItem(key) || localStorage.getItem(key) || "{}",
      );
      saved = {
        ...initial,
        ...stored,
        light: stored.themeVersion === 2 ? stored.light : true,
      };
    } catch {}
    const frame = requestAnimationFrame(() => set(saved));
    function shortcut(e: KeyboardEvent) {
      if (
        e.key === "/" &&
        search.current &&
        document.activeElement !== search.current &&
        !document.querySelector("[role=dialog]")
      ) {
        e.preventDefault();
        search.current.focus();
      }
    }
    window.addEventListener("keydown", shortcut);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("keydown", shortcut);
    };
  }, [key]);
  useEffect(() => {
    if (id || v === initial) return;
    try {
      const saved = sessionStorage.getItem(key + "-focus");
      if (saved) {
        sessionStorage.removeItem(key + "-focus");
        const [name, y] = JSON.parse(saved);
        window.scrollTo(0, y);
        document.getElementById(name)?.focus({ preventScroll: true });
      }
    } catch {
      /* Storage can be disabled by the browser. */
    }
  }, [id, key, v]);
  const shown = filter(rows, v),
    count = Object.keys(empty).filter((k) => v[k as keyof typeof empty]).length;
  const sort = (
    <label className="control sort">
      <ArrowUpDown />
      {v.sort === "Estante" ? "Orden de estante" : v.sort}
      <ChevronDown />
      <select
        aria-label="Ordenar por"
        value={v.sort}
        onChange={(e) => update({ sort: e.target.value })}
      >
        {orders.map((t) => (
          <option key={t}>{t}</option>
        ))}
      </select>
    </label>
  );
  const size = (
    <label className="size">
      <Square size={13} />
      <input
        aria-label="Tamaño de tapas"
        type="range"
        min={150}
        max={290}
        step={5}
        value={v.size}
        onChange={(e) => update({ size: +e.target.value })}
      />
      <Square size={19} />
    </label>
  );
  const chosen = rows.find((x) => x.id === id);
  return (
    <MotionConfig reducedMotion="user">
      <div
        className={"shell" + (v.light ? " light" : "")}
        style={
          {
            "--size": v.size + "px",
            "--phone": v.size >= 260 ? 1 : 2,
          } as CSSProperties
        }
      >
        <nav>
          <Link prefetch={false} className="logo" href="/">
            <Disc3 />
            33⅓
          </Link>
          <Link prefetch={false} href="/" className="navlink">
            <LibraryBig />
            Colección
          </Link>
          <div className="spacer" />
          {local && (
            <span className="readonly">
              <LockKeyhole />
              Solo lectura
            </span>
          )}
          {owner !== "local" && (
            <form action={logout}>
              <button title="Cerrar sesión" aria-label="Cerrar sesión">
                <LogOut />
              </button>
            </form>
          )}
          <button
            className="theme"
            aria-label={v.light ? "Modo oscuro" : "Modo claro"}
            onClick={() => update({ light: !v.light })}
          >
            {v.light ? <Moon /> : <Sun />}
          </button>
        </nav>
        <main>
          {rows.some((x) =>
            x.candidates?.some((c) => c.key.startsWith("d")),
          ) && (
            <p className="mt-4">
              Esta aplicación usa la API de Discogs sin afiliación, patrocinio
              ni respaldo de Discogs. Discogs es una marca de Zink Media, LLC.
            </p>
          )}
          {chosen ? (
            <Details x={chosen} rows={rows} local={local} />
          ) : (
            <>
              <header>
                <div className="heading">
                  <h1>Mi colección</h1>
                  <span role="status" className="count">
                    {shown.length} {shown.length === 1 ? "disco" : "discos"}
                  </span>
                </div>
                <div className="search">
                  <Search />
                  <input
                    aria-label="Buscar"
                    ref={search}
                    value={v.q}
                    onChange={(e) => update({ q: e.target.value })}
                    onKeyDown={(e) => {
                      if (e.key === "Escape") update({ q: "" });
                    }}
                    placeholder="Buscá por disco, artista o canción"
                  />
                  {v.q ? (
                    <button
                      aria-label="Borrar búsqueda"
                      onClick={() => {
                        update({ q: "" });
                        search.current?.focus();
                      }}
                    >
                      <X />
                    </button>
                  ) : (
                    <kbd>/</kbd>
                  )}
                </div>
              </header>
              <div className="tools">
                {!local && (
                  <Link
                    className="primary control add-record"
                    href="/discos/nuevo"
                  >
                    <Plus /> Agregar disco
                  </Link>
                )}
                <Dialog.Root>
                  <Dialog.Trigger
                    className={"control" + (count ? " selected" : "")}
                  >
                    <SlidersHorizontal />
                    Filtros{count ? " · " + count : ""}
                  </Dialog.Trigger>
                  <Dialog.Content
                    className={"sheet" + (v.light ? " light" : "")}
                    aria-describedby={undefined}
                  >
                    <Dialog.Title>Filtros</Dialog.Title>
                    {Object.entries({
                      artist: "Artista",
                      decade: "Década",
                      genre: "Género",
                      missing: "Datos faltantes",
                    }).map(([name, label]) => {
                      const k = name as keyof typeof empty;
                      const values =
                        k === "missing"
                          ? [
                              "Sin tapa",
                              "Sin año",
                              "Sin año de edición",
                              "Para revisar",
                            ]
                          : [
                              ...new Set(
                                rows.map((x) =>
                                  k === "artist"
                                    ? x.artist
                                    : k === "decade"
                                      ? decade(x)
                                      : genre(x),
                                ),
                              ),
                            ].sort(compare);
                      return (
                        <label key={k}>
                          {label}
                          <select
                            value={v[k]}
                            onChange={(e) => update({ [k]: e.target.value })}
                          >
                            <option value="">Cualquiera</option>
                            {values.map((t) => (
                              <option key={t}>{t}</option>
                            ))}
                          </select>
                        </label>
                      );
                    })}
                    <div className="mobile">
                      Ordenar por{sort}
                      {!v.list && size}
                    </div>
                    <div className="flex justify-between mt-6">
                      <button onClick={() => update(empty)}>
                        Limpiar filtros
                      </button>
                      <Dialog.Close className="primary">
                        Ver resultados ({shown.length})
                      </Dialog.Close>
                    </div>
                  </Dialog.Content>
                </Dialog.Root>
                <div className="desktop">{sort}</div>
                {count > 0 && (
                  <button className="clear" onClick={() => update(empty)}>
                    Limpiar
                  </button>
                )}
                <div className="spacer" />
                {!v.list && <div className="desktop">{size}</div>}
                <div className="toggle">
                  {[Grid2X2, List].map((Icon, i) => (
                    <button
                      key={i}
                      aria-label={i ? "Lista" : "Grilla"}
                      aria-pressed={v.list === !!i}
                      onClick={() => update({ list: !!i })}
                    >
                      <Icon />
                    </button>
                  ))}
                </div>
              </div>
              {!shown.length ? (
                <div className="empty">
                  <DiscAlbum />
                  <h2>
                    {rows.length
                      ? "No encontramos discos"
                      : "Tu colección está vacía"}
                  </h2>
                  {!!rows.length && (
                    <button onClick={() => update({ ...empty, q: "" })}>
                      Borrá la búsqueda y los filtros
                    </button>
                  )}
                </div>
              ) : (
                <div className={v.list ? "listing" : "shelves"}>
                  {v.list && (
                    <div className="entry labels">
                      <span>Estante</span>
                      <span />
                      <span>Disco</span>
                      <span className="artist">Artista</span>
                      <span className="year">Año</span>
                    </div>
                  )}
                  {shown.map((x) => (
                    <Card
                      key={x.id}
                      rows={rows}
                      x={x}
                      query={v.q}
                      remember={() =>
                        sessionStorage.setItem(
                          key + "-focus",
                          JSON.stringify([x.id, window.scrollY]),
                        )
                      }
                    />
                  ))}
                </div>
              )}
            </>
          )}
        </main>
      </div>
    </MotionConfig>
  );
}
