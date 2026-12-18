import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { AccountCard } from "./AccountCard";
import type { FinancialAccount } from "@/lib/db/accounts";

const meta: Meta<typeof AccountCard> = {
  title: "Molecules/AccountCard",
  component: AccountCard,
};
export default meta;
type Story = StoryObj<typeof AccountCard>;

const base: FinancialAccount = {
  id: "1",
  owner_id: "u1",
  name: "Ahorros",
  institution: "Entidad de prueba",
  type: "SAVINGS",
  currency: "COP",
  balance_centavos: 100000000n,
  is_afc: false,
  is_uvr_mortgage: false,
  uvr_balance: null,
  version: 1,
  voided_at: null,
  created_at: new Date(),
  updated_at: new Date(),
};

export const Savings: Story = { args: { account: base } };

export const CreditCard: Story = {
  args: {
    account: {
      ...base,
      name: "Tarjeta de prueba",
      institution: "Entidad de prueba",
      type: "CREDIT_CARD",
      balance_centavos: -50000000n,
    },
  },
};

export const UVRMortgage: Story = {
  args: {
    account: {
      ...base,
      name: "Hipoteca",
      institution: "Entidad de prueba",
      type: "MORTGAGE",
      balance_centavos: -20000000000n,
      is_uvr_mortgage: true,
      uvr_balance: "1000.00",
    },
  },
};

export const AFC: Story = {
  args: {
    account: {
      ...base,
      name: "AFC",
      institution: "Entidad de prueba",
      type: "AFC",
      balance_centavos: 30000000n,
      is_afc: true,
    },
  },
};
