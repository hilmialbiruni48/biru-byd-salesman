export type CreditScheme = "reguler" | "bunga0" | "5050" | "balloon";

export interface CreditInput {
  priceOtr: number;
  dpPercent: number; // e.g., 20 for 20%
  tenorMonths: number; // e.g., 12, 24, 36, 48, 60
  scheme: CreditScheme;
  annualFlatRatePercent: number; // e.g., 3.5 for 3.5% flat/yr
  insuranceRatePercent?: number; // total estimasi asuransi %
  balloonPercent?: number; // porsi residual untuk balloon payment (default 35%)
}

export interface CreditResult {
  dpAmount: number;
  loanPrincipal: number;
  monthlyInstallment: number;
  balloonAmount: number;
  estimatedAdminAndInsurance: number;
  totalDownPayment: number; // TDP = DP + angsuran 1 + admin/asuransi estimasi
  totalInterest: number;
  totalPaid: number;
  effectiveRateLabel: string;
}

export const SCHEME_META: Record<
  CreditScheme,
  {
    label: string;
    shortDesc: string;
    defaultDp: number;
    defaultTenor: number;
    defaultRate: number;
    tenorOptions: number[];
  }
> = {
  reguler: {
    label: "Kredit Reguler",
    shortDesc: "Angsuran tetap per bulan selama tenor pilihan (1–5 tahun).",
    defaultDp: 25,
    defaultTenor: 48,
    defaultRate: 3.48,
    tenorOptions: [12, 24, 36, 48, 60],
  },
  bunga0: {
    label: "Program Bunga 0%",
    shortDesc: "Tanpa beban bunga untuk tenor pendek sesuai program berlaku.*",
    defaultDp: 30,
    defaultTenor: 12,
    defaultRate: 0,
    tenorOptions: [12, 24],
  },
  "5050": {
    label: "Skema 50:50",
    shortDesc: "Bayar 50% di awal, sisa 50% dilunasi saat jatuh tempo 1 tahun.*",
    defaultDp: 50,
    defaultTenor: 12,
    defaultRate: 0,
    tenorOptions: [12],
  },
  balloon: {
    label: "Balloon Payment",
    shortDesc: "Cicilan bulanan jauh lebih ringan, sisa 35% di akhir masa tenor.*",
    defaultDp: 25,
    defaultTenor: 36,
    defaultRate: 3.98,
    tenorOptions: [24, 36, 48],
  },
};

export function calculateCredit(input: CreditInput): CreditResult {
  const price = Math.max(0, input.priceOtr);
  const dpPct = input.scheme === "5050" ? 50 : Math.min(80, Math.max(10, input.dpPercent));
  const tenor = Math.max(12, input.tenorMonths);
  const years = tenor / 12;

  const dpAmount = Math.round((price * dpPct) / 100);
  const loanPrincipal = Math.max(0, price - dpAmount);

  const adminFee = 3_500_000; // estimasi admin & fidusia
  const insuranceRate = input.insuranceRatePercent ?? (tenor <= 12 ? 2.1 : 2.1 + (years - 1) * 0.9);
  const estimatedInsurance = Math.round((price * insuranceRate) / 100);
  const estimatedAdminAndInsurance = adminFee + estimatedInsurance;

  let monthlyInstallment = 0;
  let balloonAmount = 0;
  let totalInterest = 0;
  let effectiveRateLabel = `${input.annualFlatRatePercent.toFixed(2)}% flat/thn`;

  if (input.scheme === "5050") {
    balloonAmount = loanPrincipal;
    monthlyInstallment = 0;
    totalInterest = 0;
    effectiveRateLabel = "0% (Pelunasan 50% di bulan ke-12)";
  } else if (input.scheme === "bunga0") {
    totalInterest = 0;
    monthlyInstallment = Math.round(loanPrincipal / tenor);
    effectiveRateLabel = "0% flat/thn (Program Khusus)";
  } else if (input.scheme === "balloon") {
    const balloonPct = input.balloonPercent ?? 35;
    balloonAmount = Math.round((price * balloonPct) / 100);
    const amortizedPrincipal = Math.max(0, loanPrincipal - balloonAmount);
    totalInterest = Math.round((loanPrincipal * (input.annualFlatRatePercent / 100) * years));
    monthlyInstallment = Math.round((amortizedPrincipal + totalInterest) / tenor);
    effectiveRateLabel = `${input.annualFlatRatePercent.toFixed(2)}% flat/thn + Balloon ${balloonPct}%`;
  } else {
    totalInterest = Math.round(loanPrincipal * (input.annualFlatRatePercent / 100) * years);
    monthlyInstallment = Math.round((loanPrincipal + totalInterest) / tenor);
  }

  const totalDownPayment = dpAmount + monthlyInstallment + estimatedAdminAndInsurance;
  const totalPaid = totalDownPayment + monthlyInstallment * (tenor - 1) + balloonAmount;

  return {
    dpAmount,
    loanPrincipal,
    monthlyInstallment,
    balloonAmount,
    estimatedAdminAndInsurance,
    totalDownPayment,
    totalInterest,
    totalPaid,
    effectiveRateLabel,
  };
}
