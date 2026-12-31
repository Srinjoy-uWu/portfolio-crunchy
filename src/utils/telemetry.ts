export type TelemetryEventType =
  | 'mode_switch'
  | 'building_open'
  | 'project_inspect'
  | 'time_toggle'
  | 'music_toggle'
  | 'resume_download'
  | 'map_click';

const API_BASE = (import.meta.env.VITE_API_URL as string | undefined)?.replace(/\/$/, '') ?? '';

function getSessionId(): string {
  try {
    const key = 'portfolio_sid';
    let id = window.sessionStorage.getItem(key);
    if (!id) {
      id = crypto.randomUUID ? crypto.randomUUID() : `s-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
      window.sessionStorage.setItem(key, id);
    }
    return id;
  } catch {
    return 'anon';
  }
}

function getViewportBucket(): 'mobile' | 'tablet' | 'desktop' {
  const w = window.innerWidth;
  if (w < 640) return 'mobile';
  if (w < 1024) return 'tablet';
  return 'desktop';
}

export function trackEvent(eventType: TelemetryEventType, target = ''): void {
  if (!API_BASE) return;
  try {
    const payload = JSON.stringify({
      session_id: getSessionId(),
      event_type: eventType,
      target: target.slice(0, 120),
      viewport_bucket: getViewportBucket(),
    });
    const url = `${API_BASE}/api/events`;
    if (navigator.sendBeacon) {
      const blob = new Blob([payload], { type: 'application/json' });
      navigator.sendBeacon(url, blob);
    } else {
      void fetch(url, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: payload,
        keepalive: true,
      }).catch(() => {});
    }
  } catch {
    // Telemetry is strictly secondary and never affects user experience
  }
}

export interface ContactSubmission {
  name: string;
  email: string;
  message: string;
  intent: 'contact' | 'freelance';
  website?: string;
}

export async function sendContactMessage(
  data: ContactSubmission
): Promise<{ ok: boolean; mode: 'api' | 'unconfigured'; error?: string }> {
  if (!API_BASE) {
    return { ok: true, mode: 'unconfigured' };
  }

  const controller = new AbortController();
  const timeoutId = window.setTimeout(() => controller.abort(), 12000);

  try {
    const res = await fetch(`${API_BASE}/api/contact`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data),
      signal: controller.signal,
    });
    if (!res.ok) {
      const body = await res.json().catch(() => ({}));
      return {
        ok: false,
        mode: 'api',
        error:
          typeof body.detail === 'string'
            ? body.detail
            : 'Could not send your message. Please email srinjoydas396@gmail.com directly.',
      };
    }
    return { ok: true, mode: 'api' };
  } catch {
    return {
      ok: false,
      mode: 'api',
      error:
        'The message server took too long or is waking up. Please try again in a few seconds or email srinjoydas396@gmail.com.',
    };
  } finally {
    window.clearTimeout(timeoutId);
  }
}
