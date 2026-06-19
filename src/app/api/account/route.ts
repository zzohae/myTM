import { NextResponse } from "next/server";
import { createClient as createServiceClient } from "@supabase/supabase-js";
import { requireApiUser } from "@/lib/auth/require-api-user";
import { deleteAllUserData } from "@/lib/db/account";
import { createClient } from "@/lib/supabase/server";

export async function DELETE() {
  const auth = await requireApiUser();
  if (auth instanceof NextResponse) return auth;

  const { user } = auth;

  try {
    await deleteAllUserData(user.id);

    const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
    const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;

    if (serviceKey && supabaseUrl) {
      const admin = createServiceClient(supabaseUrl, serviceKey, {
        auth: { autoRefreshToken: false, persistSession: false },
      });
      const { error } = await admin.auth.admin.deleteUser(user.id);
      if (error) {
        throw new Error(error.message);
      }
    } else {
      const supabase = await createClient();
      await supabase.auth.signOut();
    }

    return NextResponse.json({ ok: true });
  } catch (error) {
    const message = error instanceof Error ? error.message : "삭제에 실패했습니다.";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
