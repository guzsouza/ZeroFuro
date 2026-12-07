/**
 * Types that mirror the tables in supabase/migrations.
 *
 * Written by hand for now, following the shape that `supabase gen types` produces,
 * so it can be replaced by the generated file later (issue #10).
 */

export type TransactionType = 'income' | 'expense';

/** 'in' = entry (purchase, return), 'out' = exit (sale, loss). */
export type StockMovementType = 'in' | 'out';

export type Database = {
  public: {
    Tables: {
      profiles: {
        Row: {
          id: string;
          updated_at: string;
          full_name: string | null;
          avatar_url: string | null;
        };
        Insert: {
          id: string;
          updated_at?: string;
          full_name?: string | null;
          avatar_url?: string | null;
        };
        Update: {
          id?: string;
          updated_at?: string;
          full_name?: string | null;
          avatar_url?: string | null;
        };
        Relationships: [];
      };
      categories: {
        Row: {
          id: string;
          created_at: string;
          name: string;
          icon: string | null;
          type: TransactionType;
          user_id: string | null;
        };
        Insert: {
          id?: string;
          created_at?: string;
          name: string;
          icon?: string | null;
          type: TransactionType;
          user_id?: string | null;
        };
        Update: {
          id?: string;
          created_at?: string;
          name?: string;
          icon?: string | null;
          type?: TransactionType;
          user_id?: string | null;
        };
        Relationships: [];
      };
      transactions: {
        Row: {
          id: string;
          created_at: string;
          description: string;
          amount: number;
          date: string;
          type: TransactionType;
          category_id: string | null;
          user_id: string;
        };
        Insert: {
          id?: string;
          created_at?: string;
          description: string;
          amount: number;
          date: string;
          type: TransactionType;
          category_id?: string | null;
          user_id: string;
        };
        Update: {
          id?: string;
          created_at?: string;
          description?: string;
          amount?: number;
          date?: string;
          type?: TransactionType;
          category_id?: string | null;
          user_id?: string;
        };
        Relationships: [
          {
            foreignKeyName: 'transactions_category_id_fkey';
            columns: ['category_id'];
            isOneToOne: false;
            referencedRelation: 'categories';
            referencedColumns: ['id'];
          },
        ];
      };
      products: {
        Row: {
          id: string;
          created_at: string;
          updated_at: string;
          user_id: string;
          name: string;
          code: string | null;
          unit: string;
          cost_price: number;
          sale_price: number;
          /** Kept in sync by triggers on stock_movements. Read-only for the app. */
          quantity: number;
          min_quantity: number;
        };
        Insert: {
          id?: string;
          created_at?: string;
          updated_at?: string;
          user_id: string;
          name: string;
          code?: string | null;
          unit?: string;
          cost_price?: number;
          sale_price?: number;
          /** Initial stock. Logged as an "Estoque inicial" movement. */
          quantity?: number;
          min_quantity?: number;
        };
        /** Only these columns can be updated (column privileges in the migration). */
        Update: {
          name?: string;
          code?: string | null;
          unit?: string;
          cost_price?: number;
          sale_price?: number;
          min_quantity?: number;
        };
        Relationships: [];
      };
      stock_movements: {
        Row: {
          id: string;
          created_at: string;
          user_id: string;
          product_id: string;
          type: StockMovementType;
          quantity: number;
          unit_price: number | null;
          date: string;
          note: string | null;
          transaction_id: string | null;
        };
        Insert: {
          id?: string;
          created_at?: string;
          user_id: string;
          product_id: string;
          type: StockMovementType;
          quantity: number;
          unit_price?: number | null;
          date?: string;
          note?: string | null;
          transaction_id?: string | null;
        };
        /** Movements are a history and cannot be updated. */
        Update: Record<string, never>;
        Relationships: [
          {
            foreignKeyName: 'stock_movements_product_id_fkey';
            columns: ['product_id'];
            isOneToOne: false;
            referencedRelation: 'products';
            referencedColumns: ['id'];
          },
          {
            foreignKeyName: 'stock_movements_transaction_id_fkey';
            columns: ['transaction_id'];
            isOneToOne: false;
            referencedRelation: 'transactions';
            referencedColumns: ['id'];
          },
        ];
      };
    };
    Views: Record<never, never>;
    Functions: {
      register_stock_movement: {
        Args: {
          p_product_id: string;
          p_type: StockMovementType;
          p_quantity: number;
          p_unit_price?: number | null;
          p_date?: string | null;
          p_note?: string | null;
          p_create_transaction?: boolean;
        };
        /** Id of the new movement. */
        Returns: string;
      };
      delete_stock_movement: {
        Args: {
          p_movement_id: string;
          p_delete_transaction?: boolean;
        };
        Returns: undefined;
      };
    };
    Enums: Record<never, never>;
    CompositeTypes: Record<never, never>;
  };
};

export type Tables<T extends keyof Database['public']['Tables']> =
  Database['public']['Tables'][T]['Row'];

export type Profile = Tables<'profiles'>;
export type Category = Tables<'categories'>;
export type Transaction = Tables<'transactions'>;
export type Product = Tables<'products'>;
export type StockMovement = Tables<'stock_movements'>;

/** A transaction with its category joined in (select '*, category:categories(*)'). */
export type TransactionWithCategory = Transaction & { category: Category | null };
