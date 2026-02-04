export type Json = string | number | boolean | null | { [key: string]: Json | undefined } | Json[]
export interface Database { public: { Tables: {}, Views: {}, Functions: { create_family: { Args: { p_name: string; p_description_ar?: string | null; p_description_en?: string | null; p_created_by?: string | null; }, Returns: Json } }, Enums: {} } }
