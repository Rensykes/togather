-- To Gather: archivio delle birre. Da incollare nel SQL Editor di Supabase ed eseguire una volta.
-- Si può rieseguire senza danni: non cancella e non sovrascrive le birre già presenti.

create table if not exists public.birre (
  id text primary key default gen_random_uuid()::text,
  nome text not null check (char_length(nome) between 1 and 28),
  birrificio text not null default '' check (char_length(birrificio) <= 28),
  prezzo numeric(6,2) not null check (prezzo > 0 and prezzo < 1000),
  formato text not null default 'l44' check (formato in ('b33','l33','l44')),
  etichetta text not null default 'colori' check (etichetta in ('colori','foto','casa')),
  fondo text not null default '#1f6f73' check (fondo ~ '^#[0-9a-fA-F]{6}$'),
  testo text not null default '#f7d9b8' check (testo ~ '^#[0-9a-fA-F]{6}$'),
  colore text not null default 'dorata' check (colore in ('paglierino','dorata','ambrata','rossa','scura')),
  frase text not null default '' check (char_length(frase) <= 90),
  dischi jsonb not null default '[]' check (jsonb_typeof(dischi) = 'array'),
  ritaglio jsonb not null default '[0,0,1,1]' check (jsonb_typeof(ritaglio) = 'array'),
  foto text,
  disponibile boolean not null default true,
  ordine integer not null default 0
);

-- Chi può modificare le birre. Si riempie con 2-gestori.sql.
create table if not exists public.gestori (
  utente uuid primary key references auth.users(id) on delete cascade
);

-- Permessi: tutti leggono le birre, solo chi ha fatto accesso può provare a scrivere...
revoke all on public.birre, public.gestori from anon, authenticated;
grant select on public.birre to anon, authenticated;
grant insert, update, delete on public.birre to authenticated;
grant select on public.gestori to authenticated;

-- ...e queste regole lasciano passare soltanto i gestori.
alter table public.birre enable row level security;
alter table public.gestori enable row level security;

drop policy if exists "ognuno vede se stesso" on public.gestori;
create policy "ognuno vede se stesso" on public.gestori for select to authenticated
  using (utente = (select auth.uid()));

drop policy if exists "tutti leggono" on public.birre;
create policy "tutti leggono" on public.birre for select to anon, authenticated using (true);
drop policy if exists "i gestori aggiungono" on public.birre;
create policy "i gestori aggiungono" on public.birre for insert to authenticated
  with check (exists (select 1 from public.gestori where utente = (select auth.uid())));
drop policy if exists "i gestori modificano" on public.birre;
create policy "i gestori modificano" on public.birre for update to authenticated
  using (exists (select 1 from public.gestori where utente = (select auth.uid())))
  with check (exists (select 1 from public.gestori where utente = (select auth.uid())));
drop policy if exists "i gestori eliminano" on public.birre;
create policy "i gestori eliminano" on public.birre for delete to authenticated
  using (exists (select 1 from public.gestori where utente = (select auth.uid())));

-- Foto delle etichette: visibili a tutti, caricabili solo dai gestori, solo JPG fino a 5 MB.
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('etichette', 'etichette', true, 5242880, array['image/jpeg'])
on conflict (id) do update set public = excluded.public, file_size_limit = excluded.file_size_limit, allowed_mime_types = excluded.allowed_mime_types;

drop policy if exists "etichette: i gestori vedono" on storage.objects;
create policy "etichette: i gestori vedono" on storage.objects for select to authenticated
  using (bucket_id = 'etichette' and exists (select 1 from public.gestori where utente = (select auth.uid())));
drop policy if exists "etichette: i gestori caricano" on storage.objects;
create policy "etichette: i gestori caricano" on storage.objects for insert to authenticated
  with check (bucket_id = 'etichette' and exists (select 1 from public.gestori where utente = (select auth.uid())));
drop policy if exists "etichette: i gestori eliminano" on storage.objects;
create policy "etichette: i gestori eliminano" on storage.objects for delete to authenticated
  using (bucket_id = 'etichette' and exists (select 1 from public.gestori where utente = (select auth.uid())));

-- Le cinque birre del prototipo. Prezzi, frasi e abbinamenti sono di esempio: correggeteli dal pannello.
insert into public.birre (id, nome, birrificio, prezzo, formato, etichetta, fondo, testo, colore, frase, dischi, ordine) values
 ('b0','Loop','To Gather',5,'b33','casa','#ddd6dc','#382f31','ambrata','La birra della casa. In etichetta c’è lui, l’uomo disco.','["d0","d4"]',0),
 ('b1','No Autotune','Boia Brewing',6,'l44','colori','#1d1a1b','#e2483a','dorata','Per chi le note le vuole vere, anche quelle storte.','["d2","d6"]',1),
 ('b2','Palm Sugar','LZO birrificio',6,'l44','colori','#1f6f73','#f7d9b8','ambrata','Da bere con calma, mentre il lato B finisce.','["d3","d8"]',2),
 ('b3','Rude Elf','Clandestin Beer',7,'l44','colori','#b3202a','#fff4dc','rossa','Quella delle feste. Non chiedere troppo.','["d1","d5"]',3),
 ('b4','Maracaibu','Godog',6,'l44','colori','#eda42a','#23402c','paglierino','Caldo fuori, fresco nel bicchiere.','["d7","d9"]',4)
on conflict (id) do nothing;
