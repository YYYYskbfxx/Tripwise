const paceLimit = { relaxed: 2, balanced: 3, full: 4 };
const minutes = value => {
  const [hours, mins] = String(value || '09:30').split(':').map(Number);
  return Number.isFinite(hours) && Number.isFinite(mins) ? hours * 60 + mins : 570;
};
const distanceKm = (a, b) => {
  const rad = value => value * Math.PI / 180;
  const dLat = rad(b.lat - a.lat);
  const dLng = rad(b.lng - a.lng);
  const lat1 = rad(a.lat);
  const lat2 = rad(b.lat);
  const h = Math.sin(dLat / 2) ** 2 + Math.cos(lat1) * Math.cos(lat2) * Math.sin(dLng / 2) ** 2;
  return 6371 * 2 * Math.asin(Math.sqrt(h));
};

function schedule(days, places, start, transport) {
  const byId = new Map(places.map(place => [place.id, place]));
  return days.map(day => {
    let time = minutes(start);
    let previous = null;
    return day.map(id => {
      const place = byId.get(id);
      const km = previous ? distanceKm(previous, place) : 0;
      const transit = previous ? Math.max(10, Math.round(km * (transport === 'taxi' ? 4 : 7) + 8)) : 0;
      time += transit;
      const item = { id, start: time, transit, distanceKm: Number(km.toFixed(1)) };
      time += (place.duration || 70) + 18;
      previous = place;
      return item;
    });
  });
}

export async function buildAgentRoute(body) {
  const key = process.env.DEEPSEEK_API_KEY;
  if (!key) {
    const error = new Error('服务端尚未配置 DEEPSEEK_API_KEY');
    error.status = 503;
    throw error;
  }
  const city = ['西安', '成都'].includes(body.city) ? body.city : null;
  const days = Math.max(1, Math.min(5, Number(body.days) || 2));
  const pace = Object.hasOwn(paceLimit, body.pace) ? body.pace : 'balanced';
  const places = (Array.isArray(body.places) ? body.places : []).filter(place =>
    place && place.saved && typeof place.id === 'string' && typeof place.name === 'string' && Number.isFinite(place.lng) && Number.isFinite(place.lat)
  ).slice(0, 20);
  if (!city || !places.length) {
    const error = new Error('城市或候选地点无效');
    error.status = 400;
    throw error;
  }

  const model = process.env.DEEPSEEK_MODEL || 'deepseek-flash';
  const base = (process.env.DEEPSEEK_BASE_URL || 'https://api.deepseek.com').replace(/\/$/, '');
  const preferences = {
    city, days, pace,
    theme: body.theme || 'mixed',
    transport: body.transport === 'taxi' ? 'taxi' : 'walk',
    fallback: body.fallback || 'keep'
  };
  const candidates = places.map(({ id, name, type, area, lng, lat, duration, priority, why }) => ({ id, name, type, area, lng, lat, duration, priority, why }));
  const system = '你是旅行路线规划 Agent。只能使用用户给出的候选地点，为自由行用户生成可执行、不过度赶路的高质量路线。必须考虑地点优先级、主题偏好、区域串联、每日节奏和餐饮时段。输出必须是 JSON 对象，不要 Markdown。结构为 {"summary":"不超过80字的路线策略","days":[{"day":1,"theme":"当天主题","stops":[{"id":"候选地点ID","reason":"不超过30字的安排理由"}]}],"tips":"不超过60字的行中提醒"}。days 数量必须等于请求天数，每天至少1站，不得重复地点，不得创造新地点或虚构营业、天气和路况信息。';
  const response = await fetch(`${base}/chat/completions`, {
    method: 'POST',
    headers: { 'content-type': 'application/json', authorization: `Bearer ${key}` },
    body: JSON.stringify({
      model,
      messages: [
        { role: 'system', content: system },
        { role: 'user', content: JSON.stringify({ preferences, dailyStopLimit: paceLimit[pace], candidates }) }
      ],
      response_format: { type: 'json_object' },
      max_tokens: 4000
    }),
    signal: AbortSignal.timeout(60000)
  });
  const payload = await response.json().catch(() => ({}));
  if (!response.ok) {
    const code = payload.error?.code || payload.error?.type || response.status;
    const error = new Error(`DeepSeek 接口返回 ${code}`);
    error.status = 502;
    throw error;
  }
  const content = payload.choices?.[0]?.message?.content || '';
  let result;
  try {
    result = JSON.parse(content.replace(/^```(?:json)?\s*|\s*```$/g, ''));
  } catch {
    const error = new Error('模型未返回有效 JSON');
    error.status = 502;
    throw error;
  }

  const byId = new Map(places.map(place => [place.id, place]));
  const used = new Set();
  if (!Array.isArray(result.days) || result.days.length !== days) {
    const error = new Error('模型返回的天数不符合要求');
    error.status = 502;
    throw error;
  }
  const routeIds = result.days.map((day, index) => {
    if (!Array.isArray(day.stops) || day.stops.length < 1 || day.stops.length > paceLimit[pace]) {
      const error = new Error(`第 ${index + 1} 天站点数量不符合节奏要求`);
      error.status = 502;
      throw error;
    }
    return day.stops.map(stop => {
      if (!byId.has(stop.id) || used.has(stop.id)) {
        const error = new Error('模型返回了未知或重复地点');
        error.status = 502;
        throw error;
      }
      used.add(stop.id);
      return stop.id;
    });
  });

  return {
    route: schedule(routeIds, places, body.start, body.transport),
    summary: String(result.summary || '已根据你的偏好生成路线').slice(0, 160),
    days: result.days.map((day, index) => ({
      day: index + 1,
      theme: String(day.theme || `第 ${index + 1} 天`).slice(0, 60),
      stops: day.stops.map(stop => ({ id: stop.id, reason: String(stop.reason || '').slice(0, 80) }))
    })),
    tips: String(result.tips || '').slice(0, 120),
    model
  };
}
