export default {
  async fetch(request, env) {
    const url = new URL(request.url);

    if (url.pathname === '/analyze' && request.method === 'POST') {
      return handleAnalyze(request, env);
    }

    return env.ASSETS.fetch(request);
  },
};

async function handleAnalyze(request, env) {
  if (!env.OPENROUTER_API_KEY) {
    return new Response(
      JSON.stringify({ error: 'OPENROUTER_API_KEY belum diatur di Variables and Secrets Cloudflare.' }),
      { status: 500, headers: { 'Content-Type': 'application/json' } }
    );
  }

  try {
    const origin = new URL(request.url).origin;
    const body = await request.json();
    const mode = body.mode === 'knee' ? 'Knee Push-Up' : 'Regular Push-Up';
    const validReps = Number(body.validReps || 0);
    const invalidReps = Number(body.invalidReps || 0);
    const total = validReps + invalidReps;
    const accuracy = total > 0 ? Math.round((validReps / total) * 100) : 0;

    const prompt = `Kamu adalah pelatih kebugaran AI FitRep. Analisis hasil latihan push-up berikut:
- Mode Latihan: ${mode}
- Repetisi Sah (postur punggung lurus): ${validReps}
- Repetisi Salah / Bad (punggung miring/melengkung): ${invalidReps}
- Akurasi Postur: ${accuracy}%

Balas HANYA dalam format JSON murni tanpa teks tambahan atau markdown dengan struktur:
{
  "grade": "A/B/C/D",
  "summary": "ringkasan singkat performa 2 kalimat dalam bahasa Indonesia",
  "posture_correction": "saran koreksi postur punggung spesifik 2 kalimat dalam bahasa Indonesia",
  "next_target": "rekomendasi target repetisi sesi berikutnya 1 kalimat"
}`;

    const aiResponse = await fetch('https://openrouter.ai/api/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${env.OPENROUTER_API_KEY}`,
        'Content-Type': 'application/json',
        'HTTP-Referer': origin,
        'X-Title': 'FitRep AI Coach',
      },
      body: JSON.stringify({
        model: 'openrouter/free',
        messages: [{ role: 'user', content: prompt }],
        temperature: 0.5,
      }),
    });

    if (!aiResponse.ok) {
      const errText = await aiResponse.text();
      return new Response(
        JSON.stringify({ error: `OpenRouter HTTP ${aiResponse.status}: ${errText}` }),
        { status: aiResponse.status, headers: { 'Content-Type': 'application/json' } }
      );
    }

    const aiJson = await aiResponse.json();
    const rawContent = aiJson.choices?.[0]?.message?.content || '{}';
    const cleanedJson = rawContent.replace(/```json/gi, '').replace(/```/g, '').trim();

    let parsed;
    try {
      parsed = JSON.parse(cleanedJson);
    } catch {
      parsed = {
        grade: accuracy >= 80 ? 'A' : accuracy >= 60 ? 'B' : 'C',
        summary: `Sesi ${mode} selesai dengan ${validReps} repetisi sah dan ${invalidReps} repetisi salah (akurasi ${accuracy}%).`,
        posture_correction: 'Jaga otot inti (core) tetap kencang agar pinggul tidak turun atau naik berlebihan selama gerakan.',
        next_target: `Targetkan minimal ${validReps + 3} repetisi sah dengan akurasi di atas 85% pada sesi berikutnya.`,
      };
    }

    return new Response(JSON.stringify(parsed), {
      status: 200,
      headers: { 'Content-Type': 'application/json' },
    });
  } catch (err) {
    return new Response(
      JSON.stringify({ error: err.message || 'Internal Server Error' }),
      { status: 500, headers: { 'Content-Type': 'application/json' } }
    );
  }
}