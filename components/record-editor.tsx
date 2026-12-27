"use client";

import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { useActionState, useState } from "react";
import { saveRecord } from "../app/save-record";
import type { Item } from "../lib/model";

export function RecordEditor({
  record,
  version,
  last,
}: {
  record?: Item;
  version?: string;
  last: number;
}) {
  const [state, submit, pending] = useActionState(
    saveRecord.bind(null, record?.id ?? null, version ?? null),
    {},
  );
  const [duplicate, setDuplicate] = useState(false);
  const [fields, setFields] = useState({
    artist: record?.artist ?? "",
    album: record?.album ?? "",
    coverTitle: record?.coverTitle ?? "",
    format: record?.format ?? "Vinyl",
    releaseYear: record?.releaseYear?.toString() ?? "",
    editionYear: record?.editionYear?.toString() ?? "",
    shelfPosition: record?.shelfPosition.toString() ?? "",
    notes: record?.notes ?? "",
  });
  function field(name: keyof typeof fields) {
    return {
      name,
      value: fields[name],
      onChange: (
        event: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>,
      ) => {
        const value = event.target.value;
        setFields((previous) => ({ ...previous, [name]: value }));
        if (name === "artist" || name === "album") setDuplicate(false);
      },
    };
  }
  const back = record ? "/disco/" + record.id : "/";
  return (
    <main className="editor">
      <Link className="back" href={back}>
        <ArrowLeft /> {record ? "Volver a la ficha" : "Volver a la colección"}
      </Link>
      <h1>{record ? "Editar disco" : "Agregar disco"}</h1>
      <form action={submit} className="editor-form">
        <fieldset disabled={pending}>
          <label>
            Artista
            <input required {...field("artist")} maxLength={200} />
          </label>
          <label>
            Álbum
            <input required {...field("album")} maxLength={250} />
          </label>
          <label>
            Título en tapa
            <input
              {...field("coverTitle")}
              maxLength={250}
              placeholder="Igual al título del álbum"
            />
          </label>
          <label>
            Formato
            <input required {...field("format")} maxLength={50} />
          </label>
          <label>
            Año del álbum
            <input
              {...field("releaseYear")}
              type="number"
              min={1850}
              max={2100}
            />
            {record && (
              <small>El año del álbum se comparte entre sus ejemplares.</small>
            )}
          </label>
          <label>
            Año de la edición
            <input
              {...field("editionYear")}
              type="number"
              min={1850}
              max={2100}
            />
          </label>
          <label>
            Posición en el estante
            <input
              {...field("shelfPosition")}
              type="number"
              min={1}
              max={last + (record ? 0 : 1)}
              placeholder="Al final"
            />
            <small>
              Si elegís una posición ocupada, se recorren los discos vecinos.
            </small>
          </label>
          <label className="editor-wide">
            Notas
            <textarea {...field("notes")} rows={4} maxLength={4000} />
          </label>
          {state.duplicate && (
            <label className="editor-confirm editor-wide">
              <input
                type="checkbox"
                name="allowDuplicate"
                checked={duplicate}
                onChange={(event) => setDuplicate(event.target.checked)}
              />{" "}
              Guardar otro ejemplar de este álbum
            </label>
          )}
        </fieldset>
        {state.error && (
          <p role="alert" className="editor-error">
            {state.error}
          </p>
        )}
        <div className="editor-actions">
          <Link href={back}>Cancelar</Link>
          <button className="primary" disabled={pending}>
            {pending ? "Guardando…" : "Guardar disco"}
          </button>
        </div>
      </form>
    </main>
  );
}
