export const COLOR_OPTIONS = [
  "#D4600C",
  "#E89F2A",
  "#6E8E3C",
  "#3F8E7F",
  "#4A7FB8",
  "#7E5FB8",
  "#C85B8E",
  "#6B5B4F",
  "#3F3F47",
] as const;

export const DEFAULT_CATEGORY_FORM = {
  name: "",
  type: "EXPENSE" as const,
  color: COLOR_OPTIONS[0],
  icon: "utensils",
  parentId: null as string | null,
  budgetAmount: null as number | null,
};
