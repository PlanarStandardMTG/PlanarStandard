-- E26.37 — an event can cap its entries. Null is no cap. The organizer changes it at
-- any time; once it is reached nobody else enters, member or guest, until a seat frees.

alter table tournament_runs
  add column max_players int check (max_players between 2 and 1000);

grant insert (max_players) on tournament_runs to authenticated;
grant update (max_players) on tournament_runs to authenticated;

/*
 * Refuses an entry past the cap. The run row is locked first, so two people taking the
 * last seat at the same moment are counted one after the other. Definer, because a
 * member may not lock a run they do not manage.
 */
create function public.run_entrants_within_cap() returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare
  cap int;
begin
  select r.max_players into cap from public.tournament_runs r where r.id = new.run_id for update;
  if cap is not null
    and (select count(*) from public.run_entrants e where e.run_id = new.run_id) >= cap then
    raise exception 'run-full' using errcode = 'P0001';
  end if;
  return new;
end;
$$;

revoke all on function public.run_entrants_within_cap() from public, anon, authenticated;

create trigger run_entrants_within_cap before insert on run_entrants
  for each row execute function public.run_entrants_within_cap();
