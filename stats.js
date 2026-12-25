// Only the published game offers the optional daily counters. Local builds,
// downloads, the garage and the trailer do not send activity.
export const counts = globalThis.__bostonDriveStats || null
