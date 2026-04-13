import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { BehaviorSubject, Observable, Subject } from 'rxjs';
import { tap, debounceTime, distinctUntilChanged } from 'rxjs/operators';
import {
  Expense,
  ExpenseCategory,
  CreateExpenseDTO,
  CreateExpenseCategoryDTO,
  ExpenseListResponse,
  AnomalyListResponse,
  ExpenseStatistics,
  ExpenseAnomaly,
} from '../models/expense.model';

@Injectable({
  providedIn: 'root',
})
export class ExpenseService {
  private apiUrl = '/api/expenses';
  private categoryUrl = `${this.apiUrl}/categories`;

  // Observable subjects
  private expensesSubject$ = new BehaviorSubject<Expense[]>([]);
  private categoriesSubject$ = new BehaviorSubject<ExpenseCategory[]>([]);
  private anomaliesSubject$ = new BehaviorSubject<ExpenseAnomaly[]>([]);
  private loadingSubject$ = new BehaviorSubject<boolean>(false);

  public expenses$ = this.expensesSubject$.asObservable();
  public categories$ = this.categoriesSubject$.asObservable();
  public anomalies$ = this.anomaliesSubject$.asObservable();
  public loading$ = this.loadingSubject$.asObservable();

  // Search debounce
  private searchSubject$ = new Subject<string>();

  constructor(private http: HttpClient) {
    this.initializeSearchDebounce();
    this.loadCategories();
  }

  // ════════════════════════════════════════════════════════════
  // 📋 DÉPENSES
  // ════════════════════════════════════════════════════════════

  /**
   * Créer une nouvelle dépense
   */
  createExpense(expense: CreateExpenseDTO): Observable<{ message: string; expense: Expense }> {
    this.setLoading(true);
    return this.http.post<{ message: string; expense: Expense }>(`${this.apiUrl}`, expense).pipe(
      tap(() => {
        this.setLoading(false);
        this.loadExpenses();
      })
    );
  }

  /**
   * Récupérer les dépenses avec filtres
   */
  getExpenses(filters?: {
    categoryId?: string;
    supplierId?: string;
    status?: string;
    hasAnomaly?: boolean;
    startDate?: Date;
    endDate?: Date;
    search?: string;
    limit?: number;
    offset?: number;
  }): Observable<ExpenseListResponse> {
    this.setLoading(true);

    let params = new HttpParams();
    if (filters) {
      if (filters.categoryId) params = params.set('categoryId', filters.categoryId);
      if (filters.supplierId) params = params.set('supplierId', filters.supplierId);
      if (filters.status) params = params.set('status', filters.status);
      if (filters.hasAnomaly !== undefined) params = params.set('hasAnomaly', String(filters.hasAnomaly));
      if (filters.startDate) params = params.set('startDate', filters.startDate.toISOString());
      if (filters.endDate) params = params.set('endDate', filters.endDate.toISOString());
      if (filters.search) params = params.set('search', filters.search);
      if (filters.limit) params = params.set('limit', String(filters.limit));
      if (filters.offset) params = params.set('offset', String(filters.offset));
    }

    return this.http.get<ExpenseListResponse>(`${this.apiUrl}`, { params }).pipe(
      tap((response) => {
        this.expensesSubject$.next(response.expenses);
        this.setLoading(false);
      })
    );
  }

  /**
   * Charger les dépenses sans filtres (refresh)
   */
  loadExpenses(): void {
    this.getExpenses({ limit: 100, offset: 0 }).subscribe();
  }

  /**
   * Récupérer une dépense par ID
   */
  getExpenseById(expenseId: string): Observable<Expense> {
    return this.http.get<Expense>(`${this.apiUrl}/${expenseId}`);
  }

  /**
   * Mettre à jour une dépense
   */
  updateExpense(expenseId: string, data: Partial<Expense>): Observable<{ message: string; expense: Expense }> {
    this.setLoading(true);
    return this.http.patch<{ message: string; expense: Expense }>(`${this.apiUrl}/${expenseId}`, data).pipe(
      tap(() => {
        this.setLoading(false);
        this.loadExpenses();
      })
    );
  }

  /**
   * Valider une dépense
   */
  validateExpense(expenseId: string, notes?: string): Observable<{ message: string; expense: Expense }> {
    this.setLoading(true);
    return this.http
      .post<{ message: string; expense: Expense }>(`${this.apiUrl}/${expenseId}/validate`, { notes })
      .pipe(
        tap(() => {
          this.setLoading(false);
          this.loadExpenses();
        })
      );
  }

  /**
   * Rejeter une dépense
   */
  rejectExpense(expenseId: string, reason: string): Observable<{ message: string; expense: Expense }> {
    this.setLoading(true);
    return this.http
      .post<{ message: string; expense: Expense }>(`${this.apiUrl}/${expenseId}/reject`, { reason })
      .pipe(
        tap(() => {
          this.setLoading(false);
          this.loadExpenses();
        })
      );
  }

  /**
   * Supprimer une dépense
   */
  deleteExpense(expenseId: string): Observable<{ message: string }> {
    this.setLoading(true);
    return this.http.delete<{ message: string }>(`${this.apiUrl}/${expenseId}`).pipe(
      tap(() => {
        this.setLoading(false);
        this.loadExpenses();
      })
    );
  }

  // ════════════════════════════════════════════════════════════
  // 🏷️ CATÉGORIES
  // ════════════════════════════════════════════════════════════

