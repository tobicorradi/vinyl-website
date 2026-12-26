create table profiles(owner_id uuid primary key references auth.users(id) on delete cascade);
create table preferences(owner_id uuid primary key references profiles on delete cascade, settings jsonb not null default '{}');
create table artists(id uuid primary key default gen_random_uuid(),owner_id uuid not null references profiles on delete cascade,name text not null,sort_name text not null,unique(owner_id,id),unique(owner_id,name));
create table albums(id uuid primary key default gen_random_uuid(),owner_id uuid not null references profiles on delete cascade,credit text not null,title text not null,year int,genre text,unique(owner_id,id),unique(owner_id,credit,title));
create table credits(id uuid primary key default gen_random_uuid(),owner_id uuid not null,album_id uuid not null,artist_id uuid not null,ordinal int not null check(ordinal>0),unique(owner_id,album_id,ordinal),
foreign key(owner_id,album_id) references albums(owner_id,id) on delete cascade,
foreign key(owner_id,artist_id) references artists(owner_id,id) on delete cascade);
create table releases(id uuid primary key default gen_random_uuid(),owner_id uuid not null,album_id uuid not null,year int,label text,catalog text,country text,barcode text,speed text,color text,discs int,tracks jsonb,
unique(owner_id,album_id,id),foreign key(owner_id,album_id) references albums(owner_id,id) on delete cascade);
create table items(id uuid primary key default gen_random_uuid(),owner_id uuid not null references profiles on delete cascade,external_id text not null,album_id uuid not null,release_id uuid,inventory int not null,shelf int not null check(shelf>0),printed text not null,notes text,format text not null,condition text,
unique(owner_id,id),unique(owner_id,external_id),unique(owner_id,shelf) deferrable initially immediate,unique(owner_id,inventory),
foreign key(owner_id,album_id) references albums(owner_id,id) on delete cascade,
foreign key(owner_id,album_id,release_id) references releases(owner_id,album_id,id));
create table imports(id uuid primary key default gen_random_uuid(),owner_id uuid not null,item_id uuid not null,raw jsonb not null,unique(owner_id,item_id),foreign key(owner_id,item_id) references items(owner_id,id) on delete cascade);
create table matches(id uuid primary key default gen_random_uuid(),owner_id uuid not null,item_id uuid not null,candidates jsonb not null default '[]',selected text,locked boolean not null default false,status text not null check(status in ('review','auto','manual','empty','failed')),unique(owner_id,item_id),foreign key(owner_id,item_id) references items(owner_id,id) on delete cascade);
create function touch_row() returns trigger language plpgsql set search_path='' as $$ begin new.updated_at=clock_timestamp(); return new; end $$;
do $$ declare t text; begin
foreach t in array array['profiles','preferences','artists','albums','credits','releases','items','imports','matches'] loop
execute format('alter table %I add created_at timestamptz not null default now(), add updated_at timestamptz not null default now(), enable row level security',t);
execute format('create trigger touch before update on %I for each row execute function touch_row()',t);
execute format('create policy own on %I for all to authenticated using(owner_id=(select auth.uid())) with check(owner_id=(select auth.uid()))',t);
execute format('revoke all on %I from anon,authenticated',t);
execute format('grant select on %I to authenticated',t);
end loop; end $$;
grant insert,update on preferences,matches to authenticated;
grant update(notes) on items to authenticated;
create view library with(security_invoker=true) as
select i.owner_id,i.id item_id,i.external_id id,i.inventory "inventoryNumber",i.shelf "shelfPosition",i.format,i.notes,i.printed "coverTitle",a.credit artist,ar.sort_name "sortArtist",a.title album,a.year "releaseYear",r.year "editionYear",a.genre,i.created_at added,im.raw->'photo' photo,im.raw->'position' position,im.raw->>'sourceFile' "sourceFile",
jsonb_strip_nulls(jsonb_build_object('Sello',r.label,'Catálogo',r.catalog,'País',r.country,'Código de barras',r.barcode,'Velocidad',r.speed,'Color',r.color,'Discos',r.discs,'Estado',i.condition)) details,r.tracks,m.candidates,m.selected,m.locked,m.status
from items i join albums a on i.album_id=a.id join credits c on c.album_id=a.id and c.ordinal=1 join artists ar on ar.id=c.artist_id
left join releases r on i.release_id=r.id left join imports im on im.item_id=i.id left join matches m on m.item_id=i.id;
revoke all on library from anon;
grant select on library to authenticated;
insert into storage.buckets(id,name,public) values('sleeves','sleeves',false);
create policy own_sleeves on storage.objects for all to authenticated using(bucket_id='sleeves' and (storage.foldername(name))[1]=auth.uid()::text) with check(bucket_id='sleeves' and (storage.foldername(name))[1]=auth.uid()::text);
