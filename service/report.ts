// import * as SecureStore from 'expo-secure-store';

// const API = process.env.EXPO_PUBLIC_API_URL;

// export async function getallReport() {
//   const sessionId = await SecureStore.getItemAsync('session_id');

//   if (!sessionId) {
//     throw new Error('Session ID not found. Please sign in again.');
//   }

//   const response = await fetch(`${API}/reports`, {
//     method: 'GET',
//     headers: {
//       'Content-Type': 'application/json',
//       'Fineract-Platform-TenantId': 'default',
//       'X-API-Key': process.env.EXPO_PUBLIC_API_KEY,
//       'X-Session-ID': sessionId,
//     },
//   });

//   if (!response.ok) {
//     const errorText = await response.text();

//     throw new Error(
//       `Failed to fetch reports (${response.status}): ${errorText}`
//     );
//   }

//   console.log('Response from getallReport:', response);

//   return response.json();
// }

// export async function getallReportById(id: string | number) {
//   const sessionId = await SecureStore.getItemAsync('session_id');

//   const result = await fetch(`${API}/reports/${id}`, {
//     method: 'GET',
//     headers: {
//       'Content-Type': 'application/json',
//       'Fineract-Platform-TenantId': 'default',
//       'X-Session-ID': sessionId,
//     },
//   });

//   if (!result.ok) {
//     const errorText = await result.text();

//     throw new Error(
//       `Failed to fetch reports (${result.status}): ${errorText}`
//     );
//   }

//   console.log('Response from getallReport:', result);

//   return result.json();
// }


// // export async function submitReport(reportId: string | number, parameters: Record<string, any>) {
// //   const authKey = await SecureStore.getItemAsync('auth_key');

// //   const response = await fetch(`${API}/runreports/${encodeURIComponent(reportId)}`, {
// //     method: 'POST',
// //     headers: {
// //       Authorization: `Basic ${authKey}`,
// //       'Content-Type': 'application/json',
// //       'Fineract-Platform-TenantId': 'default',
// //     },
// //     body: JSON.stringify(parameters),
// //   });

// //   if (!response.ok) {
// //     const errorText = await response.text();

// //     throw new Error(
// //       `Failed to submit report (${response.status}): ${errorText}`
// //     );
// //   }

// //   return response.json();
// // } 

// export async function runReport(
//   reportName: string,
//   parameters: Record<string, string>
// ) {
//   const sessionId = await SecureStore.getItemAsync('session_id');

//   if (!sessionId) {
//     throw new Error('Session ID not found. Please sign in again.');
//   }

//   const queryParams = new URLSearchParams();

//   Object.entries(parameters).forEach(([key, value]) => {
//     if (value !== null && value !== undefined && value !== '') {
//       const parameterName = key.startsWith('R_')
//         ? key
//         : `R_${key}`;

//       queryParams.set(parameterName, value);
//     }
//   });

//   // Add standard parameters only when branch exists
//   if (Object.prototype.hasOwnProperty.call(parameters, 'branch')) {
//     queryParams.append('output-type', 'HTML');
//     queryParams.append('tenantIdentifier', 'default');
//     queryParams.append('locale', 'en');
//     queryParams.append('dateFormat', 'dd MMMM yyyy');
//   }

//   const queryString = queryParams.toString();

//   const url = `${API}/runreports/${encodeURIComponent(reportName)}` + (queryString ? `?${queryString}` : '');

//   const response = await fetch(url, {
//     method: 'GET',
//     headers: {
//       'X-Session-ID': sessionId,
//       'Fineract-Platform-TenantId': 'default',
//       Accept: 'text/html',
//     },
//   });

//   const responseText = await response.text();

//   if (!response.ok) {
//     throw new Error(
//       `Failed to run report (${response.status}): ${responseText}`
//     );
//   }

//   return responseText;
// }



import * as SecureStore from 'expo-secure-store';

const API = process.env.EXPO_PUBLIC_API_URL;
const API_KEY = process.env.EXPO_PUBLIC_API_KEY;
const TENANT_ID = 'default';

if (!API) {
  throw new Error('EXPO_PUBLIC_API_URL is not configured.');
}

async function getAuthHeaders(
  accept = 'application/json'
): Promise<Record<string, string>> {
  const sessionId = await SecureStore.getItemAsync('session_id');

  if (!sessionId) {
    throw new Error('Session ID not found. Please sign in again.');
  }

  return {
    Accept: accept,
    'Content-Type': 'application/json',
    'Fineract-Platform-TenantId': TENANT_ID,
    'X-Session-ID': sessionId,
    ...(API_KEY ? { 'X-API-Key': API_KEY } : {}),
  };
}

/**
 * Handle API responses
 */
async function handleResponse(response: Response) {
  const responseText = await response.text();

  if (!response.ok) {
    throw new Error(
      `API Error (${response.status}): ${responseText || response.statusText}`
    );
  }

  if (!responseText) {
    return null;
  }

  try {
    return JSON.parse(responseText);
  } catch {
    return responseText;
  }
}

/**
 * Get all reports
 */
export async function getallReport() {
  const headers = await getAuthHeaders();

  const response = await fetch(`${API}/reports`, {
    method: 'GET',
    headers,
  });

  // if (!response.useReport)

  return handleResponse(response);
}

export async function getallReportById(id: string | number) {
  if (!id) {
    throw new Error('Report ID is required.');
  }

  const headers = await getAuthHeaders();

  const response = await fetch(
    `${API}/reports/${encodeURIComponent(String(id))}`,
    {
      method: 'GET',
      headers,
    }
  );

  return handleResponse(response);
}

/**
 * Load report parameter options.
 * Supports absolute URLs and API-relative endpoints.
 */
export async function getReportParameterOptions(endpoint: string) {
  if (!endpoint?.trim()) {
    throw new Error('Parameter endpoint is required.');
  }

  const headers = await getAuthHeaders();

  const url = /^https?:\/\//i.test(endpoint)
    ? endpoint
    : `${API}${endpoint.startsWith('/') ? '' : '/'}${endpoint}`;

  const response = await fetch(url, {
    method: 'GET',
    headers,
  });

  return handleResponse(response);
}

/**
 * Run report
 */
export async function runReport(
  reportName: string,
  parameters: Record<string, string | number | boolean | null | undefined>,
  reportType: string
) {
  if (!reportName?.trim()) {
    throw new Error('Report name is required.');
  }

  const headers = await getAuthHeaders('text/html');
  const queryParams = new URLSearchParams();

  // Report parameters
  Object.entries(parameters).forEach(([key, value]) => {
    if (value !== null && value !== undefined && value !== '') {
      const parameterName = key.startsWith('R_')
        ? key
        : `R_${key}`;

      queryParams.set(parameterName, String(value));
    }
  });

  // Standard Pentaho parameters
  if (reportType === 'Pentaho') {
    queryParams.set('output-type', 'HTML');
    queryParams.set('tenantIdentifier', TENANT_ID);
    queryParams.set('locale', 'en');
    queryParams.set('dateFormat', 'dd MMMM yyyy');
  }

  const url =
    `${API}/runreports/${encodeURIComponent(reportName)}` +
    `?${queryParams.toString()}`;

  const response = await fetch(url, {
    method: 'GET',
    headers,
  });

  return handleResponse(response);
}
