-- Todo dia as 11:00 UTC, 8:00 em Minas
select cron.schedule('carro_avisos', '0 11 * * *', $job$
  select net.http_post(
    url := 'https://pgtptplkpiuoiwbtxfhp.supabase.co/functions/v1/carro-avisos',
    headers := jsonb_build_object('Content-Type','application/json','x-carro-token',(select valor from public.carro_segredo where chave='token_agendador')),
    body := '{}'::jsonb,
    timeout_milliseconds := 30000);
$job$);
