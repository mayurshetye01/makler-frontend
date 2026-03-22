export interface StepDef {
  key: string;
  label: string;
  icon: string;
}

export interface ReviewField {
  label: string;
  key: string;
}

export interface ReviewSection {
  label: string;
  stepIndex: number;
  group: string;
  fields: ReviewField[];
}

