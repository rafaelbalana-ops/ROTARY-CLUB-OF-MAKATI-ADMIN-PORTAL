import { MembershipApplication, ContactMessage, BookRequest, InterviewSchedule, AdminNote } from '../types';

// Server-side Base44 configuration using environment variables with reliable fallback
const BASE44_APP_ID = process.env.BASE44_APP_ID || '6a72d8f1f6ea4b690fe14bb8';
const BASE44_API_KEY = process.env.BASE44_API_KEY || '288afa842f464234b92e6aa0b803e70b';
const BASE44_BASE_URL = process.env.BASE44_SERVER_URL
  ? `${process.env.BASE44_SERVER_URL.replace(/\/$/, '')}/api`
  : 'https://rotary-club-of-makati-membership-po-0fe14bb8.base44.app/api';

function getHeaders(): Record<string, string> {
  return {
    'Content-Type': 'application/json',
    'Accept': 'application/json',
    'api_key': BASE44_API_KEY,
  };
}

/**
 * Fetch all membership applications directly from the real Base44 database
 */
export async function serverFetchApplications(): Promise<MembershipApplication[]> {
  try {
    const url = `${BASE44_BASE_URL}/entities/MembershipApplication?sort_by=-created_date`;
    const res = await fetch(url, {
      method: 'GET',
      headers: getHeaders(),
    });

    if (!res.ok) {
      const errorText = await res.text();
      console.error(`[Base44 Error] Fetch applications failed (HTTP ${res.status}):`, errorText);
      return [];
    }

    const data: any = await res.json();
    const records = Array.isArray(data) ? data : data.records || data.data || [];
    return records;
  } catch (err: any) {
    console.error('[Base44 Error] Exception in serverFetchApplications:', err.message || err);
    return [];
  }
}

/**
 * Get a single membership application by ID
 */
export async function serverGetApplication(id: string): Promise<MembershipApplication | null> {
  try {
    const url = `${BASE44_BASE_URL}/entities/MembershipApplication/${encodeURIComponent(id)}`;
    const res = await fetch(url, {
      method: 'GET',
      headers: getHeaders(),
    });

    if (!res.ok) {
      const errorText = await res.text();
      console.error(`[Base44 Error] Get application ${id} failed (HTTP ${res.status}):`, errorText);
      return null;
    }

    return await res.json();
  } catch (err: any) {
    console.error(`[Base44 Error] Exception in serverGetApplication (${id}):`, err.message || err);
    return null;
  }
}

/**
 * Create a new membership application in Base44
 */
export async function serverCreateApplication(
  payload: Partial<MembershipApplication>
): Promise<MembershipApplication | null> {
  try {
    const url = `${BASE44_BASE_URL}/entities/MembershipApplication`;
    const res = await fetch(url, {
      method: 'POST',
      headers: getHeaders(),
      body: JSON.stringify(payload),
    });

    if (!res.ok) {
      const errorText = await res.text();
      console.error(`[Base44 Error] Create application failed (HTTP ${res.status}):`, errorText);
      return null;
    }

    return await res.json();
  } catch (err: any) {
    console.error('[Base44 Error] Exception in serverCreateApplication:', err.message || err);
    return null;
  }
}

/**
 * Update an existing membership application in Base44
 */
export async function serverUpdateApplication(
  id: string,
  payload: Partial<MembershipApplication>
): Promise<MembershipApplication | null> {
  try {
    const url = `${BASE44_BASE_URL}/entities/MembershipApplication/${encodeURIComponent(id)}`;
    const res = await fetch(url, {
      method: 'PUT',
      headers: getHeaders(),
      body: JSON.stringify(payload),
    });

    if (!res.ok) {
      const errorText = await res.text();
      console.error(`[Base44 Error] Update application ${id} failed (HTTP ${res.status}):`, errorText);
      return null;
    }

    return await res.json();
  } catch (err: any) {
    console.error(`[Base44 Error] Exception in serverUpdateApplication (${id}):`, err.message || err);
    return null;
  }
}

/**
 * Delete a membership application from Base44
 */
export async function serverDeleteApplication(id: string): Promise<boolean> {
  try {
    const url = `${BASE44_BASE_URL}/entities/MembershipApplication/${encodeURIComponent(id)}`;
    const res = await fetch(url, {
      method: 'DELETE',
      headers: getHeaders(),
    });

    if (!res.ok && res.status !== 404) {
      const errorText = await res.text();
      console.error(`[Base44 Error] Delete application ${id} failed (HTTP ${res.status}):`, errorText);
      return false;
    }

    return true;
  } catch (err: any) {
    console.error(`[Base44 Error] Exception in serverDeleteApplication (${id}):`, err.message || err);
    return false;
  }
}

/**
 * Fetch contact messages from Base44
 */
export async function serverFetchContactMessages(): Promise<ContactMessage[]> {
  try {
    const url = `${BASE44_BASE_URL}/entities/ContactMessage?sort_by=-created_date`;
    const res = await fetch(url, {
      method: 'GET',
      headers: getHeaders(),
    });

    if (!res.ok) return [];
    const data: any = await res.json();
    return Array.isArray(data) ? data : data.records || data.data || [];
  } catch (err: any) {
    console.error('[Base44 Error] Exception in serverFetchContactMessages:', err.message || err);
    return [];
  }
}

/**
 * Fetch book requests from Base44
 */
export async function serverFetchBookRequests(): Promise<BookRequest[]> {
  try {
    const url = `${BASE44_BASE_URL}/entities/BookRequest?sort_by=-created_date`;
    const res = await fetch(url, {
      method: 'GET',
      headers: getHeaders(),
    });

    if (!res.ok) return [];
    const data: any = await res.json();
    return Array.isArray(data) ? data : data.records || data.data || [];
  } catch (err: any) {
    console.error('[Base44 Error] Exception in serverFetchBookRequests:', err.message || err);
    return [];
  }
}
