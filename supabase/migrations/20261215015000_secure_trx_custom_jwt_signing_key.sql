-- Store a random custom JWT signing key in Supabase Vault.
-- No customer/session table is added.
do $$
begin
  if not exists (select 1 from vault.decrypted_secrets where name = 'trx_custom_jwt_signing_key') then
    perform vault.create_secret(
      encode(extensions.gen_random_bytes(48), 'hex'),
      'trx_custom_jwt_signing_key',
      'Signing key for TRX custom HS256 customer tokens',
      null
    );
  end if;
end
$$;

create or replace function public.trx_get_jwt_secret()
returns text
language sql
stable
security definer
set search_path = pg_catalog, vault
as $function$
  select decrypted_secret
  from vault.decrypted_secrets
  where name = 'trx_custom_jwt_signing_key'
  limit 1;
$function$;

revoke all on function public.trx_get_jwt_secret() from public, anon, authenticated;
grant execute on function public.trx_get_jwt_secret() to service_role;
