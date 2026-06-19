-- 테스트용 목 데이터 (선택)
-- 전제: schema.sql 적용 후, 앱에서 계정 1개 이상 가입
-- 재실행 안전: [MOCK] 접두사 데이터만 삭제 후 다시 넣음

do $$
declare
  uid uuid;
  kst_today date;
  d date;
  g_personal int;
  g_study int;
  g_work int;
  ts_start timestamptz;
  ts_end timestamptz;
  ts_deadline timestamptz;
begin
  select id into uid from auth.users order by created_at asc limit 1;
  if uid is null then
    raise exception 'auth.users에 계정이 없습니다. 앱에서 먼저 가입하세요.';
  end if;

  kst_today := (timezone('Asia/Seoul', now()))::date;

  delete from public.tasks where user_id = uid and title like '[MOCK]%';
  delete from public.schedules where user_id = uid and title like '[MOCK]%';
  delete from public.memos
  where user_id = uid and (body like '[MOCK]%' or body like '%[MOCK]%');
  delete from public.groups where user_id = uid and sub_category like '[MOCK]%';

  insert into public.groups (user_id, main_category, sub_category, color_code, is_active)
  values
    (uid, '개인', '[MOCK] 일상', '#3b82f6', true),
    (uid, '학교', '[MOCK] 공부', '#22c55e', true),
    (uid, '회사', '[MOCK] 업무', '#f97316', true);

  select id into g_personal from public.groups
  where user_id = uid and sub_category = '[MOCK] 일상' limit 1;
  select id into g_study from public.groups
  where user_id = uid and sub_category = '[MOCK] 공부' limit 1;
  select id into g_work from public.groups
  where user_id = uid and sub_category = '[MOCK] 업무' limit 1;

  ts_deadline := ((kst_today - 10)::timestamp + time '09:00') at time zone 'Asia/Seoul';
  insert into public.tasks (
    user_id, group_id, title, deadline, is_completed, is_recurring, recurrence_type
  ) values (
    uid, g_personal, '[MOCK] 매일 스트레칭', ts_deadline, false, true, 'daily'
  );

  -- 과부하 3일 연속 테스트 (일정×2 + 할일×1 + 반복미완료×3)
  d := kst_today - 2;
  ts_start := (d::timestamp + time '10:00') at time zone 'Asia/Seoul';
  ts_end := (d::timestamp + time '11:00') at time zone 'Asia/Seoul';
  insert into public.schedules (user_id, group_id, title, start_time, end_time)
  values
    (uid, g_work, '[MOCK] 팀 스탠드업', ts_start, ts_end),
    (uid, g_study, '[MOCK] 과제 시간', ts_start + interval '2 hours', ts_end + interval '2 hours');
  ts_deadline := (d::timestamp + time '18:00') at time zone 'Asia/Seoul';
  insert into public.tasks (user_id, group_id, title, deadline, is_completed)
  values
    (uid, g_study, '[MOCK] 리포트 초안', ts_deadline, false),
    (uid, g_personal, '[MOCK] 장보기', ts_deadline - interval '2 hours', false);

  d := kst_today - 1;
  ts_start := (d::timestamp + time '09:00') at time zone 'Asia/Seoul';
  ts_end := (d::timestamp + time '10:00') at time zone 'Asia/Seoul';
  insert into public.schedules (user_id, group_id, title, start_time, end_time)
  values
    (uid, g_work, '[MOCK] 1:1 미팅', ts_start, ts_end),
    (uid, g_work, '[MOCK] 기획 회의', ts_start + interval '3 hours', ts_end + interval '3 hours'),
    (uid, g_study, '[MOCK] 스터디', ts_start + interval '6 hours', ts_end + interval '6 hours');
  ts_deadline := (d::timestamp + time '21:00') at time zone 'Asia/Seoul';
  insert into public.tasks (user_id, group_id, title, deadline, is_completed)
  values (uid, g_study, '[MOCK] 퀴즈 제출', ts_deadline, false);

  d := kst_today;
  ts_start := (d::timestamp + time '08:00') at time zone 'Asia/Seoul';
  ts_end := (d::timestamp + time '09:00') at time zone 'Asia/Seoul';
  insert into public.schedules (user_id, group_id, title, start_time, end_time)
  values
    (uid, g_work, '[MOCK] 데일리 싱크', ts_start, ts_end),
    (uid, g_work, '[MOCK] 클라이언트 콜', ts_start + interval '2 hours', ts_end + interval '2 hours'),
    (uid, g_study, '[MOCK] 강의', ts_start + interval '4 hours', ts_end + interval '5 hours'),
    (uid, g_personal, '[MOCK] 운동', ts_start + interval '8 hours', ts_end + interval '8 hours');
  ts_deadline := (d::timestamp + time '23:00') at time zone 'Asia/Seoul';
  insert into public.tasks (user_id, group_id, title, deadline, is_completed)
  values (uid, g_personal, '[MOCK] 이메일 정리', ts_deadline, false);

  d := kst_today + 1;
  ts_start := (d::timestamp + time '14:00') at time zone 'Asia/Seoul';
  ts_end := (d::timestamp + time '15:00') at time zone 'Asia/Seoul';
  insert into public.schedules (user_id, group_id, title, start_time, end_time)
  values (uid, g_personal, '[MOCK] 친구 약속', ts_start, ts_end);

  d := kst_today + 2;
  ts_deadline := (d::timestamp + time '17:00') at time zone 'Asia/Seoul';
  insert into public.tasks (user_id, group_id, title, deadline, is_completed)
  values (uid, g_study, '[MOCK] 독서 30분', ts_deadline, false);

  ts_deadline := (kst_today::timestamp + time '12:00') at time zone 'Asia/Seoul';
  insert into public.tasks (user_id, group_id, title, deadline, is_completed, completed_at)
  values (uid, g_personal, '[MOCK] 아침 약속 (완료)', ts_deadline, true, ts_deadline);

  insert into public.memos (user_id, type, body)
  values
    (uid, 'text', '[MOCK] 오늘은 일정이 많다. 휴식도 넣기.'),
    (uid, 'text', '[MOCK] mock 데이터 — seed-mock.sql 실행');

  raise notice 'Mock data inserted for user % (KST today: %)', uid, kst_today;
end $$;
