import { supabase } from "@/integrations/supabase/client";

export interface OrderInput {
  userId: string;
  customerName: string;
  customerPhone: string;
  customerAddress: string;
  notes: string | null;
  total: number;
  items: { id: string; name: string; price: number; quantity: number; subtotal: number }[];
}

export interface OrderSubmissionResult {
  ok: boolean;
  message?: string;
}

/** One order channel is active at a time, so orders never go to two systems. */
export interface OrderSubmission {
  readonly channel: "lovable_cloud" | "flow";
  submit(input: OrderInput): Promise<OrderSubmissionResult>;
}

/** Current workflow: the order is saved in Lovable Cloud, where the server re-checks prices and stock. */
export const lovableCloudOrderSubmission: OrderSubmission = {
  channel: "lovable_cloud",
  async submit(input) {
    const { error } = await supabase.from("orders").insert({
      user_id: input.userId,
      customer_name: input.customerName,
      customer_phone: input.customerPhone,
      customer_address: input.customerAddress,
      notes: input.notes,
      total: input.total,
      items: input.items,
    });
    return error ? { ok: false, message: error.message } : { ok: true };
  },
};

// A Flow implementation replaces this only once a verified Flow order API exists.
export const activeOrderSubmission: OrderSubmission = lovableCloudOrderSubmission;
