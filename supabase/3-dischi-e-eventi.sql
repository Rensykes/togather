-- To Gather: dischi ed eventi. Da eseguire una volta nel SQL Editor, dopo 1-archivio.sql.
-- Si può rieseguire senza danni: non cancella e non sovrascrive quello che c'è già.

create table if not exists public.dischi (
  id text primary key default gen_random_uuid()::text,
  artista text not null check (char_length(artista) between 1 and 80),
  titolo text not null check (char_length(titolo) between 1 and 120),
  anno integer check (anno between 1900 and 2100),
  genere text not null default '' check (char_length(genere) <= 40),
  prezzo numeric(8,2) check (prezzo > 0 and prezzo < 10000),
  vasca boolean not null default false,
  disponibile boolean not null default true,
  fondo text not null default '#1f6f73' check (fondo ~ '^#[0-9a-fA-F]{6}$'),
  testo text not null default '#f7d9b8' check (testo ~ '^#[0-9a-fA-F]{6}$'),
  motivo smallint check (motivo between 0 and 20),
  foto text,
  creato timestamptz not null default now()
);
create index if not exists dischi_creato on public.dischi (creato desc, id);

create table if not exists public.eventi (
  id text primary key default gen_random_uuid()::text,
  titolo text not null check (char_length(titolo) between 1 and 60),
  data date not null,
  ora text check (ora ~ '^[0-2][0-9]:[0-5][0-9]$'),
  descrizione text not null default '' check (char_length(descrizione) <= 240),
  fondo text not null default '#cd1b0b' check (fondo ~ '^#[0-9a-fA-F]{6}$'),
  testo text not null default '#f4f1ea' check (testo ~ '^#[0-9a-fA-F]{6}$'),
  foto text,
  pubblicato boolean not null default true
);

revoke all on public.dischi, public.eventi from anon, authenticated;
grant select on public.dischi, public.eventi to anon, authenticated;
grant insert, update, delete on public.dischi, public.eventi to authenticated;
alter table public.dischi enable row level security;
alter table public.eventi enable row level security;

drop policy if exists "tutti leggono" on public.dischi;
create policy "tutti leggono" on public.dischi for select to anon, authenticated using (true);
drop policy if exists "i gestori aggiungono" on public.dischi;
create policy "i gestori aggiungono" on public.dischi for insert to authenticated
  with check (exists (select 1 from public.gestori where utente = (select auth.uid())));
drop policy if exists "i gestori modificano" on public.dischi;
create policy "i gestori modificano" on public.dischi for update to authenticated
  using (exists (select 1 from public.gestori where utente = (select auth.uid())))
  with check (exists (select 1 from public.gestori where utente = (select auth.uid())));
drop policy if exists "i gestori eliminano" on public.dischi;
create policy "i gestori eliminano" on public.dischi for delete to authenticated
  using (exists (select 1 from public.gestori where utente = (select auth.uid())));

-- Le bozze le vedono solo i gestori.
drop policy if exists "tutti leggono i pubblicati" on public.eventi;
create policy "tutti leggono i pubblicati" on public.eventi for select to anon using (pubblicato);
drop policy if exists "chi accede legge i pubblicati, i gestori tutto" on public.eventi;
create policy "chi accede legge i pubblicati, i gestori tutto" on public.eventi for select to authenticated
  using (pubblicato or exists (select 1 from public.gestori where utente = (select auth.uid())));
drop policy if exists "i gestori aggiungono" on public.eventi;
create policy "i gestori aggiungono" on public.eventi for insert to authenticated
  with check (exists (select 1 from public.gestori where utente = (select auth.uid())));
drop policy if exists "i gestori modificano" on public.eventi;
create policy "i gestori modificano" on public.eventi for update to authenticated
  using (exists (select 1 from public.gestori where utente = (select auth.uid())))
  with check (exists (select 1 from public.gestori where utente = (select auth.uid())));
drop policy if exists "i gestori eliminano" on public.eventi;
create policy "i gestori eliminano" on public.eventi for delete to authenticated
  using (exists (select 1 from public.gestori where utente = (select auth.uid())));

-- Copertine e locandine: visibili a tutti, caricabili solo dai gestori, solo JPG fino a 5 MB.
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types) values
 ('copertine', 'copertine', true, 5242880, array['image/jpeg']),
 ('locandine', 'locandine', true, 5242880, array['image/jpeg'])
on conflict (id) do update set public = excluded.public, file_size_limit = excluded.file_size_limit, allowed_mime_types = excluded.allowed_mime_types;

drop policy if exists "copertine e locandine: i gestori vedono" on storage.objects;
create policy "copertine e locandine: i gestori vedono" on storage.objects for select to authenticated
  using (bucket_id in ('copertine','locandine') and exists (select 1 from public.gestori where utente = (select auth.uid())));
