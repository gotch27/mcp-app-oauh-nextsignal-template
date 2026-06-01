export type Fruit = {
  id: string;
  name: string;
  color: string;
  flavor: string;
  region: string;
  notes: string;
};

export const fruits: Fruit[] = [
  {
    id: "mango",
    name: "Mango",
    color: "#f59e0b",
    flavor: "Sweet, resinous, and bright",
    region: "South Asia",
    notes: "A durable demo item for cards, details, and filtered widget output.",
  },
  {
    id: "blueberry",
    name: "Blueberry",
    color: "#2563eb",
    flavor: "Tart and floral",
    region: "North America",
    notes: "Small fruit, high contrast color, useful for testing list layouts.",
  },
  {
    id: "kiwi",
    name: "Kiwi",
    color: "#65a30d",
    flavor: "Tangy and tropical",
    region: "China",
    notes: "The green swatch makes theme handling easier to inspect.",
  },
  {
    id: "dragon-fruit",
    name: "Dragon fruit",
    color: "#db2777",
    flavor: "Mild, crisp, and lightly sweet",
    region: "Central America",
    notes: "A longer label for checking responsive widget text.",
  },
];
