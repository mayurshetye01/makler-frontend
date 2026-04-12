export interface StepDef {
  key: string;
  label: string;
  icon: string;
}

export interface SelectOption {
  value: string;
  label: string;
}

export interface ReviewField {
  label: string;
  key: string;
  /** Optional value→label map for dropdown fields */
  options?: SelectOption[];
}

export interface ReviewSection {
  label: string;
  stepIndex: number;
  group: string;
  fields: ReviewField[];
}
