
/**
 * Parse CSV content from buffer or string
 */
export class ImportService {
  /**
   * Parse CSV data
   * Accepts CSV format with headers in first row
   */
  static parseCSV(data: string): any[] {
    const lines = data.split('\n').filter(line => line.trim());
    if (lines.length < 2) {
      throw new Error('CSV file must contain headers and at least one data row');
    }

    const headers = lines[0].split(',').map((h: string) => h.trim());
    const rows: any[] = [];

    for (let i = 1; i < lines.length; i++) {
      const values = lines[i].split(',').map((v: string) => v.trim());
      const row: any = {};
      
      headers.forEach((header: string, index: number) => {
        row[header] = values[index] || null;
      });

      rows.push(row);
    }

    return rows;
  }

  /**
   * Parse tab-separated values (TSV) - used by Excel exports
   */
  static parseTSV(data: string): any[] {
    const lines = data.split('\n').filter(line => line.trim());
    if (lines.length < 2) {
      throw new Error('File must contain headers and at least one data row');
    }

    const headers = lines[0].split('\t').map((h: string) => h.trim());
    const rows: any[] = [];

    for (let i = 1; i < lines.length; i++) {
      const values = lines[i].split('\t').map((v: string) => v.trim());
      const row: any = {};
      
      headers.forEach((header: string, index: number) => {
        row[header] = values[index] || null;
      });

      rows.push(row);
    }

    return rows;
  }

  /**
   * Normalize column names to match database schema
   */
  static normalizeHeaders(data: any[]): any[] {
    if (!data || data.length === 0) return data;

    const headerMap: { [key: string]: string } = {
      // Product columns
      'Name': 'name',
      'Nom': 'name',
      'name': 'name',
      'Description': 'description',
      'description': 'description',
      'SKU': 'sku',
      'sku': 'sku',
      'Category': 'category',
      'Catégorie': 'category',
      'category': 'category',
      'Price HT': 'priceHT',
      'Price (HT)': 'priceHT',
      'priceHT': 'priceHT',
      'VAT Rate': 'vatRate',
      'Taux TVA': 'vatRate',
      'vatRate': 'vatRate',
      'Margin': 'margin',
      'Marge': 'margin',
      'margin': 'margin',
      'Quantity': 'quantity',
      'Quantité': 'quantity',
      'quantity': 'quantity',
      'Active': 'isActive',
      'Actif': 'isActive',
      'isActive': 'isActive',

      // Supplier columns
      'Supplier Name': 'name',
      'Nom Fournisseur': 'name',
      'Email': 'email',
      'email': 'email',
      'Phone': 'phone',
      'Téléphone': 'phone',
      'phone': 'phone',
      'Address': 'address',
      'Adresse': 'address',
      'address': 'address',
      'City': 'city',
      'Ville': 'city',
      'city': 'city',
      'Postal Code': 'postalCode',
      'Code Postal': 'postalCode',
      'postalCode': 'postalCode',
      'Country': 'country',
      'Pays': 'country',
      'country': 'country',
      'SIRET': 'siret',
      'siret': 'siret',
      'Payment Terms (days)': 'paymentTermsDays',
      'Délai de Paiement': 'paymentTermsDays',
      'paymentTermsDays': 'paymentTermsDays',
      'Payment Methods': 'paymentMethods',
      'Méthodes de Paiement': 'paymentMethods',
      'paymentMethods': 'paymentMethods',

      // Customer columns
      'Customer Name': 'name',
      'Nom Client': 'name',
      'Customer Email': 'email',
      'Email Client': 'email',
      'Customer Phone': 'phone',
      'Téléphone Client': 'phone',
      'Sector': 'sector',
      'Secteur': 'sector',
      'sector': 'sector',
      'Company Size': 'companySize',
      'Taille Entreprise': 'companySize',
      'companySize': 'companySize',
      'Tax ID': 'taxId',
      'Numéro TVA': 'taxId',
      'taxId': 'taxId',
      'Credit Limit': 'creditLimit',
      'Limite Crédit': 'creditLimit',
      'creditLimit': 'creditLimit',
    };

    return data.map((row: any) => {
      const normalizedRow: any = {};
      for (const [key, value] of Object.entries(row)) {
        const normalizedKey = headerMap[key] || key.toLowerCase();
        normalizedRow[normalizedKey] = value;
      }
      return normalizedRow;
    });
  }

  /**
   * Validate product data
   */
  static validateProductData(products: any[]): { valid: any[]; errors: string[] } {
    const valid: any[] = [];
    const errors: string[] = [];

    products.forEach((product, index) => {
      try {
        const row = index + 2; // +2 because row 1 is headers

        // Required fields
        if (!product.name || typeof product.name !== 'string') {
          errors.push(`Row ${row}: "name" is required and must be a string`);
          return;
        }

        if (!product.category || typeof product.category !== 'string') {
          errors.push(`Row ${row}: "category" is required and must be a string`);
          return;
        }

        const priceHT = parseFloat(product.priceHT);
        if (isNaN(priceHT) || priceHT < 0) {
          errors.push(`Row ${row}: "priceHT" must be a valid positive number`);
          return;
        }

        const vatRate = parseFloat(product.vatRate || '0');
        if (isNaN(vatRate) || vatRate < 0 || vatRate > 100) {
          errors.push(`Row ${row}: "vatRate" must be a number between 0 and 100`);
          return;
        }

        // Optional fields
        const margin = product.margin ? parseFloat(product.margin) : undefined;
        if (margin !== undefined && (isNaN(margin) || margin < 0)) {
          errors.push(`Row ${row}: "margin" must be a valid positive number`);
          return;
        }

        const quantity = product.quantity ? parseFloat(product.quantity) : undefined;
        if (quantity !== undefined && (isNaN(quantity) || quantity < 0)) {
          errors.push(`Row ${row}: "quantity" must be a valid positive number`);
          return;
        }

        valid.push({
          name: product.name.trim(),
          description: product.description?.trim() || null,
          sku: product.sku?.trim() || null,
          category: product.category.trim(),
          priceHT,
          vatRate,
          margin,
          quantity,
          isActive: product.isActive !== 'false' && product.isActive !== '0' && product.isActive !== 'no'
        });
      } catch (error) {
        errors.push(`Row ${index + 2}: ${error instanceof Error ? error.message : 'Unknown error'}`);
      }
    });

    return { valid, errors };
  }

