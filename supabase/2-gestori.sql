-- Dà il permesso di modificare le birre. Prima crea gli account in Authentication > Users,
-- poi scrivi qui le loro email (minuscole) ed esegui nel SQL Editor.
-- Non salvare questo file su GitHub con le email vere: il repository è pubblico.

insert into public.gestori (utente)
select id from auth.users
where email in ('prima-persona@esempio.it', 'seconda-persona@esempio.it')
on conflict do nothing;

-- Controllo: deve elencare le persone autorizzate.
select u.email from public.gestori g join auth.users u on u.id = g.utente;

-- Per togliere il permesso a qualcuno:
-- delete from public.gestori where utente = (select id from auth.users where email = 'prima-persona@esempio.it');
