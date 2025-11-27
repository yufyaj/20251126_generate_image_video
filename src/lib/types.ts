export type JobStatus =
  | "GENERATING_GRID"
  | "WAITING_FOR_SELECTION"
  | "PROCESSING"
  | "FINALIZING"
  | "COMPLETED"
  | "FAILED";

export type Quadrant = "TOP_LEFT" | "TOP_RIGHT" | "BOTTOM_LEFT" | "BOTTOM_RIGHT";

export interface Job {
  id: string;
  status: JobStatus;
  prompt: string;
  gridImageUrl: string | null;
  selectedQuadrant: Quadrant | null;
  croppedImageUrl: string | null;
  finalImageUrl: string | null;
  errorMessage: string | null;
  createdAt: Date;
  updatedAt: Date;
}

export interface CreateJobRequest {
  prompt: string;
}

export interface SelectQuadrantRequest {
  quadrant: Quadrant;
}

export interface JobResponse {
  id: string;
  status: JobStatus;
  prompt: string;
  gridImageUrl: string | null;
  selectedQuadrant: Quadrant | null;
  finalImageUrl: string | null;
  errorMessage: string | null;
  createdAt: string;
  updatedAt: string;
}
