export type Report = {
  id?: string | number;
  reportName: string;
  reportType?: string;
  reportCategory?: string;
  description?: string;
  useReport?: boolean;
  reportParameters?: ReportParameter[];
};

export type ReportParameter = {
  id?: number | string;
  parameterId?: number | string;
  parameterName: string;
};

export type LookupOption = {
  label: string;
  value: string;
};

export type ParameterConfig = {
  label: string;
  controlName: string;
  type: 'text' | 'number' | 'date' | 'select';
  endpoint?: string;
  required?: boolean;
};