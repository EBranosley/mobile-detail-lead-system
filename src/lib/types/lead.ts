/** Lead temperature from combined 100-point model (intent + job value). */
export type LeadStatus = "Hot" | "Warm" | "Cool" | "Cold";

/** Job value tier from the 30-point job-value axis only. */
export type JobValueLabel = "High Value" | "Standard Value" | "Low Value";

export type ScoringBreakdownIntent = {
  timeline: number;
  phone: number;
  serviceClarity: number;
  location: number;
  buyingLanguage: number;
  /** Stored as positive points subtracted from intent raw subtotal before clamping to 70. */
  negativeBuyingPenalty: number;
};

export type ScoringBreakdownJobValue = {
  servicePackage: number;
  vehicleSize: number;
  conditionSeverity: number;
  addOnsPhotosNotes: number;
};

export type ScoredLeadResult = {
  totalScore: number;
  status: LeadStatus;
  intentScore: number;
  jobValueScore: number;
  jobValueLabel: JobValueLabel;
  recommendedAction: string;
  breakdown: {
    intent: ScoringBreakdownIntent;
    jobValue: ScoringBreakdownJobValue;
  };
  reasons: string[];
};

/** Persisted breakdown; `modelVersion` is set on save — omit on disk before first rescore. */
export type LeadScoringBreakdownStored = ScoredLeadResult["breakdown"] & {
  modelVersion?: number;
};

export type Lead = {
  id: string;
  createdAt: string;
  name: string;
  phone: string;
  email?: string;
  vehicle: string;
  serviceType:
    | "Express Detail"
    | "Interior Reset"
    | "Exterior Detail"
    | "Full Detail"
    | "Not Sure";
  condition: string;
  location: string;
  preferredDate?: string;
  timeline:
    | "Today"
    | "Tomorrow"
    | "This Week"
    | "Next Week"
    | "Flexible"
    | "Just Checking";
  notes?: string;
  source: "Quote Form" | "Chat Agent" | "Missed Call";
  /**
   * Persisted scoring snapshot. `score` mirrors `totalScore` for backward compatibility;
   * future ML/CRM layers could re-score from raw intake without dropping these fields.
   */
  score: number;
  totalScore: number;
  intentScore: number;
  jobValueScore: number;
  jobValueLabel: JobValueLabel;
  status: LeadStatus;
  recommendedAction: string;
  pipelineStatus:
    | "New"
    | "Contacted"
    | "Quoted"
    | "Booked"
    | "Completed"
    | "Lost";
  hasPhotos?: boolean;
  scoringBreakdown?: LeadScoringBreakdownStored;
  scoringReasons?: string[];
};

export type LeadInput = Omit<
  Lead,
  | "id"
  | "createdAt"
  | "score"
  | "totalScore"
  | "status"
  | "intentScore"
  | "jobValueScore"
  | "jobValueLabel"
  | "recommendedAction"
  | "scoringBreakdown"
  | "scoringReasons"
>;
