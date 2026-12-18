import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { TransactionRow } from "./TransactionRow";
import type { Transaction } from "@/generated/prisma/client";

const meta: Meta<typeof TransactionRow> = {
  title: "Molecules/TransactionRow",
  component: TransactionRow,
};
export default meta;
type Story = StoryObj<typeof TransactionRow>;

const base: Omit<Transaction, "transaction_date"> = {
  id: "1",
  owner_id: "u1",
  account_id: "a1",
  amount_centavos: 3000000n,
  currency: "COP",
  cop_amount_centavos: null,
  description: "Suscripción de prueba",
  merchant_name: null,
  category_id: null,
  direction: "DEBIT",
  kind: "STANDARD",
  source: "MANUAL",
  state: null,
  trm_id: null,
  imported_at: new Date(),
  is_duplicate: false,
  is_subscription: false,
  subscription_id: null,
  notes: null,
  confirmation: null,
  entered_against_version: null,
  confirmed_by_id: null,
  confirmed_at: null,
  version: 1,
  voided_at: null,
};

export const Debit: Story = { args: { transaction: base } };

export const Credit: Story = {
  args: {
    transaction: {
      ...base,
      id: "1",
      amount_centavos: 100000000n,
      description: "Ingreso de prueba",
      direction: "CREDIT",
    },
  },
};

export const LongDescription: Story = {
  args: {
    transaction: {
      ...base,
      id: "3",
      description:
        "TRANSFERENCIA DESDE ENTIDAD DE PRUEBA A CUENTA DE AHORROS DE PRUEBA REF 000000",
    },
  },
};
