const STORAGE_KEY = 'network-alert-detections'

export function getAlertDetectedAt(alertKey: string) {
  let detections: Record<string, string> = {}
  try {
    detections = JSON.parse(localStorage.getItem(STORAGE_KEY) ?? '{}')
  } catch {
    detections = {}
  }

  if (!detections[alertKey]) {
    detections[alertKey] = new Date().toISOString()
    localStorage.setItem(STORAGE_KEY, JSON.stringify(detections))
  }

  return detections[alertKey]
}

export function formatAlertDetectedAt(iso: string) {
  return new Date(iso).toLocaleString('pt-BR', { dateStyle: 'short', timeStyle: 'short' })
}
