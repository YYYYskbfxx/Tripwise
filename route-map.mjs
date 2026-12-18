const colors = ['#e76343', '#2c7c54', '#5470c6', '#925bb1', '#c28b32'];
const esc = value => String(value ?? '').replace(/[&<>"']/g, char => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[char]));

function routeDays(route, places) {
  return route.map((day, dayIndex) => day.map((item, stopIndex) => {
    const place = places.find(candidate => candidate.id === item.id);
    return place && Number.isFinite(place.lng) && Number.isFinite(place.lat) ? {
      id: item.id,
      name: place.name,
      lng: place.lng,
      lat: place.lat,
      start: item.start,
      day: dayIndex + 1,
      stop: stopIndex + 1,
      color: colors[dayIndex % colors.length]
    } : null;
  }).filter(Boolean));
}

function renderFallback(container, days, reason) {
  const stops = days.flat();
  container.dataset.mapStatus = 'fallback';
  if (!stops.length) {
    container.innerHTML = '<div class="map-empty">当前路线没有可显示的地理坐标。</div>';
    return;
  }
  const lngs = stops.map(stop => stop.lng);
  const lats = stops.map(stop => stop.lat);
  const minLng = Math.min(...lngs), maxLng = Math.max(...lngs);
  const minLat = Math.min(...lats), maxLat = Math.max(...lats);
  const width = 600, height = 300, padding = 48;
  const x = stop => padding + (maxLng === minLng ? (width - padding * 2) / 2 : (stop.lng - minLng) / (maxLng - minLng) * (width - padding * 2));
  const y = stop => height - padding - (maxLat === minLat ? (height - padding * 2) / 2 : (stop.lat - minLat) / (maxLat - minLat) * (height - padding * 2));
  const paths = days.filter(day => day.length).map(day => {
    const points = day.map(stop => `${x(stop).toFixed(1)},${y(stop).toFixed(1)}`).join(' ');
    return `<polyline class="geo-route" style="animation-delay:${day[0].day * 0.12}s" points="${points}" fill="none" stroke="${day[0].color}" stroke-width="4" stroke-linecap="round" stroke-linejoin="round" opacity=".82"/>`;
  }).join('');
  const markers = stops.map(stop => `<g><circle cx="${x(stop)}" cy="${y(stop)}" r="13" fill="${stop.color}"/><text x="${x(stop)}" y="${y(stop) + 4}" text-anchor="middle" fill="#fff" font-size="10" font-weight="700">${stop.stop}</text><title>Day ${stop.day} · ${esc(stop.name)}</title></g>`).join('');
  container.innerHTML = `<svg class="geo-fallback" viewBox="0 0 ${width} ${height}" role="img" aria-label="按真实经纬度排列的旅行路线示意图">${paths}${markers}</svg><div class="map-status">${esc(reason)} · 站点编号按每天顺序排列</div>`;
}

let amapPromise;
function loadAmap(config) {
  if (window.AMap) return Promise.resolve(window.AMap);
  if (amapPromise) return amapPromise;
  window._AMapSecurityConfig = { securityJsCode: config.securityJsCode };
  amapPromise = new Promise((resolve, reject) => {
    const script = document.createElement('script');
    script.src = `https://webapi.amap.com/maps?v=2.0&key=${encodeURIComponent(config.key)}`;
    script.async = true;
    script.onload = () => window.AMap ? resolve(window.AMap) : reject(new Error('AMap unavailable'));
    script.onerror = () => reject(new Error('AMap failed to load'));
    document.head.append(script);
  });
  return amapPromise;
}

export async function mountRouteMap(container, { route, places }) {
  const days = routeDays(route, places);
  container.innerHTML = '<div class="map-loading">正在准备路线地图…</div>';
  const { default: config } = await import('./amap-config.js').catch(() => ({ default: { key: '', securityJsCode: '' } }));
  if (!config.key) {
    renderFallback(container, days, '未配置高德 Key，当前为真实坐标示意图');
    return () => {};
  }
  try {
    const AMap = await loadAmap(config);
    if (!container.isConnected) return () => {};
    container.innerHTML = '';
    const stops = days.flat();
    const lngs = stops.map(stop => stop.lng);
    const lats = stops.map(stop => stop.lat);
    const center = [
      (Math.min(...lngs) + Math.max(...lngs)) / 2,
      (Math.min(...lats) + Math.max(...lats)) / 2
    ];
    const span = Math.max(Math.max(...lngs) - Math.min(...lngs), Math.max(...lats) - Math.min(...lats));
    const zoom = span > 0.2 ? 10 : span > 0.08 ? 11 : span > 0.03 ? 12 : 13;
    const map = new AMap.Map(container, { zoom, center, viewMode: '2D', mapStyle: 'amap://styles/whitesmoke' });
    const info = new AMap.InfoWindow({ offset: new AMap.Pixel(0, -34) });
    const overlays = [];
    for (const day of days) {
      if (!day.length) continue;
      if (day.length > 1) {
        const line = new AMap.Polyline({
          path: day.map(stop => [stop.lng, stop.lat]),
          strokeColor: day[0].color,
          strokeWeight: 5,
          strokeOpacity: 0.86,
          showDir: true,
          lineJoin: 'round'
        });
        overlays.push(line);
      }
      for (const stop of day) {
        const marker = new AMap.Marker({
          position: [stop.lng, stop.lat],
          title: stop.name,
          content: `<div class="trip-map-marker" style="background:${stop.color};animation-delay:${(stop.day - 1) * 0.12 + stop.stop * 0.07}s">${stop.stop}</div>`,
          offset: new AMap.Pixel(-15, -15)
        });
        marker.on('click', () => {
          info.setContent(`<div class="trip-map-info"><strong>Day ${stop.day} · ${esc(stop.name)}</strong><span>当天第 ${stop.stop} 站</span></div>`);
          info.open(map, marker.getPosition());
        });
        overlays.push(marker);
      }
    }
    map.add(overlays);
    container.dataset.mapStatus = 'amap';
    return () => {
      info.close();
      map.destroy();
    };
  } catch {
    renderFallback(container, days, '高德地图加载失败，已切换为真实坐标示意图');
    return () => {};
  }
}