  /**
   * Créer une catégorie
   */
  createCategory(category: CreateExpenseCategoryDTO): Observable<{ message: string; category: ExpenseCategory }> {
    this.setLoading(true);
    return this.http.post<{ message: string; category: ExpenseCategory }>(`${this.categoryUrl}`, category).pipe(
      tap(() => {
        this.setLoading(false);
        this.loadCategories();
      })
    );
  }

  /**
   * Récupérer les catégories
   */
  getCategories(): Observable<ExpenseCategory[]> {
    this.setLoading(true);
    return this.http.get<ExpenseCategory[]>(`${this.categoryUrl}`).pipe(
      tap((categories) => {
        this.categoriesSubject$.next(categories);
        this.setLoading(false);
      })
    );
  }

  /**
   * Charger les catégories (refresh)
   */
  loadCategories(): void {
    this.getCategories().subscribe();
  }

  /**
   * Mettre à jour une catégorie
   */
  updateCategory(
    categoryId: string,
    data: Partial<ExpenseCategory>
  ): Observable<{ message: string; category: ExpenseCategory }> {
    this.setLoading(true);
    return this.http
      .patch<{ message: string; category: ExpenseCategory }>(`${this.categoryUrl}/${categoryId}`, data)
      .pipe(
        tap(() => {
          this.setLoading(false);
          this.loadCategories();
        })
      );
  }

  /**
   * Supprimer une catégorie
   */
  deleteCategory(categoryId: string): Observable<{ message: string }> {
    this.setLoading(true);
    return this.http.delete<{ message: string }>(`${this.categoryUrl}/${categoryId}`).pipe(
      tap(() => {
        this.setLoading(false);
        this.loadCategories();
      })
    );
  }

  /**
   * Initialiser les catégories par défaut
   */
  initializeDefaultCategories(): Observable<{ message: string; categories: ExpenseCategory[] }> {
    this.setLoading(true);
    return this.http
      .post<{ message: string; categories: ExpenseCategory[] }>(`${this.categoryUrl}/init-defaults`, {})
      .pipe(
        tap(() => {
          this.setLoading(false);
          this.loadCategories();
        })
      );
  }

  // ════════════════════════════════════════════════════════════
  // 🚨 ANOMALIES
  // ════════════════════════════════════════════════════════════

  /**
   * Récupérer les anomalies
   */
  getAnomalies(filters?: {
    type?: string;
    severity?: string;
    status?: string;
    startDate?: Date;
    endDate?: Date;
    limit?: number;
    offset?: number;
  }): Observable<AnomalyListResponse> {
    this.setLoading(true);

    let params = new HttpParams().set('', 'list');
    if (filters) {
      if (filters.type) params = params.set('type', filters.type);
      if (filters.severity) params = params.set('severity', filters.severity);
      if (filters.status) params = params.set('status', filters.status);
      if (filters.startDate) params = params.set('startDate', filters.startDate.toISOString());
      if (filters.endDate) params = params.set('endDate', filters.endDate.toISOString());
      if (filters.limit) params = params.set('limit', String(filters.limit));
      if (filters.offset) params = params.set('offset', String(filters.offset));
    }

    return this.http.get<AnomalyListResponse>(`${this.apiUrl}/anomalies/list`, { params }).pipe(
      tap((response) => {
        this.anomaliesSubject$.next(response.anomalies);
        this.setLoading(false);
      })
    );
  }

  /**
   * Charger les anomalies (refresh)
   */
  loadAnomalies(): void {
    this.getAnomalies({ limit: 50, offset: 0 }).subscribe();
  }

  /**
   * Marquer une anomalie comme faux positif
   */
  markAnomalyAsFalsePositive(
    expenseId: string,
    anomalyId: string,
    comment?: string
  ): Observable<{ message: string; anomaly: ExpenseAnomaly }> {
    this.setLoading(true);
    return this.http
      .post<{ message: string; anomaly: ExpenseAnomaly }>(
        `${this.apiUrl}/${expenseId}/anomalies/${anomalyId}/false-positive`,
        { comment }
      )
      .pipe(
        tap(() => {
          this.setLoading(false);
          this.loadAnomalies();
        })
      );
  }

  /**
   * Lancer la détection d'anomalies manuellement
   */
  runAnomalyDetection(): Observable<{ message: string; count: number; anomalies: ExpenseAnomaly[] }> {
    this.setLoading(true);
    return this.http
      .post<{ message: string; count: number; anomalies: ExpenseAnomaly[] }>(`${this.apiUrl}/anomalies/detect`, {})
      .pipe(
        tap(() => {
          this.setLoading(false);
          this.loadAnomalies();
        })
      );
  }

  // ════════════════════════════════════════════════════════════
  // 📊 STATISTIQUES
  // ════════════════════════════════════════════════════════════

  /**
   * Récupérer les statistiques des dépenses
   */
  getStatistics(startDate?: Date, endDate?: Date): Observable<ExpenseStatistics> {
    let params = new HttpParams();
    if (startDate) params = params.set('startDate', startDate.toISOString());
    if (endDate) params = params.set('endDate', endDate.toISOString());

    return this.http.get<ExpenseStatistics>(`${this.apiUrl}/statistics`, { params });
  }

  // ════════════════════════════════════════════════════════════
  // 🔧 HELPERS
  // ════════════════════════════════════════════════════════════

  private setLoading(value: boolean): void {
    this.loadingSubject$.next(value);
  }

  private initializeSearchDebounce(): void {
    this.searchSubject$
      .pipe(debounceTime(300), distinctUntilChanged())
      .subscribe((searchTerm) => {
        this.loadExpenses();
      });
  }

  searchExpenses(searchTerm: string): void {
    this.searchSubject$.next(searchTerm);
  }
}
