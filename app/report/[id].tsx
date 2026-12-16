import React, { useCallback, useEffect, useRef, useState } from 'react';

import {
  ActivityIndicator,
  Alert,
  Platform,
  Pressable,
  ScrollView,
  Text,
  TextInput,
  View,
} from 'react-native';

import { Ionicons } from '@expo/vector-icons';
import { useLocalSearchParams } from 'expo-router';
import DateTimePicker from '@react-native-community/datetimepicker';
import { WebView } from 'react-native-webview';

import SafeAreaView from '@/components/SafeAreaView';
import {
  getallReportById,
  getReportParameterOptions,
  runReport,
} from '@/service/report';
import { getReportParameterConfig } from '@/constant/report-parameters';

interface ReportParameter {
  id?: number;
  parameterId?: number;
  parameterName: string;
  apiParameterName?: string;
  label?: string;
  type?: string;
  required?: boolean;
  optional?: boolean;
  defaultValue?: string | number;
  endpoint?: string;
  optionsEndpoint?: string;
  parameterOptionsEndpoint?: string;
  options?: unknown[];
}

interface ReportData {
  reportName: string;
  reportType?: string;
  reportCategory?: string;
  useReport?: boolean;
  reportParameters?: ReportParameter[];
}

interface SelectOption {
  label: string;
  value: string;
}

type ParameterType = 'text' | 'number' | 'date' | 'select';

interface ResolvedParameterConfig {
  label: string;
  controlName: string;
  type: ParameterType;
  endpoint: string;
  required: boolean;
}

const getParameterKey = (parameter: ReportParameter): string =>
  parameter.parameterName ||
  String(parameter.parameterId ?? parameter.id ?? 'unknown');

const normalizeOptions = (response: unknown): SelectOption[] => {
  let items: unknown = response;

  // Support common Fineract and gateway response envelopes.
  for (let depth = 0; depth < 3; depth += 1) {
    if (Array.isArray(items)) break;

    if (!items || typeof items !== 'object') {
      items = [];
      break;
    }

    const record = items as Record<string, unknown>;
    items =
      record.pageItems ??
      record.items ??
      record.results ??
      record.offices ??
      record.loanProducts ??
      record.data ??
      [];
  }

  if (!Array.isArray(items)) return [];

  return items
    .map((item: unknown): SelectOption | null => {
      if (typeof item === 'string' || typeof item === 'number') {
        const value = String(item);
        return { label: value, value };
      }

      if (!item || typeof item !== 'object') return null;

      const record = item as Record<string, unknown>;
      const rawValue =
        record.id ??
        record.value ??
        record.code ??
        record.officeId ??
        record.productId ??
        record.staffId ??
        record.clientId ??
        record.groupId ??
        record.centerId;

      if (rawValue === undefined || rawValue === null || String(rawValue) === '') {
        return null;
      }

      const value = String(rawValue);
      const rawLabel =
        record.name ??
        record.label ??
        record.displayName ??
        record.officeName ??
        record.productName ??
        record.staffName ??
        record.fullName ??
        record.clientName ??
        record.groupName ??
        record.centerName ??
        value;

      return { label: String(rawLabel), value };
    })
    .filter((option): option is SelectOption => option !== null);
};

const getInitialOptions = (
  parameters: ReportParameter[],
): Record<string, SelectOption[]> => {
  const result: Record<string, SelectOption[]> = {};

  parameters.forEach((parameter) => {
    if (Array.isArray(parameter.options)) {
      result[getParameterKey(parameter)] = normalizeOptions(parameter.options);
    }
  });

  return result;
};

const getParameterConfig = (
  parameter: ReportParameter,
): ResolvedParameterConfig => {
  const name = parameter.parameterName || '';
  const mapped = getReportParameterConfig(name);
  const validTypes: ParameterType[] = ['text', 'number', 'date', 'select'];
  const apiType = parameter.type?.toLowerCase() as ParameterType | undefined;

  // Explicit API type wins only when it is one of the supported control types.
  // Otherwise use the application's parameter map.
  const type: ParameterType =
    apiType && validTypes.includes(apiType) ? apiType : mapped.type;

  return {
    label: parameter.label || mapped.label || name,
    controlName:
      parameter.apiParameterName || mapped.controlName || name,
    type,
    endpoint:
      parameter.endpoint ||
      parameter.optionsEndpoint ||
      parameter.parameterOptionsEndpoint ||
      mapped.endpoint ||
      '',
    required:
      parameter.required === true ||
      parameter.optional === false ||
      mapped.required === true,
  };
};

