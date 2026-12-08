export const GET = async () => {
  return new Response(JSON.stringify({ status: "healthy" }), {
    headers: { "content-type": "application/json" }
  })
}