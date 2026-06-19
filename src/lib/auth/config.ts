export function isSignupAllowed(): boolean {
  return process.env.NEXT_PUBLIC_ALLOW_SIGNUP !== "false";
}
