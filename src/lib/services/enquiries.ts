import { post } from '../api';
import type { BulkEnquiryInput, BulkEnquiryResult } from '../types';

export const submitBulkEnquiry = (input: BulkEnquiryInput) =>
  post<BulkEnquiryResult>('/enquiries/bulk', input);
