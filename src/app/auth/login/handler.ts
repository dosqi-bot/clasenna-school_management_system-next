export interface LoginPayload {
  email: string
  password: string
  remember_me: boolean
}

export async function loginHandler({ email, password, remember_me }: LoginPayload) {
  const res = await fetch('/api/auth/login', {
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