  /**
   * Validate supplier data
   */
  static validateSupplierData(suppliers: any[]): { valid: any[]; errors: string[] } {
    const valid: any[] = [];
    const errors: string[] = [];

    suppliers.forEach((supplier, index) => {
      try {
        const row = index + 2; // +2 because row 1 is headers

        // Required fields
        if (!supplier.name || typeof supplier.name !== 'string') {
          errors.push(`Row ${row}: "name" is required and must be a string`);
          return;
        }

        if (!supplier.category || typeof supplier.category !== 'string') {
          errors.push(`Row ${row}: "category" is required and must be a string`);
          return;
        }

        // Optional numeric fields
        const paymentTermsDays = supplier.paymentTermsDays ? parseFloat(supplier.paymentTermsDays) : undefined;
        if (paymentTermsDays !== undefined && (isNaN(paymentTermsDays) || paymentTermsDays < 0)) {
          errors.push(`Row ${row}: "paymentTermsDays" must be a valid positive number`);
          return;
        }

        valid.push({
          name: supplier.name.trim(),
          email: supplier.email?.trim() || null,
          phone: supplier.phone?.trim() || null,
          address: supplier.address?.trim() || null,
          city: supplier.city?.trim() || null,
          postalCode: supplier.postalCode?.trim() || null,
          country: supplier.country?.trim() || null,
          siret: supplier.siret?.trim() || null,
          category: supplier.category.trim(),
          paymentTermsDays,
          paymentMethods: supplier.paymentMethods?.trim() || null,
          isActive: supplier.isActive !== 'false' && supplier.isActive !== '0' && supplier.isActive !== 'no'
        });
      } catch (error) {
        errors.push(`Row ${index + 2}: ${error instanceof Error ? error.message : 'Unknown error'}`);
      }
    });

    return { valid, errors };
  }

  /**
   * Validate customer data
   */
  static validateCustomerData(customers: any[]): { data: any[]; errors: any[]; warnings: any[] } {
    const validData: any[] = [];
    const errors: any[] = [];
    const warnings: any[] = [];

    customers.forEach((customer, index) => {
      try {
        const row = index + 2; // +2 because row 1 is headers

        // Required fields
        if (!customer.name || typeof customer.name !== 'string') {
          errors.push({ row, message: '"name" is required and must be a string' });
          return;
        }

        if (!customer.email || typeof customer.email !== 'string') {
          errors.push({ row, message: '"email" is required and must be a string' });
          return;
        }

        // Validate email format
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        if (!emailRegex.test(customer.email)) {
          errors.push({ row, message: '"email" must be a valid email address' });
          return;
        }

        // Optional numeric fields
        const paymentTermsDays = customer.paymentTermsDays ? parseInt(customer.paymentTermsDays) : 30;
        if (isNaN(paymentTermsDays) || paymentTermsDays < 0) {
          errors.push({ row, message: '"paymentTermsDays" must be a valid positive number' });
          return;
        }

        const creditLimit = customer.creditLimit ? parseFloat(customer.creditLimit) : undefined;
        if (creditLimit !== undefined && (isNaN(creditLimit) || creditLimit < 0)) {
          errors.push({ row, message: '"creditLimit" must be a valid positive number' });
          return;
        }

        // Validate companySize if provided
        const validSizes = ['small', 'medium', 'large'];
        if (customer.companySize && !validSizes.includes(customer.companySize.toLowerCase())) {
          warnings.push({ row, message: `"companySize" should be one of: ${validSizes.join(', ')}` });
        }

        validData.push({
          name: customer.name.trim(),
          email: customer.email.trim(),
          phone: customer.phone?.trim() || null,
          address: customer.address?.trim() || null,
          postalCode: customer.postalCode?.trim() || null,
          city: customer.city?.trim() || null,
          country: customer.country?.trim() || null,
          sector: customer.sector?.trim() || null,
          companySize: customer.companySize?.toLowerCase() || null,
          taxId: customer.taxId?.trim() || null,
          paymentTermsDays,
          paymentMethods: customer.paymentMethods?.split(',').map((m: string) => m.trim()) || ['transfer'],
          creditLimit,
          isActive: customer.isActive !== 'false' && customer.isActive !== '0' && customer.isActive !== 'no'
        });
      } catch (error) {
        errors.push({ row: index + 2, message: error instanceof Error ? error.message : 'Unknown error' });
      }
    });

    return { data: validData, errors, warnings };
}}
