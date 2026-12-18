export type FireDetectionEvent = {
    event_id: string;
    stream_id: string;
    kind: string;
    started_at: string;
    ended_at: string | null;
    duration_seconds: number;
    clip_url: string;
    snapshot_url?: string;
    fire_detected: number;
    smoke_detected: number;
    status: string;
};
