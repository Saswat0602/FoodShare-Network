/**
 * Utility for building URL parameters from filter objects
 * Eliminates repetitive if statements and provides a clean, maintainable approach
 */

export interface ParamMapping {
  key: string;
  value: any;
  isArray?: boolean;
  checkUndefined?: boolean;
  transform?: (value: any) => string;
}

export interface FilterObject {
  [key: string]: any;
}

export class ParamBuilder {
  /**
   * Build URLSearchParams from a filter object using parameter mappings
   * @param filterObject - The object containing filter values
   * @param mappings - Array of parameter mappings defining how to process each field
   * @returns URLSearchParams object
   */
  static buildParams(filterObject: FilterObject, mappings: ParamMapping[]): URLSearchParams {
    const params = new URLSearchParams();

    mappings.forEach(({ key, value, isArray, checkUndefined, transform }) => {
      const fieldValue = filterObject[key];
      
      if (this.shouldIncludeValue(fieldValue, checkUndefined)) {
        if (isArray && Array.isArray(fieldValue)) {
          fieldValue.forEach(item => {
            const processedValue = transform ? transform(item) : item.toString();
            params.append(key, processedValue);
          });
        } else {
          const processedValue = transform ? transform(fieldValue) : fieldValue.toString();
          params.append(key, processedValue);
        }
      }
    });

    return params;
  }

  /**
   * Build URLSearchParams from a simple key-value object
   * @param filterObject - Simple object with key-value pairs
   * @param excludeKeys - Keys to exclude from the parameters
   * @returns URLSearchParams object
   */
  static buildSimpleParams(filterObject: FilterObject, excludeKeys: string[] = []): URLSearchParams {
    const params = new URLSearchParams();

    Object.entries(filterObject).forEach(([key, value]) => {
      if (!excludeKeys.includes(key) && this.shouldIncludeValue(value)) {
        if (Array.isArray(value)) {
          value.forEach(item => params.append(key, item.toString()));
        } else {
          params.append(key, value.toString());
        }
      }
    });

    return params;
  }

  /**
   * Check if a value should be included in the parameters
   * @param value - The value to check
   * @param checkUndefined - Whether to check for undefined specifically
   * @returns boolean indicating if the value should be included
   */
  private static shouldIncludeValue(value: any, checkUndefined?: boolean): boolean {
    if (checkUndefined) {
      return value !== undefined;
    }
    return value !== undefined && value !== null && value !== '';
  }

  /**
   * Create parameter mappings for common filter patterns
   * @param filterObject - The filter object
   * @param arrayFields - Fields that should be treated as arrays
   * @param booleanFields - Fields that should check for undefined (boolean fields)
   * @returns Array of parameter mappings
   */
  static createMappings(
    filterObject: FilterObject,
    arrayFields: string[] = [],
    booleanFields: string[] = []
  ): ParamMapping[] {
    return Object.keys(filterObject).map(key => ({
      key,
      value: filterObject[key],
      isArray: arrayFields.includes(key),
      checkUndefined: booleanFields.includes(key)
    }));
  }
}
