export default defineEventHandler(async (_event) => {
  // Trigger the scheduled task manually
  await runTask('news:fetch')
  return { data: { ok: true, message: 'Feed refresh triggered' } }
})
