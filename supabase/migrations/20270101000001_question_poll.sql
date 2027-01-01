-- New objects only. A receipt is independent of the counts and has no answer column.
create schema question_poll;
revoke all on schema question_poll from public, anon, authenticated;

create table question_poll.counts (
  slug text primary key,
  a integer not null default 0,
  b integer not null default 0,
  changed_a integer not null default 0,
  changed_b integer not null default 0
);
insert into question_poll.counts (slug) values
  ('love'), ('billion'), ('ten'), ('truth'), ('fairness'), ('memory'),
  ('generosity'), ('work'), ('promise'), ('dream');

create table question_poll.receipts (
  slug text not null references question_poll.counts,
  receipt uuid not null,
  primary key (slug, receipt)
);
alter table question_poll.counts enable row level security;
alter table question_poll.receipts enable row level security;
revoke all on all tables in schema question_poll from public, anon, authenticated;

-- With only p_slug this is a read. A write reserves the receipt and increments
-- the counts in the same transaction, even when two requests arrive together.
create function public.question_poll_v1(
  p_slug text, p_receipt uuid default null, p_first integer default null,
  p_changed boolean default null
) returns jsonb
language plpgsql security definer set search_path = ''
as $$
declare
  tally question_poll.counts%rowtype;
  accepted boolean := false;
  threshold constant integer := 5;
begin
  if p_slug is null or not exists (select 1 from question_poll.counts where slug = p_slug) then
    raise exception 'Unknown question' using errcode = '22023';
  end if;
  if p_receipt is not null or p_first is not null or p_changed is not null then
    if p_receipt is null or p_first is null or p_first not in (0, 1) or p_changed is null then
      raise exception 'Invalid vote' using errcode = '22023';
    end if;
    insert into question_poll.receipts (slug, receipt) values (p_slug, p_receipt)
      on conflict do nothing;
    accepted := found;
    if accepted then
      update question_poll.counts set
        a = a + (p_first = 0)::integer,
        b = b + (p_first = 1)::integer,
        changed_a = changed_a + (p_first = 0 and p_changed)::integer,
        changed_b = changed_b + (p_first = 1 and p_changed)::integer
      where slug = p_slug;
    end if;
  end if;
  select * into strict tally from question_poll.counts where slug = p_slug;
  return jsonb_build_object(
    'accepted', accepted,
    'total', tally.a + tally.b,
    'minimum', threshold,
    'groups', case when tally.a + tally.b >= threshold then jsonb_build_array(
      jsonb_build_object('count', tally.a, 'changed', case when tally.a >= threshold then tally.changed_a end),
      jsonb_build_object('count', tally.b, 'changed', case when tally.b >= threshold then tally.changed_b end)
    ) end
  );
end;
$$;

revoke all on function public.question_poll_v1(text, uuid, integer, boolean) from public, authenticated;
grant execute on function public.question_poll_v1(text, uuid, integer, boolean) to anon;
notify pgrst, 'reload schema';
