const API_BASE_URL = import.meta.env.VITE_API_BASE_URL

export async function getHealth() {
  const response = await fetch(
    `${API_BASE_URL}/health`
  )

  if (!response.ok) {
    throw new Error('Backend connection failed')
  }

  return response.json()
}

export async function getDatabaseHealth() {
  const response = await fetch(
    `${API_BASE_URL}/health/db`
  )

  if (!response.ok) {
    throw new Error('Database connection failed')
  }

  return response.json()
}