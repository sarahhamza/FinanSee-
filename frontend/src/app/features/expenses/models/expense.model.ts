export interface Expense {
  id: string;
  tenantId: string;
  categoryId: string;
  supplierId?: string;
  supplierName: string;
  amount: number;
  amountHT: number;
  vatRate: number;
  vatAmount: number;
  expenseDate: Date | string;
  description?: string;
  reference?: string;
  status: 'pending' | 'categorized' | 'validated' | 'rejected';
  hasAnomaly: boolean;
  anomalyType: 'supplier_outlier' | 'category_outlier' | 'duplicate' | 'none';
  anomalyScore: number;
  isFalsePositive: boolean;
  notes?: string;
  internalNotes?: string;
  createdBy: string;
  validatedBy?: string;
  validatedAt?: Date | string;
  creator?: any;
  validator?: any;
  category?: ExpenseCategory;
  attachments?: ExpenseAttachment[];
  anomalies?: ExpenseAnomaly[];
  createdAt?: Date | string;
  updatedAt?: Date | string;
}

export interface ExpenseCategory {
  id: string;
  tenantId: string;
  name: string;
  description?: string;
  color: string;
  icon?: string;
  isDefault: boolean;
  createdBy: string;
  updatedBy?: string;
  createdAt?: Date | string;
  updatedAt?: Date | string;
}

export interface ExpenseAttachment {
  id: string;
  expenseId: string;
  tenantId: string;
  fileName: string;
  mimeType: string;
  size: number;
  storagePath: string;
  storageType: 'local' | 's3' | 'azure';
  url?: string;
  uploadedBy: string;
  uploadedAt: Date | string;
}

export interface ExpenseAnomaly {
  id: string;
  tenantId: string;
  expenseId: string;
  type: 'supplier_outlier' | 'category_outlier' | 'unusual_timing' | 'duplicate_pattern';
  severity: 'low' | 'medium' | 'high' | 'critical';
  score: number;
  description: string;
  details?: any;
  supplierId?: string;
  categoryId?: string;
  status: 'flagged' | 'reviewed' | 'resolved' | 'ignored';
  isFalsePositive: boolean;
  reviewedBy?: string;
  reviewedAt?: Date | string;
  reviewComment?: string;
  detectedAt: Date | string;
  expense?: Expense;
}

export interface CreateExpenseDTO {
  categoryId: string;
  supplierId?: string;
  supplierName: string;
  amountHT: number;
  vatRate?: number;
  expenseDate: Date | string;
  description?: string;
  reference?: string;
  notes?: string;
}

export interface CreateExpenseCategoryDTO {
  name: string;
  description?: string;
  color?: string;
  icon?: string;
  isDefault?: boolean;
}

export interface ExpenseListResponse {
  count: number;
  expenses: Expense[];
}

export interface AnomalyListResponse {
  count: number;
  anomalies: ExpenseAnomaly[];
}

export interface ExpenseStatistics {
  overall: any[];
  byCategory: any[];
  anomalies: any[];
}

export interface CreateCategoryDTO extends CreateExpenseCategoryDTO {}

export interface UpdateExpenseDTO {
  categoryId?: string;
  supplierId?: string;
  supplierName?: string;
  amountHT?: number;
  vatRate?: number;
  expenseDate?: Date | string;
  description?: string;
  reference?: string;
  notes?: string;
}
