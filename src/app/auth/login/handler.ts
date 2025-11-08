export interface LoginPayload {
  email: string
  password: string
  remember_me: boolean
}

export async function loginHandler({ email, password, remember_me }: LoginPayload) {
  const baseUrl = process.env.NEXT_PUBLIC_API_URL;
  const res = await fetch(`${baseUrl}/auth/login`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    credentials: "include",
    body: JSON.stringify({ email, password, remember_me }),
  })

  if (!res.ok) {
    throw new Error("Invalid credentials")
  }

  return res.json()
}