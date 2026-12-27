create or replace view public.library with(security_invoker=true) as
select i.owner_id,i.id item_id,i.external_id id,i.inventory "inventoryNumber",i.shelf "shelfPosition",i.format,i.notes,i.printed "coverTitle",a.credit artist,ar.sort_name "sortArtist",a.title album,a.year "releaseYear",r.year "editionYear",a.genre,i.created_at added,im.raw->'photo' photo,im.raw->'position' position,im.raw->>'sourceFile' "sourceFile",
jsonb_strip_nulls(jsonb_build_object('Sello',r.label,'Catálogo',r.catalog,'País',r.country,'Código de barras',r.barcode,'Velocidad',r.speed,'Color',r.color,'Discos',r.discs,'Estado',i.condition)) details,r.tracks,m.candidates,m.selected,m.locked,m.status,i.updated_at version
from items i join albums a on i.album_id=a.id join credits c on c.album_id=a.id and c.ordinal=1 join artists ar on ar.id=c.artist_id
left join releases r on i.release_id=r.id left join imports im on im.item_id=i.id left join matches m on m.item_id=i.id;

create function public.save_record(record_id text, expected_version timestamptz, entry jsonb)
returns text
language plpgsql security definer set search_path = ''
as $$
declare
  owner uuid := auth.uid();
  existing public.items%rowtype;
  album_key uuid;
  artist_key uuid;
  release_key uuid;
  external_key text;
  position int := (entry->>'shelfPosition')::int;
  last_position int;
  next_inventory int;
  original_year int := (entry->>'releaseYear')::int;
  edition_year int := (entry->>'editionYear')::int;
  artist_name text := btrim(entry->>'artist');
  album_title text := btrim(entry->>'album');
  printed_title text := btrim(entry->>'coverTitle');
  record_format text := btrim(entry->>'format');
  record_notes text := nullif(btrim(entry->>'notes'), '');
begin
  if owner is null then raise exception using errcode = '42501'; end if;
  if coalesce(length(artist_name),0) not between 1 and 200
    or coalesce(length(album_title),0) not between 1 and 250
    or coalesce(length(printed_title),0) not between 1 and 250
    or coalesce(length(record_format),0) not between 1 and 50
    or length(record_notes)>4000
    or original_year not between 1850 and 2100
    or edition_year not between 1850 and 2100
  then raise exception using errcode = '22023'; end if;

  -- Also serializes inserts with the seed importer for this owner.
  perform id from auth.users where id = owner for update;
  insert into public.profiles(owner_id) values(owner) on conflict do nothing;
  if record_id is not null then
    select * into existing from public.items where owner_id = owner and external_id = record_id;
    if not found then raise exception using errcode = 'P0002'; end if;
    if existing.updated_at is distinct from expected_version then
      raise exception using errcode = '40001';
    end if;
  end if;

  select coalesce(max(shelf),0),coalesce(max(inventory),0)+1 into last_position,next_inventory
  from public.items where owner_id = owner;
  position := coalesce(position, existing.shelf, last_position + 1);
  if position not between 1 and last_position + (record_id is null)::int then
    raise exception using errcode = '22023';
  end if;

  if not coalesce((entry->>'allowDuplicate')::boolean,false)
    and exists(
      select 1 from public.items i join public.albums a on a.id=i.album_id
      where i.owner_id=owner and lower(a.credit)=lower(artist_name) and lower(a.title)=lower(album_title)
        and (record_id is null or (i.id<>existing.id and a.id<>existing.album_id))
    )
  then raise exception using errcode = 'P2001'; end if;

  insert into public.artists(owner_id,name,sort_name) values(owner,artist_name,regexp_replace(artist_name,'^The ','','i'))
  on conflict(owner_id,name) do nothing;
  select id into artist_key from public.artists where owner_id=owner and name=artist_name;
  insert into public.albums(owner_id,credit,title,year) values(owner,artist_name,album_title,original_year)
  on conflict(owner_id,credit,title) do nothing;
  select id into album_key from public.albums where owner_id=owner and credit=artist_name and title=album_title;
  if existing.album_id=album_key then
    update public.albums set year=original_year where id=album_key and year is distinct from original_year;
  end if;
  insert into public.credits(owner_id,album_id,artist_id,ordinal) values(owner,album_key,artist_key,1)
  on conflict(owner_id,album_id,ordinal) do nothing;

  if existing.release_id is not null then
    select id into release_key from public.releases where id=existing.release_id and album_id=album_key and year is not distinct from edition_year;
    if release_key is null then
      insert into public.releases(owner_id,album_id,year,label,catalog,country,barcode,speed,color,discs,tracks)
      select owner,album_key,edition_year,label,catalog,country,barcode,speed,color,discs,tracks
      from public.releases where id=existing.release_id and owner_id=owner returning id into release_key;
    end if;
  elsif edition_year is not null then
    insert into public.releases(owner_id,album_id,year) values(owner,album_key,edition_year) returning id into release_key;
  end if;

  set constraints public.items_owner_id_shelf_key deferred;
  if record_id is null then
    update public.items set shelf=shelf+1 where owner_id=owner and shelf>=position;
    external_key := 'vinyl-' || gen_random_uuid()::text;
    insert into public.items(owner_id,external_id,album_id,release_id,inventory,shelf,printed,notes,format)
    values(owner,external_key,album_key,release_key,next_inventory,position,printed_title,record_notes,record_format);
  else
    if position<existing.shelf then
      update public.items set shelf=shelf+1 where owner_id=owner and shelf>=position and shelf<existing.shelf;
    elsif position>existing.shelf then
      update public.items set shelf=shelf-1 where owner_id=owner and shelf>existing.shelf and shelf<=position;
    end if;
    update public.items set album_id=album_key,release_id=release_key,shelf=position,printed=printed_title,
      notes=record_notes,format=record_format where id=existing.id and owner_id=owner;
    external_key := record_id;
  end if;
  set constraints public.items_owner_id_shelf_key immediate;
  return external_key;
end;
$$;

revoke all on function public.save_record(text,timestamptz,jsonb) from public, anon;
grant execute on function public.save_record(text,timestamptz,jsonb) to authenticated;
