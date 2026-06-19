-- 일정·할 일·메모 전부 삭제 (폴더 groups 는 유지)
-- 가장 먼저 가입한 계정 기준. 다른 계정은 uid를 직접 지정하세요.
--
-- 메모 이미지(storage)는 SQL로 삭제할 수 없습니다.
-- Storage → memo-images 에서 수동 삭제하거나 앱 설정 → 모든 정보 삭제 를 사용하세요.

do $$
declare
  uid uuid;
begin
  select id into uid from auth.users order by created_at asc limit 1;
  if uid is null then
    raise exception 'auth.users에 계정이 없습니다.';
  end if;

  delete from public.tasks where user_id = uid;
  delete from public.schedules where user_id = uid;
  delete from public.memos where user_id = uid;

  raise notice 'Deleted all tasks, schedules, memos for user %', uid;
end $$;
