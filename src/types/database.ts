/**
 * Types that mirror the tables in supabase/migrations.
 *
 * Written by hand for now, following the shape that `supabase gen types` produces,
 * so it can be replaced by the generated file later (issue #10).
 */

export type TransactionType = 'income' | 'expense';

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
    };
    Views: Record<never, never>;
    Functions: Record<never, never>;
    Enums: Record<never, never>;
    CompositeTypes: Record<never, never>;
  };
};

export type Tables<T extends keyof Database['public']['Tables']> =
  Database['public']['Tables'][T]['Row'];

export type Profile = Tables<'profiles'>;
export type Category = Tables<'categories'>;
export type Transaction = Tables<'transactions'>;

/** A transaction with its category joined in (select '*, category:categories(*)'). */
export type TransactionWithCategory = Transaction & { category: Category | null };
