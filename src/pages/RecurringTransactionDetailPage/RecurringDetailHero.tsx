import { type FC } from "react";

import type { Category, RecurringStatus, RecurringTransaction } from "@/types";

import { RecurringDetailHeroDesktop } from "./RecurringDetailHeroDesktop";
import { RecurringDetailHeroMobile } from "./RecurringDetailHeroMobile";

type RecurringDetailHeroProps = {
  transaction: RecurringTransaction;
  category: Category | undefined;
  status: RecurringStatus;
  formatAmount: (n: number) => string;
};

export const RecurringDetailHero: FC<RecurringDetailHeroProps> = (props) => (
  <>
    <RecurringDetailHeroMobile {...props} />
    <RecurringDetailHeroDesktop {...props} />
  </>
);
