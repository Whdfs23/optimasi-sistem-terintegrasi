const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Methods': 'POST, OPTIONS',
  'Access-Control-Allow-Headers': 'Content-Type',
};

function jsonResponse(data, status = 200) {
  return new Response(JSON.stringify(data), {
    status,
    headers: {
      'Content-Type': 'application/json',
      ...corsHeaders,
    },
  });
}

export default {
  async fetch(request, env) {
    const url = new URL(request.url);

    if (request.method === 'OPTIONS') {
      return new Response(null, { headers: corsHeaders });
    }

    if (url.pathname === '/analyze' && request.method === 'POST') {
      return handleAnalyze(request, env);
    }

    // Ambil aset statis dan sisipkan header cache agar ringan saat trafik tinggi
    const assetResponse = await env.ASSETS.fetch(request);
    const optimizedResponse = new Response(assetResponse.body, assetResponse);

    optimizedResponse.headers.set(
      'Cache-Control',
      'public, max-age=3600, s-maxage=86400, stale-while-revalidate=86400'
    );
    optimizedResponse.headers.set('X-Content-Type-Options', 'nosniff');

    return optimizedResponse;
  },
};

async function handleAnalyze(request, env) {
  if (!env.OPENROUTER_API_KEY) {
    return jsonResponse(
      { error: 'OPENROUTER_API_KEY belum diatur di Variables and Secrets Cloudflare.' },
      500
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
      return jsonResponse(
        { error: `OpenRouter HTTP ${aiResponse.status}: ${errText}` },
        aiResponse.status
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

    return jsonResponse(parsed, 200);
  } catch (err) {
    return jsonResponse(
      { error: err.message || 'Internal Server Error' },
      500
    );
  }
}