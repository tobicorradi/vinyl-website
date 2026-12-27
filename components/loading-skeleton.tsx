import { Disc3, LibraryBig } from "lucide-react";
import type { ReactNode } from "react";

export function LoadingShell({
  label,
  children,
}: {
  label: string;
  children: ReactNode;
}) {
  return (
    <div className="shell light loading-shell">
      <span className="sr-only" role="status">
        {label}
      </span>
      <div aria-hidden="true">
        <nav className="loading-nav">
          <span className="logo">
            <Disc3 />
            33⅓
          </span>
          <span className="navlink">
            <LibraryBig />
            Colección
          </span>
          <span className="spacer" />
          <span className="skeleton-line loading-nav-action" />
          <span className="skeleton-line loading-nav-action" />
        </nav>
        <main aria-busy="true">{children}</main>
      </div>
    </div>
  );
}

export function CollectionSkeleton() {
  return (
    <LoadingShell label="Cargando la colección">
      <header>
        <div className="heading">
          <h1>Mi colección</h1>
          <span className="skeleton-line loading-count" />
        </div>
        <div className="search loading-search">
          <span className="skeleton-line loading-search-line" />
        </div>
      </header>
      <div className="tools loading-tools">
        <span className="skeleton-line loading-add" />
        <span className="skeleton-line loading-filters" />
        <span className="skeleton-line loading-sort desktop" />
        <span className="spacer" />
        <span className="skeleton-line loading-view" />
      </div>
      <div className="shelves">
        {Array.from({ length: 14 }, (_, index) => (
          <div className="entry loading-record" key={index}>
            <div className="cover skeleton-line" />
            <span className="skeleton-line loading-title" />
            <span className="skeleton-line loading-position" />
            <span className="skeleton-line loading-artist" />
          </div>
        ))}
      </div>
    </LoadingShell>
  );
}

export function RecordSkeleton() {
  return (
    <LoadingShell label="Cargando la ficha del disco">
      <div className="back loading-back">
        <span className="skeleton-line" />
      </div>
      <div className="detail loading-detail">
        <div>
          <div className="cover skeleton-line" />
        </div>
        <div className="loading-details">
          <span className="skeleton-line loading-detail-tag" />
          <span className="skeleton-line loading-detail-title" />
          <span className="skeleton-line loading-detail-artist" />
          <span className="skeleton-line loading-detail-metadata" />
          <div className="loading-detail-notes">
            <span className="skeleton-line" />
            <span className="skeleton-line" />
          </div>
        </div>
      </div>
    </LoadingShell>
  );
}
