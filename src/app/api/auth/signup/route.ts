import { NextResponse } from "next/server";
import { createClient as createServiceClient } from "@supabase/supabase-js";
import { isSignupAllowed } from "@/lib/auth/config";
import { validatePin } from "@/lib/auth/pin";
import {
  mapAuthErrorMessage,
  usernameToAuthEmail,
  validateUsername,
} from "@/lib/auth/username";
import { createClient } from "@/lib/supabase/server";

export async function POST(request: Request) {
  if (!isSignupAllowed()) {
    return NextResponse.json({ error: "가입이 비활성화되어 있습니다." }, { status: 403 });
  }

  const body = (await request.json()) as { username?: string; pin?: string };

  const validation = validateUsername(body.username ?? "");
  if (!validation.ok) {
    return NextResponse.json({ error: validation.error }, { status: 400 });
  }

  const pinResult = validatePin(body.pin ?? "");
  if (!pinResult.ok) {
    return NextResponse.json({ error: pinResult.error }, { status: 400 });
  }

  const email = usernameToAuthEmail(validation.username);
  const password = pinResult.pin;
  const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;

  if (serviceKey && supabaseUrl) {
    const admin = createServiceClient(supabaseUrl, serviceKey, {
      auth: { autoRefreshToken: false, persistSession: false },
    });

    const { error } = await admin.auth.admin.createUser({
      email,
      password,
      email_confirm: true,
      user_metadata: { username: validation.username },
    });

    if (error) {
      return NextResponse.json(
        { error: mapAuthErrorMessage(error.message) },
        { status: 400 },
      );
    }

    return NextResponse.json({ ok: true, needsEmailConfirmation: false });
  }

  const supabase = await createClient();
  const appUrl = process.env.NEXT_PUBLIC_APP_URL ?? "http://localhost:3000";
  const { data, error } = await supabase.auth.signUp({
    email,
    password,
    options: {
      emailRedirectTo: `${appUrl}/auth/callback`,
      data: { username: validation.username },
    },
  });

  if (error) {
    return NextResponse.json(
      { error: mapAuthErrorMessage(error.message) },
      { status: 400 },
    );
  }

  return NextResponse.json({
    ok: true,
    needsEmailConfirmation: !data.session,
  });
}
