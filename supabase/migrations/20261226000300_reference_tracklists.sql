alter table public.albums add column reference_tracklist jsonb;

create or replace view public.library with(security_invoker=true) as
select i.owner_id,i.id item_id,i.external_id id,i.inventory "inventoryNumber",i.shelf "shelfPosition",i.format,i.notes,i.printed "coverTitle",a.credit artist,ar.sort_name "sortArtist",a.title album,a.year "releaseYear",r.year "editionYear",a.genre,i.created_at added,im.raw->'photo' photo,im.raw->'position' position,im.raw->>'sourceFile' "sourceFile",
jsonb_strip_nulls(jsonb_build_object('Sello',r.label,'Catálogo',r.catalog,'País',r.country,'Código de barras',r.barcode,'Velocidad',r.speed,'Color',r.color,'Discos',r.discs,'Estado',i.condition)) details,r.tracks,m.candidates,m.selected,m.locked,m.status,i.updated_at version,a.reference_tracklist
from items i join albums a on i.album_id=a.id join credits c on c.album_id=a.id and c.ordinal=1 join artists ar on ar.id=c.artist_id
left join releases r on i.release_id=r.id left join imports im on im.item_id=i.id left join matches m on m.item_id=i.id;
