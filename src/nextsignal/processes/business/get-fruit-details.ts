import { businessProcess, notFound, ok, validationFail, value, type Result } from "@gotch/nextsignal";

import { fruits, type Fruit } from "@/nextsignal/processes/data/fruits";

export type GetFruitDetailsInput = {
  fruitId?: unknown;
};

export const getFruitDetails = businessProcess<GetFruitDetailsInput, Fruit>({
  name: "fruits.details.get",
  description: "Returns one demo fruit by id.",
  auth: () => ok(),
  validate: (_ctx, input) =>
    typeof input.fruitId === "string" && input.fruitId.length > 0
      ? ok()
      : validationFail("fruitId is required."),
  handle(_ctx, input) {
    const fruit = fruits.find((item) => item.id === input.fruitId);
    return fruit ? value(fruit) : (notFound(`Fruit not found: ${String(input.fruitId)}`) as Result<Fruit>);
  },
});
