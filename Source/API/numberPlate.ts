import { API_BASE_URL } from './GlobalApi';

// const NUMBER_PLATE_API_BASE_URL = 'http://192.168.1.131:8000';
const NUMBER_PLATE_DETECTIONS_URL =
  `${API_BASE_URL}/api/number-plate/detections`;

export type NumberPlateDetection = {
  id: number;
  detected_at: string;
  ai_class: string;
  source_name: string;
  plate_ocr: string | null;
  truck_image_url: string | null;
  plate_image_url: string | null;
  duration_seconds: number;
};

export type NumberPlateDetectionsResponse = {
  items: NumberPlateDetection[];
  total: number;
};

const isRecord = (value: unknown): value is Record<string, unknown> =>
  typeof value === 'object' && value !== null;

const isNullableString = (value: unknown): value is string | null =>
  value === null || typeof value === 'string';

const isNumberPlateDetection = (
  value: unknown,
): value is NumberPlateDetection =>
  isRecord(value) &&
  typeof value.id === 'number' &&
  typeof value.detected_at === 'string' &&
  typeof value.ai_class === 'string' &&
  typeof value.source_name === 'string' &&
  isNullableString(value.plate_ocr) &&
  isNullableString(value.truck_image_url) &&
  isNullableString(value.plate_image_url) &&
  typeof value.duration_seconds === 'number';

export function resolveNumberPlateMediaUrl(
  path: string | null,
): string | undefined {
  if (!path) {
    return undefined;
  }

  if (path.startsWith('http')) {
    return path;
  }

  return `${API_BASE_URL}${path.startsWith('/') ? '' : '/'}${path}`;
}

export async function fetchNumberPlateDetections(
  search: string,
  from: string,
  to: string,
): Promise<NumberPlateDetectionsResponse> {
  const url =
    `${NUMBER_PLATE_DETECTIONS_URL}?search=${encodeURIComponent(search.trim())}` +
    `&from=${encodeURIComponent(from)}` +
    `&to=${encodeURIComponent(to)}` +
    '&limit=10&offset=0';

  console.log('[fetchNumberPlateDetections] Request:', {
    method: 'GET',
    url,
  });

  const response = await fetch(url);
  console.log('[fetchNumberPlateDetections] Response status:', response.status);

  if (!response.ok) {
    console.error(
      '[fetchNumberPlateDetections] Request failed:',
      response.status,
      response.statusText,
    );
    throw new Error(
      `Number plate request failed with status ${response.status}`,
    );
  }

  const payload: unknown = await response.json();
  console.log('[fetchNumberPlateDetections] Response body:', payload);

  if (!isRecord(payload) || !Array.isArray(payload.items)) {
    throw new Error('Invalid number plate detections response');
  }

  if (typeof payload.total !== 'number') {
    throw new Error('Invalid number plate detections response');
  }

  const items: NumberPlateDetection[] = payload.items.map(item => {
    if (!isNumberPlateDetection(item)) {
      throw new Error('Invalid number plate detections response');
    }
    return item;
  });

  return { items, total: payload.total };
}