// The parameter map is the single source of truth for Fineract run-report names.
const getRunReportParameterName = (
  parameter: ReportParameter,
): string => getParameterConfig(parameter).controlName;

const unwrapReportResponse = (response: any): ReportData | null => {
  let data = response?.data ?? response;

  // Some API gateways wrap the Fineract payload more than once.
  if (data?.data && !data?.reportName) {
    data = data.data;
  }

  return data && typeof data === 'object' ? (data as ReportData) : null;
};

export default function ReportDetails() {
  const { id } = useLocalSearchParams<{ id: string | string[] }>();
  const reportId = Array.isArray(id) ? id[0] : id;

  const [report, setReport] = useState<ReportData | null>(null);
  const [reloadCount, setReloadCount] = useState(0);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState('');

  const [parameterValues, setParameterValues] = useState<Record<string, string>>({});
  const [optionsByField, setOptionsByField] = useState<Record<string, SelectOption[]>>({});
  const [optionsLoading, setOptionsLoading] = useState<Record<string, boolean>>({});
  const [optionsErrors, setOptionsErrors] = useState<Record<string, string>>({});
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});

  const [openSelect, setOpenSelect] = useState<string | null>(null);
  const [openDate, setOpenDate] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [reportResult, setReportResult] = useState<string | null>(null);

  // A ref prevents rapid taps from starting duplicate requests before state updates.
  const loadingOptionsRef = useRef<Set<string>>(new Set());

  useEffect(() => {
    let active = true;

    const loadReport = async () => {
      if (!reportId) {
        setReport(null);
        setLoadError('Report ID is missing.');
        setLoading(false);
        return;
      }

      setLoading(true);
      setLoadError('');

      try {
        const response = await getallReportById(reportId);
        const reportData = unwrapReportResponse(response);

        if (!active) return;
        if (!reportData) throw new Error('Invalid report response.');

        const parameters = Array.isArray(reportData.reportParameters)
          ? reportData.reportParameters
          : [];

        const initialValues: Record<string, string> = {};
        parameters.forEach((parameter) => {
          initialValues[getParameterKey(parameter)] =
            parameter.defaultValue === undefined || parameter.defaultValue === null
              ? ''
              : String(parameter.defaultValue);
        });

        loadingOptionsRef.current.clear();
        setReport({ ...reportData, reportParameters: parameters });
        setParameterValues(initialValues);
        setOptionsByField(getInitialOptions(parameters));
        setOptionsLoading({});
        setOptionsErrors({});
        setFieldErrors({});
        setOpenSelect(null);
        setOpenDate(null);
        setReportResult(null);
      } catch (error: any) {
        if (active) {
          setReport(null);
          setLoadError(error?.message || 'Unable to load report details.');
        }
      } finally {
        if (active) setLoading(false);
      }
    };

    void loadReport();

    return () => {
      active = false;
    };
  }, [reportId, reloadCount]);

  const updateValue = useCallback((fieldKey: string, value: string) => {
    setParameterValues((previous) => ({ ...previous, [fieldKey]: value }));
    setFieldErrors((previous) => {
      const next = { ...previous };
      delete next[fieldKey];
      return next;
    });
  }, []);

  const loadOptions = useCallback(
    async (fieldKey: string, endpoint: string, retry = false) => {
      if (!endpoint.trim()) {
        setOptionsErrors((previous) => ({
          ...previous,
          [fieldKey]: 'No options endpoint is configured for this parameter.',
        }));
        return;
      }

      if (loadingOptionsRef.current.has(fieldKey)) return;
      if ((optionsByField[fieldKey]?.length ?? 0) > 0 && !retry) return;

      loadingOptionsRef.current.add(fieldKey);
      setOptionsLoading((previous) => ({ ...previous, [fieldKey]: true }));
      setOptionsErrors((previous) => ({ ...previous, [fieldKey]: '' }));

      try {
        const response = await getReportParameterOptions(endpoint);
        const options = normalizeOptions(response);

        setOptionsByField((previous) => ({ ...previous, [fieldKey]: options }));

        if (options.length === 0) {
          setOptionsErrors((previous) => ({
            ...previous,
            [fieldKey]: 'The options endpoint returned no usable options.',
          }));
        }
      } catch (error: any) {
        setOptionsErrors((previous) => ({
          ...previous,
          [fieldKey]: error?.message || 'Unable to load options.',
        }));
      } finally {
        loadingOptionsRef.current.delete(fieldKey);
        setOptionsLoading((previous) => ({ ...previous, [fieldKey]: false }));
      }
    },
    [optionsByField],
  );

  const handleDateChange = (
    fieldKey: string,
    event: any,
    selectedDate?: Date,
  ) => {
    if (Platform.OS === 'android') setOpenDate(null);
    if (event?.type === 'dismissed' || !selectedDate) return;

    const year = selectedDate.getFullYear();
    const month = String(selectedDate.getMonth() + 1).padStart(2, '0');
    const day = String(selectedDate.getDate()).padStart(2, '0');
    updateValue(fieldKey, `${year}-${month}-${day}`);
  };

  const validateParameters = (): boolean => {
    const errors: Record<string, string> = {};

    report?.reportParameters?.forEach((parameter) => {
      const config = getParameterConfig(parameter);
      const fieldKey = getParameterKey(parameter);
      const value = parameterValues[fieldKey]?.trim() ?? '';

      if (config.required && !value) {
        errors[fieldKey] = `${config.label} is required.`;
      }
    });

    setFieldErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const handleSubmit = async () => {
    if (!report || submitting) return;

    // if (report.useReport === false) {
    //   Alert.alert('Report unavailable', 'This report is currently unavailable.');
    //   return;
    // }

    if (!report.reportName?.trim()) {
      Alert.alert('Error', 'Report name is missing.');
      return;
    }

    if (!validateParameters()) {
      Alert.alert('Validation error', 'Please complete all required parameters.');
      return;
    }

    try {
      setSubmitting(true);
      setReportResult(null);

      const parameters: Record<string, string> = {};
      report.reportParameters?.forEach((parameter) => {
        const key = getParameterKey(parameter);
        const value = parameterValues[key];

        if (value !== undefined && value.trim() !== '') {
          parameters[getRunReportParameterName(parameter)] = value.trim();
        }
      });

      const result = await runReport(report.reportName, parameters, report.reportType);
      const output =
        typeof result === 'string' ? result : JSON.stringify(result, null, 2);

      setReportResult(output ?? '');
      Alert.alert('Success', 'Report generated successfully.');
      console.log('report', result)
    } catch (error: any) {
      Alert.alert('Report failed', error?.message || 'Unable to run report.');
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return (
      <SafeAreaView className="flex-1 items-center justify-center bg-background">
        <ActivityIndicator size="large" color="#6366f1" />
        <Text className="mt-3 text-muted-foreground">Loading report...</Text>
      </SafeAreaView>
    );
  }

  if (loadError || !report) {
    return (
      <SafeAreaView className="flex-1 items-center justify-center bg-background p-6">
        <Ionicons name="alert-circle-outline" size={42} color="#dc2626" />
        <Text className="mt-3 text-center font-semibold text-foreground">
          {loadError || 'Report not found.'}
        </Text>
        <Pressable
          onPress={() => setReloadCount((count) => count + 1)}
          className="mt-4 rounded-lg bg-indigo-600 px-5 py-3"
        >
          <Text className="font-semibold text-white">Retry</Text>
        </Pressable>
      </SafeAreaView>
    );
  }

  const reportParameters = Array.isArray(report.reportParameters)
    ? report.reportParameters
    : [];

  return (
    <SafeAreaView className="flex-1 bg-background">
      <ScrollView
        className="flex-1"
        contentContainerStyle={{
          paddingHorizontal: 20,
          paddingTop: 24,
          paddingBottom: 40,
        }}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
      >
        {/* Report Header */}
        <View className="flex-row items-center gap-4">
          <View className="h-16 w-16 items-center justify-center rounded-2xl bg-indigo-100 dark:bg-indigo-950">
            <Ionicons name="document-text-outline" size={32} color="#6366f1" />
          </View>
          <View className="flex-1">
            <Text className="text-xs font-semibold uppercase tracking-widest text-muted-foreground">
              Report Details
            </Text>
            <Text className="mt-1 text-2xl font-bold text-foreground">
              {report.reportName || 'Unnamed Report'}
            </Text>
          </View>
        </View>

        {/* Report Information */}
        <View className="mt-8">
          <Text className="mb-4 text-lg font-semibold text-foreground">
            Report Information
          </Text>
          <View className="rounded-2xl border border-border bg-card p-4">
            <View className="flex-row items-center gap-3">
              <View className="h-11 w-11 items-center justify-center rounded-xl bg-indigo-100 dark:bg-indigo-950">
                <Ionicons name="layers-outline" size={22} color="#6366f1" />
              </View>
              <View className="flex-1">
                <Text className="text-sm text-muted-foreground">Report Type</Text>
                <Text className="mt-1 font-semibold text-foreground">
                  {report.reportType || 'Not specified'}
                </Text>
              </View>
            </View>

            <View className="my-2 h-px bg-border" />

            <View className="flex-row items-center gap-3">
              <View className="h-11 w-11 items-center justify-center rounded-xl bg-indigo-100 dark:bg-indigo-950">
                <Ionicons name="folder-open-outline" size={22} color="#6366f1" />
              </View>
              <View className="flex-1">
                <Text className="text-sm text-muted-foreground">Category</Text>
                <Text className="mt-1 font-semibold text-foreground">
                  {report.reportCategory || 'Not specified'}
                </Text>
              </View>
            </View>

            <View className="my-2 h-px bg-border" />

            <View className="flex-row items-center gap-3">
              <View className="h-11 w-11 items-center justify-center rounded-xl bg-green-100 dark:bg-green-950">
                <Ionicons
                  name={report.useReport === false ? 'close-circle-outline' : 'checkmark-circle-outline'}
                  size={22}
                  color={report.useReport === false ? '#dc2626' : '#16a34a'}
                />
              </View>
              <View className="flex-1">
                <Text className="text-sm text-muted-foreground">Availability</Text>
                <Text className="mt-1 font-semibold text-foreground">
                  {report.useReport === false ? 'Unavailable' : 'Available'}
                </Text>
              </View>
            </View>
          </View>
        </View>

        {/* Report Parameters */}
        <View className="mt-8">
          <Text className="mb-4 text-lg font-semibold text-foreground">
            Report Parameters
          </Text>

          {reportParameters.length === 0 ? (
            <View className="mt-4 rounded-lg border border-border bg-card p-4">
              <Text className="text-muted-foreground">
                This report has no parameters.
              </Text>
            </View>
          ) : null}

          {reportParameters.map((parameter, index) => {
            const config = getParameterConfig(parameter);
            const fieldKey = getParameterKey(parameter);
            const value = parameterValues[fieldKey] ?? '';
            const options = optionsByField[fieldKey] ?? [];
            const isOptionsLoading = !!optionsLoading[fieldKey];
            const optionsError = optionsErrors[fieldKey];
            const hasSelectEndpoint = config.type === 'select' && !!config.endpoint.trim();
            const isDate = config.type === 'date';
            const isSelectOpen = openSelect === fieldKey;
            const selectedOption = options.find(
              (option) => option.value === String(value),
            );

            return (
              <View key={`${fieldKey}-${index}`} className="mt-4">
                <Text className="mb-2 font-semibold text-foreground">
                  {config.label}
                  {config.required ? ' *' : ''}
                </Text>

                {config.type === 'select' ? (
                  <>
                    <Pressable
                      disabled={submitting}
                      accessibilityRole="button"
                      accessibilityState={{ expanded: isSelectOpen }}
                      onPress={() => {
                        const willOpen = !isSelectOpen;
                        setOpenSelect(willOpen ? fieldKey : null);

                        if (willOpen && options.length === 0 && hasSelectEndpoint) {
                          void loadOptions(fieldKey, config.endpoint);
                        } else if (willOpen && !hasSelectEndpoint && options.length === 0) {
                          setOptionsErrors((previous) => ({
                            ...previous,
                            [fieldKey]: 'No options endpoint is configured for this parameter.',
                          }));
                        }
                      }}
                      className="rounded-lg border border-border bg-card px-3 py-3"
                    >
                      <Text className={value ? 'text-foreground' : 'text-muted-foreground'}>
                        {selectedOption?.label ??
                          (isOptionsLoading
                            ? 'Loading options...'
                            : value || 'Select an option')}
                      </Text>
                    </Pressable>

                    {isSelectOpen ? (
                      <View className="mt-2 rounded-lg border border-border bg-card">
                        {isOptionsLoading ? (
                          <View className="p-4">
                            <ActivityIndicator />
                            <Text className="mt-2 text-center text-sm text-muted-foreground">
                              Loading options...
                            </Text>
                          </View>
                        ) : options.length > 0 ? (
                          <ScrollView nestedScrollEnabled style={{ maxHeight: 220 }}>
                            {options.map((option, optionIndex) => (
                              <Pressable
                                key={`${option.value}-${optionIndex}`}
                                accessibilityRole="button"
                                onPress={() => {
                                  updateValue(fieldKey, option.value);
                                  setOpenSelect(null);
                                }}
                                className="border-b border-border px-3 py-3"
                              >
                                <Text className="text-foreground">{option.label}</Text>
                              </Pressable>
                            ))}
                          </ScrollView>
                        ) : (
                          <Text className="p-3 text-sm text-muted-foreground">
                            {optionsError || 'No options available.'}
                          </Text>
                        )}

                        {optionsError && hasSelectEndpoint ? (
                          <Pressable
                            disabled={isOptionsLoading}
                            onPress={() => void loadOptions(fieldKey, config.endpoint, true)}
                            className="p-3"
                          >
                            <Text className="font-semibold text-primary">
                              Retry loading options
                            </Text>
                          </Pressable>
                        ) : null}
                      </View>
                    ) : null}
                  </>
                ) : isDate ? (
                  <>
                    <Pressable
                      disabled={submitting}
                      accessibilityRole="button"
                      onPress={() => setOpenDate(fieldKey)}
                      className="rounded-lg border border-border bg-card px-3 py-3"
                    >
                      <Text className={value ? 'text-foreground' : 'text-muted-foreground'}>
                        {value || 'Choose date'}
                      </Text>
                    </Pressable>

                    {openDate === fieldKey ? (
                      <>
                        <DateTimePicker
                          value={
                            /^\d{4}-\d{2}-\d{2}$/.test(value) &&
                            !Number.isNaN(new Date(`${value}T12:00:00`).getTime())
                              ? new Date(`${value}T12:00:00`)
                              : new Date()
                          }
                          mode="date"
                          display={Platform.OS === 'ios' ? 'spinner' : 'default'}
                          onChange={(event, selectedDate) =>
                            handleDateChange(fieldKey, event, selectedDate)
                          }
                        />
                        {Platform.OS === 'ios' ? (
                          <Pressable
                            className="mt-2 self-end p-2"
                            onPress={() => setOpenDate(null)}
                          >
                            <Text className="font-semibold text-primary">Done</Text>
                          </Pressable>
                        ) : null}
                      </>
                    ) : null}
                  </>
                ) : (
                  <TextInput
                    value={value}
                    onChangeText={(text) => updateValue(fieldKey, text)}
                    placeholder={`Enter ${config.label}`}
                    placeholderTextColor="#9CA3AF"
                    keyboardType={config.type === 'number' ? 'numeric' : 'default'}
                    autoCapitalize="none"
                    autoCorrect={false}
                    editable={!submitting}
                    className="rounded-lg border border-border bg-card px-3 py-3 text-foreground"
                  />
                )}

                {fieldErrors[fieldKey] ? (
                  <Text className="mt-1 text-sm text-red-500">
                    {fieldErrors[fieldKey]}
                  </Text>
                ) : null}
              </View>
            );
          })}

          {/* Run Report Button */}
          <Pressable
            className={`mt-6 items-center justify-center rounded-xl py-4 ${
              submitting ? 'bg-amber-700/50' : 'bg-amber-700'
            }`}
            onPress={() => void handleSubmit()}
            disabled={submitting}
          >
            {submitting ? (
              <View className="flex-row items-center">
                <ActivityIndicator color="#FFFFFF" size="small" />
                <Text className="ml-2 font-semibold text-white">Running report...</Text>
              </View>
            ) : (
              <Text className="font-semibold text-white">Run Report</Text>
            )}
          </Pressable>
        </View>

        {/* Report Result */}
        {reportResult !== null ? (
          <View className="mt-8">
            <Text className="mb-4 text-lg font-semibold text-foreground">
              Report Result
            </Text>
            {reportResult.trimStart().toLowerCase().startsWith('<') ? (
              <View
                className="overflow-hidden rounded-xl border border-border bg-card"
                style={{ height: 550 }}
              >
                <WebView
                  originWhitelist={['*']}
                  source={{ html: reportResult }}
                  javaScriptEnabled
                  domStorageEnabled
                  style={{ flex: 1 }}
                />
              </View>
            ) : (
              <View className="rounded-xl border border-border bg-card p-4">
                <Text className="text-foreground">{reportResult}</Text>
              </View>
            )}
          </View>
        ) : null}
      </ScrollView>
    </SafeAreaView>
  );
}