drop policy if exists "copertine e locandine: i gestori caricano" on storage.objects;
create policy "copertine e locandine: i gestori caricano" on storage.objects for insert to authenticated
  with check (bucket_id in ('copertine','locandine') and exists (select 1 from public.gestori where utente = (select auth.uid())));
drop policy if exists "copertine e locandine: i gestori eliminano" on storage.objects;
create policy "copertine e locandine: i gestori eliminano" on storage.objects for delete to authenticated
  using (bucket_id in ('copertine','locandine') and exists (select 1 from public.gestori where utente = (select auth.uid())));

-- Elenco di prova, con prezzi di esempio: si corregge dall'area gestione.
insert into public.dischi (id, artista, titolo, anno, genere, prezzo, vasca, fondo, testo, motivo, creato)
select id, artista, titolo, anno, genere, prezzo, vasca, fondo, testo, motivo, timestamptz '2026-12-01 12:00:00+00' - n * interval '1 minute'
from (values
 ('d0','Led Zeppelin','Led Zeppelin',1969,'Rock',28,true,'#f4f1ea','#382f31',null,0),
 ('d1','Goblin','Profondo rosso',1975,'Colonne sonore',30,true,'#cd1b0b','#382f31',null,1),
 ('d2','New Trolls','Concerto grosso',1971,'Prog',26,true,'#4a3563','#e8dcc0',null,2),
 ('d3','Franco Battiato','Fetus',1972,'Elettronica',32,true,'#c9671d','#f7e3bd',null,3),
 ('d4','Pink Floyd','Animals',1977,'Prog',29,true,'#7f95a0','#382f31',null,4),
 ('d5','Nick Cave & The Bad Seeds','Henry''s Dream',1992,'Rock',27,true,'#e8662a','#382f31',null,5),
 ('d6','Tom Waits','Heartattack and Vine',1980,'Rock',24,true,'#e4cf9f','#382f31',null,6),
 ('d7','Bob Dylan','The Times They Are A-Changin’',1964,'Rock',25,true,'#d9d6cf','#382f31',null,7),
 ('d8','Lucio Dalla','Automobili',1976,'Cantautori',23,true,'#e2b23c','#382f31',null,8),
 ('d9','Skiantos','Kinotto',1979,'Punk e new wave',34,true,'#f5efe0','#cd1b0b',null,9),
 ('d10','Edoardo Bennato','Burattino senza fili',1977,'Cantautori',18,true,'#e2b23c','#382f31',1,10),
 ('d11','Fabrizio De André','Non al denaro non all’amore né al cielo',1971,'Cantautori',30,true,'#d9d6cf','#382f31',6,11),
 ('d12','Lucio Battisti','Anima latina',1974,'Cantautori',28,true,'#e8a0a0','#5a1f2a',1,12),
 ('d13','Pino Daniele','Nero a metà',1980,'Cantautori',26,true,'#1f6f73','#f7d9b8',3,13),
 ('d14','Premiata Forneria Marconi','Storia di un minuto',1972,'Prog',32,true,'#23344f','#f0c95a',1,14),
 ('d15','Area','Crac!',1975,'Prog',30,true,'#3f4a2f','#e9d9a6',4,15),
 ('d16','David Bowie','Low',1977,'Rock',27,true,'#f4f1ea','#cd1b0b',2,16),
 ('d17','The Clash','London Calling',1979,'Punk e new wave',32,true,'#cd1b0b','#f4f1ea',2,17),
 ('d18','Joy Division','Unknown Pleasures',1979,'Punk e new wave',28,true,'#b3532a','#fbe7c6',2,18),
 ('d19','Miles Davis','Kind of Blue',1959,'Jazz',26,true,'#6a3d5c','#f4d6c0',1,19),
 ('d20','John Coltrane','A Love Supreme',1965,'Jazz',28,true,'#e2b23c','#382f31',4,20),
 ('d21','Fela Kuti','Zombie',1976,'Soul e funk',27,true,'#d9d6cf','#382f31',1,21),
 ('d22','Stevie Wonder','Innervisions',1973,'Soul e funk',26,true,'#e8a0a0','#5a1f2a',1,22),
 ('d23','Kraftwerk','Autobahn',1974,'Elettronica',28,true,'#1f6f73','#f7d9b8',2,23),
 ('d24','The Velvet Underground & Nico','The Velvet Underground & Nico',1967,'Rock',null,false,'#23344f','#f0c95a',6,24),
 ('d25','The Beatles','Revolver',1966,'Rock',null,false,'#3f4a2f','#e9d9a6',3,25),
 ('d26','The Rolling Stones','Sticky Fingers',1971,'Rock',null,false,'#f4f1ea','#cd1b0b',5,26),
 ('d27','The Jimi Hendrix Experience','Electric Ladyland',1968,'Rock',null,false,'#cd1b0b','#f4f1ea',1,27),
 ('d28','The Doors','L.A. Woman',1971,'Rock',null,false,'#b3532a','#fbe7c6',3,28),
 ('d29','Black Sabbath','Paranoid',1970,'Rock',null,false,'#6a3d5c','#f4d6c0',1,29),
 ('d30','Deep Purple','Machine Head',1972,'Rock',null,false,'#e2b23c','#382f31',2,30),
 ('d31','King Crimson','In the Court of the Crimson King',1969,'Prog',null,false,'#d9d6cf','#382f31',6,31),
 ('d32','Genesis','Selling England by the Pound',1973,'Prog',null,false,'#e8a0a0','#5a1f2a',2,32),
 ('d33','Banco del Mutuo Soccorso','Darwin!',1972,'Prog',null,false,'#1f6f73','#f7d9b8',4,33),
 ('d34','Le Orme','Felona e Sorona',1973,'Prog',null,false,'#23344f','#f0c95a',4,34),
 ('d35','Patti Smith','Horses',1975,'Punk e new wave',null,false,'#3f4a2f','#e9d9a6',5,35),
 ('d36','Talking Heads','Remain in Light',1980,'Punk e new wave',null,false,'#f4f1ea','#cd1b0b',5,36),
 ('d37','The Cure','Disintegration',1989,'Punk e new wave',null,false,'#cd1b0b','#f4f1ea',3,37),
 ('d38','The Smiths','The Queen Is Dead',1986,'Punk e new wave',null,false,'#b3532a','#fbe7c6',2,38),
 ('d39','Sonic Youth','Daydream Nation',1988,'Rock',null,false,'#6a3d5c','#f4d6c0',4,39),
 ('d40','Pixies','Doolittle',1989,'Rock',null,false,'#e2b23c','#382f31',5,40),
 ('d41','Nirvana','In Utero',1993,'Rock',null,false,'#d9d6cf','#382f31',6,41),
 ('d42','Afterhours','Hai paura del buio?',1997,'Rock',null,false,'#e8a0a0','#5a1f2a',3,42),
 ('d43','Portishead','Dummy',1994,'Elettronica',null,false,'#1f6f73','#f7d9b8',0,43),
 ('d44','Massive Attack','Mezzanine',1998,'Elettronica',null,false,'#23344f','#f0c95a',6,44),
 ('d45','Daft Punk','Discovery',2001,'Elettronica',null,false,'#3f4a2f','#e9d9a6',2,45),
 ('d46','Brian Eno','Another Green World',1975,'Elettronica',null,false,'#f4f1ea','#cd1b0b',3,46),
 ('d47','Marvin Gaye','What''s Going On',1971,'Soul e funk',null,false,'#cd1b0b','#f4f1ea',0,47),
 ('d48','Aretha Franklin','Lady Soul',1968,'Soul e funk',null,false,'#b3532a','#fbe7c6',2,48),
 ('d49','Curtis Mayfield','Super Fly',1972,'Soul e funk',null,false,'#6a3d5c','#f4d6c0',0,49),
 ('d50','James Brown','The Payback',1973,'Soul e funk',null,false,'#e2b23c','#382f31',1,50),
 ('d51','Nina Simone','Pastel Blues',1965,'Jazz',null,false,'#d9d6cf','#382f31',5,51),
 ('d52','Charles Mingus','Mingus Ah Um',1959,'Jazz',null,false,'#e8a0a0','#5a1f2a',0,52),
 ('d53','Herbie Hancock','Head Hunters',1973,'Jazz',null,false,'#1f6f73','#f7d9b8',5,53),
 ('d54','Bob Marley & The Wailers','Exodus',1977,'Reggae',null,false,'#23344f','#f0c95a',4,54),
 ('d55','Paolo Conte','Paolo Conte',1984,'Cantautori',null,false,'#3f4a2f','#e9d9a6',6,55),
 ('d56','Francesco Guccini','Radici',1972,'Cantautori',null,false,'#f4f1ea','#cd1b0b',2,56),
 ('d57','Francesco De Gregori','Rimmel',1975,'Cantautori',null,false,'#cd1b0b','#f4f1ea',4,57),
 ('d58','Ivan Graziani','Pigro',1978,'Cantautori',null,false,'#b3532a','#fbe7c6',5,58),
 ('d59','Ennio Morricone','Metti, una sera a cena',1969,'Colonne sonore',null,false,'#6a3d5c','#f4d6c0',1,59)
) as v(id, artista, titolo, anno, genere, prezzo, vasca, fondo, testo, motivo, n)
on conflict (id) do nothing;

insert into public.eventi (id, titolo, data, descrizione) values
 ('e0', 'Dervishi T.', '2026-04-30', 'Cronache Sonore di Bari. Ingresso libero.')
on conflict (id) do nothing;
