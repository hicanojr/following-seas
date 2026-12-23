-- Fair Winds: let the signed-in owner cache their own resume parse on save.
--
-- Embeddings stay worker-only. When the resume text changes, a session may
-- write a fresh parse in the same update; otherwise the old parse is cleared.
-- The service role is unchanged and can still write parse and embedding.

create or replace function public.resumes_guard_cache()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  if auth.role() is distinct from 'service_role' then
    if tg_op = 'INSERT' then
      new.embedding := null;
      new.embedding_model := null;
      new.embedded_at := null;
    else
      new.embedding := old.embedding;
      new.embedding_model := old.embedding_model;
      new.embedded_at := old.embedded_at;
      if new.raw_text is distinct from old.raw_text then
        new.embedding := null;
        new.embedding_model := null;
        new.embedded_at := null;
        -- Keep a parse supplied with the new text; otherwise drop the stale cache.
        if new.parsed is not distinct from old.parsed then
          new.parsed := null;
          new.parsed_model := null;
          new.parsed_at := null;
        end if;
      end if;
    end if;
  end if;
  return new;
end;
$$;
