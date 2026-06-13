# Supabase

DB 스키마 SQL은 **보안상 Git에 포함하지 않습니다.**

- 테이블 구조·RLS 정책이 공개 repo에 올라가면 공격자가 DB 설계를 그대로 볼 수 있습니다.
- dev용 `anon` 전체 허용 정책이 특히 위험합니다.

로컬에서만 `setup.sql` 등으로 보관하고, Supabase SQL Editor에서 직접 실행하세요.

스키마 개요는 [SETUP.md](../SETUP.md) §4.3 및 `src/types/database.types.ts`를 참고하세요.
