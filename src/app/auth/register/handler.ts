export interface RegisterPayload {
  email: string
  name: string
  tenant: string
  password: string
}

export async function registerHandler(payload: RegisterPayload) {
  const baseUrl = process.env.NEXT_PUBLIC_API_URL;
  const res = await fetch(`${baseUrl}/auth/register`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify(payload),
  })

  if (!res.ok) {
    const error = await res.json().catch(() => null)
    throw new Error(error?.message || "Something went wrong.")
  }

  return res.json()
}