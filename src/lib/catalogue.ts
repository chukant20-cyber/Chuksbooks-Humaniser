// Catalogue data for FEETS BY ADJOA
// Auto-generated from VLM analysis of 42 uploaded shoe photos.
// Each design is an actual shoe from Adjoa's collection — the image is the
// original photo with the background replaced by a professional cream studio
// backdrop, keeping the shoe design pixel-perfect.

export type ShoeType =
  | "sandals"
  | "mules"
  | "loafers"
  | "ankle-boots"
  | "heels"
  | "sneakers"
  | "oxfords"
  | "knee-boots";

export type Occasion =
  | "casual"
  | "office"
  | "formal"
  | "evening"
  | "weekend"
  | "ceremony";

export type Material = "leather" | "suede" | "fabric" | "patent" | "cork" | "snake-print";

export type Colour =
  | "tan"
  | "burgundy"
  | "brown"
  | "mustard"
  | "white"
  | "terracotta"
  | "black"
  | "red"
  | "grey"
  | "pink"
  | "multi";

export type PriceBand = "₦15–35k" | "₦35–60k" | "₦60–95k" | "₦95k+";

export interface ShoeDesign {
  id: string;
  name: string;
  type: ShoeType;
  colour: Colour;
  colourLabel: string;
  material: Material;
  occasions: Occasion[];
  priceBand: PriceBand;
  priceNaira: number;
  heelHeight: "flat" | "low" | "mid" | "high";
  image: string;
  description: string;
  details: string[];
  leadTimeWeeks: number;
}

export const COLOUR_HEX: Record<Colour, string> = {
  tan: "#c19a6b",
  burgundy: "#6b1f2e",
  brown: "#5b3a1f",
  mustard: "#d4a017",
  white: "#f5f0e6",
  terracotta: "#c8553d",
  black: "#1a1a1a",
  red: "#b8323a",
  grey: "#7a7a7a",
  pink: "#e8b4c4",
  multi: "linear-gradient(135deg, #c19a6b 0%, #6b1f2e 50%, #d4a017 100%)",
};

export const TYPE_LABEL: Record<ShoeType, string> = {
  sandals: "Sandals",
  mules: "Mules & Slides",
  loafers: "Loafers",
  "ankle-boots": "Ankle Boots",
  heels: "Heeled Sandals",
  sneakers: "Sneakers",
  oxfords: "Oxfords",
  "knee-boots": "Knee-High Boots",
};

export const OCCASION_LABEL: Record<Occasion, string> = {
  casual: "Casual",
  office: "Office",
  formal: "Formal",
  evening: "Evening",
  weekend: "Weekend",
  ceremony: "Ceremony",
};

export const CATALOGUE: ShoeDesign[] = [
  {
    "id": "design-01-black-leather-mules-cork-footbed",
    "name": "Adjoa Cork Mules",
    "type": "mules",
    "colour": "black",
    "colourLabel": "Black",
    "material": "leather",
    "occasions": [
      "office",
      "formal",
      "evening"
    ],
    "priceBand": "₦35–60k",
    "priceNaira": 52902,
    "heelHeight": "flat",
    "image": "/shoes/black-leather-mules-cork-footbed-01.png",
    "description": "Black leather mules with cork footbed and a gold emblem on the strap",
    "details": [
      "Contoured cork footbed",
      "Full-grain leather upper",
      "Flexible outsole",
      "Hand-finished in Port Harcourt"
    ],
    "leadTimeWeeks": 2
  },
  {
    "id": "design-02-black-monogram-buckle-sandals",
    "name": "Ada Buckle Sandals",
    "type": "sandals",
    "colour": "black",
    "colourLabel": "Black",
    "material": "leather",
    "occasions": [
      "office",
      "formal",
      "evening"
    ],
    "priceBand": "₦60–95k",
    "priceNaira": 85071,
    "heelHeight": "flat",
    "image": "/shoes/black-monogram-buckle-sandals-02.png",
    "description": "Black leather sandals with gold buckles and embossed monogram pattern, flat design.",
    "details": [
      "Adjustable brass buckle closure",
      "Subtle logo accent",
      "Full-grain leather upper",
      "Flexible outsole"
    ],
    "leadTimeWeeks": 3
  },
  {
    "id": "design-03-brown-bow-sandals",
    "name": "Ngozi Bow Sandals",
    "type": "sandals",
    "colour": "brown",
    "colourLabel": "Brown",
    "material": "leather",
    "occasions": [
      "casual",
      "office",
      "weekend"
    ],
    "priceBand": "₦35–60k",
    "priceNaira": 41840,
    "heelHeight": "flat",
    "image": "/shoes/brown-bow-sandals-03.png",
    "description": "Brown leather sandals with a large bow detail and wide straps",
    "details": [
      "Hand-stitched bow detail",
      "Full-grain leather upper",
      "Flexible outsole",
      "Hand-finished in Port Harcourt"
    ],
    "leadTimeWeeks": 2
  },
  {
    "id": "design-04-black-suede-slide-sandals",
    "name": "Bisi Slide Sandals",
    "type": "sandals",
    "colour": "black",
    "colourLabel": "Black",
    "material": "suede",
    "occasions": [
      "office",
      "formal",
      "evening"
    ],
    "priceBand": "₦15–35k",
    "priceNaira": 28557,
    "heelHeight": "flat",
    "image": "/shoes/black-suede-slide-sandals-04.png",
    "description": "Black suede slide sandals with a wide strap and metal buckle detail",
    "details": [
      "Slip-on silhouette",
      "Soft suede upper",
      "Flexible outsole",
      "Hand-finished in Port Harcourt"
    ],
    "leadTimeWeeks": 1
  },
  {
    "id": "design-05-tan-crisscross-strap-sandals",
    "name": "Folasade Cross-Strap Sandals",
    "type": "sandals",
    "colour": "tan",
    "colourLabel": "Tan",
    "material": "leather",
    "occasions": [
      "casual",
      "office",
      "weekend"
    ],
    "priceBand": "₦35–60k",
    "priceNaira": 43347,
    "heelHeight": "flat",
    "image": "/shoes/tan-crisscross-strap-sandals-05.png",
    "description": "Tan leather sandals with crisscross straps and black soles, featuring small metal accents.",
    "details": [
      "Crisscross strap design",
      "Full-grain leather upper",
      "Flexible outsole",
      "Hand-finished in Port Harcourt"
    ],
    "leadTimeWeeks": 2
  },
  {
    "id": "design-06-multi-flat-sandals",
    "name": "Chidinma Signature Sandals",
    "type": "sandals",
    "colour": "multi",
    "colourLabel": "Multi-colour",
    "material": "leather",
    "occasions": [
      "ceremony",
      "evening",
      "formal"
    ],
    "priceBand": "₦35–60k",
    "priceNaira": 42462,
    "heelHeight": "flat",
    "image": "/shoes/multi-flat-sandals-06.png",
    "description": "Assorted flat sandals in tan, pink, white, blue, and black with varied straps and buckles",
    "details": [
      "Full-grain leather upper",
      "Flexible outsole",
      "Hand-finished in Port Harcourt"
    ],
    "leadTimeWeeks": 2
  },
  {
    "id": "design-07-black-bow-sandals",
    "name": "Amara Bow Sandals",
    "type": "sandals",
    "colour": "black",
    "colourLabel": "Black",
    "material": "leather",
    "occasions": [
      "office",
      "formal",
      "evening"
    ],
    "priceBand": "₦35–60k",
    "priceNaira": 48968,
    "heelHeight": "flat",
    "image": "/shoes/black-bow-sandals-07.png",
    "description": "Black leather sandals with large bow detail on the upper front",
    "details": [
      "Hand-stitched bow detail",
      "Full-grain leather upper",
      "Flexible outsole",
      "Hand-finished in Port Harcourt"
    ],
    "leadTimeWeeks": 2
  },
  {
    "id": "design-08-black-buckle-sandals",
    "name": "Titilayo Buckle Sandals",
    "type": "sandals",
    "colour": "black",
    "colourLabel": "Black",
    "material": "leather",
    "occasions": [
      "office",
      "formal",
      "evening"
    ],
    "priceBand": "₦35–60k",
    "priceNaira": 48044,
    "heelHeight": "flat",
    "image": "/shoes/black-buckle-sandals-08.png",
    "description": "Black leather sandals with two adjustable buckles and cork footbed",
    "details": [
      "Adjustable brass buckle closure",
      "Full-grain leather upper",
      "Flexible outsole",
      "Hand-finished in Port Harcourt"
    ],
    "leadTimeWeeks": 2
  },
  {
    "id": "design-09-brown-monogram-sandals",
    "name": "Kemi Monogram Sandals",
    "type": "sandals",
    "colour": "brown",
    "colourLabel": "Brown",
    "material": "leather",
    "occasions": [
      "casual",
      "office",
      "weekend"
    ],
    "priceBand": "₦60–95k",
    "priceNaira": 82441,
    "heelHeight": "flat",
    "image": "/shoes/brown-monogram-sandals-09.png",
    "description": "Black flat sandals with brown Louis Vuitton monogram straps and gold LV logo.",
    "details": [
      "Subtle logo accent",
      "Full-grain leather upper",
      "Flexible outsole",
      "Hand-finished in Port Harcourt"
    ],
    "leadTimeWeeks": 3
  },
  {
    "id": "design-10-black-mesh-mules",
    "name": "Hauwa Mesh Mules",
    "type": "mules",
    "colour": "black",
    "colourLabel": "Black",
    "material": "fabric",
    "occasions": [
      "office",
      "formal",
      "evening"
    ],
    "priceBand": "₦35–60k",
    "priceNaira": 52737,
    "heelHeight": "flat",
    "image": "/shoes/black-mesh-mules-10.png",
    "description": "Black mesh mules with a small metallic accent and flat sole, displayed on a car hood.",
    "details": [
      "Breathable mesh upper",
      "Woven fabric straps",
      "Flexible outsole",
      "Hand-finished in Port Harcourt"
    ],
    "leadTimeWeeks": 2
  },
  {
    "id": "design-11-black-carbon-fiber-slide-sandals",
    "name": "Fatima Slide Sandals",
    "type": "sandals",
    "colour": "black",
    "colourLabel": "Black",
    "material": "leather",
    "occasions": [
      "office",
      "formal",
      "evening"
    ],
    "priceBand": "₦15–35k",
    "priceNaira": 28047,
    "heelHeight": "flat",
    "image": "/shoes/black-carbon-fiber-slide-sandals-11.png",
    "description": "Black carbon-fiber-textured slide sandals with a wide strap and thick sole",
    "details": [
      "Slip-on silhouette",
      "Full-grain leather upper",
      "Flexible outsole",
      "Hand-finished in Port Harcourt"
    ],
    "leadTimeWeeks": 1
  },
  {
    "id": "design-12-grey-strap-sandals",
    "name": "Ezinne Strap Sandals",
    "type": "sandals",
    "colour": "grey",
    "colourLabel": "Grey",
    "material": "suede",
    "occasions": [
      "casual",
      "office",
      "weekend"
    ],
    "priceBand": "₦35–60k",
    "priceNaira": 52719,
    "heelHeight": "flat",
    "image": "/shoes/grey-strap-sandals-12.png",
    "description": "Grey suede sandals with adjustable straps and cut-out details, designed for casual comfort.",
    "details": [
      "Soft suede upper",
      "Flexible outsole",
      "Hand-finished in Port Harcourt"
    ],
    "leadTimeWeeks": 2
  },
  {
    "id": "design-13-red-crisscross-sandals",
    "name": "Ifunanya Cross-Strap Sandals",
    "type": "sandals",
    "colour": "red",
    "colourLabel": "Red",
    "material": "leather",
    "occasions": [
      "casual",
      "evening",
      "ceremony"
    ],
    "priceBand": "₦35–60k",
    "priceNaira": 46201,
    "heelHeight": "flat",
    "image": "/shoes/red-crisscross-sandals-13.png",
    "description": "Red flat sandals with crisscross strap design and black sole",
    "details": [
      "Crisscross strap design",
      "Full-grain leather upper",
      "Flexible outsole",
      "Hand-finished in Port Harcourt"
    ],
    "leadTimeWeeks": 2
  },
  {
    "id": "design-14-black-logo-slide-sandals",
    "name": "Zainab Logo Sandals",
    "type": "sandals",
    "colour": "black",
    "colourLabel": "Black",
    "material": "fabric",
    "occasions": [
      "office",
      "formal",
      "evening"
    ],
    "priceBand": "₦15–35k",
    "priceNaira": 26396,
    "heelHeight": "flat",
    "image": "/shoes/black-logo-slide-sandals-14.png",
    "description": "Black slide sandals with a metallic logo detail on the strap, held in a hand near a car.",
    "details": [
      "Subtle logo accent",
      "Slip-on silhouette",
      "Woven fabric straps",
      "Flexible outsole"
    ],
    "leadTimeWeeks": 1
  },
  {
    "id": "design-15-brown-strap-mules",
    "name": "Oluwaseun Strap Mules",
    "type": "mules",
    "colour": "brown",
    "colourLabel": "Brown",
    "material": "suede",
    "occasions": [
      "casual",
      "office",
      "weekend"
    ],
    "priceBand": "₦35–60k",
    "priceNaira": 51115,
    "heelHeight": "flat",
    "image": "/shoes/brown-strap-mules-15.png",
    "description": "Brown suede mules with two adjustable straps and a thick black sole",
    "details": [
      "Soft suede upper",
      "Flexible outsole",
      "Hand-finished in Port Harcourt"
    ],
    "leadTimeWeeks": 2
  },
  {
    "id": "design-16-black-crisscross-sandals",
    "name": "Aisha Cross-Strap Sandals",
    "type": "sandals",
    "colour": "black",
    "colourLabel": "Black",
    "material": "leather",
    "occasions": [
      "office",
      "formal",
      "evening"
    ],
    "priceBand": "₦35–60k",
    "priceNaira": 45824,
    "heelHeight": "flat",
    "image": "/shoes/black-crisscross-sandals-16.png",
    "description": "Black leather sandals with crisscross straps and a silver accent on the upper strap",
    "details": [
      "Crisscross strap design",
      "Full-grain leather upper",
      "Flexible outsole",
      "Hand-finished in Port Harcourt"
    ],
    "leadTimeWeeks": 2
  },
  {
    "id": "design-17-black-tan-gg-sandals",
    "name": "Chiamaka Signature Sandals",
    "type": "sandals",
    "colour": "black",
    "colourLabel": "Black",
    "material": "leather",
    "occasions": [
      "office",
      "formal",
      "evening"
    ],
    "priceBand": "₦35–60k",
    "priceNaira": 39306,
    "heelHeight": "flat",
    "image": "/shoes/black-tan-gg-sandals-17.png",
    "description": "Black flat sandals with tan leather straps and gold double-G logo detail",
    "details": [
      "Full-grain leather upper",
      "Flexible outsole",
      "Hand-finished in Port Harcourt"
    ],
    "leadTimeWeeks": 2
  },
  {
    "id": "design-18-burgundy-buckle-sandals",
    "name": "Ifeoma Buckle Sandals",
    "type": "sandals",
    "colour": "burgundy",
    "colourLabel": "Burgundy",
    "material": "leather",
    "occasions": [
      "office",
      "formal",
      "evening"
    ],
    "priceBand": "₦35–60k",
    "priceNaira": 39942,
    "heelHeight": "flat",
    "image": "/shoes/burgundy-buckle-sandals-18.png",
    "description": "Burgundy leather sandals with wide straps and a buckle detail, flat sole.",
    "details": [
      "Adjustable brass buckle closure",
      "Full-grain leather upper",
      "Flexible outsole",
      "Hand-finished in Port Harcourt"
    ],
    "leadTimeWeeks": 2
  },
  {
    "id": "design-19-red-strap-sandals",
    "name": "Tari Strap Sandals",
    "type": "sandals",
    "colour": "red",
    "colourLabel": "Red",
    "material": "leather",
    "occasions": [
      "casual",
      "evening",
      "ceremony"
    ],
    "priceBand": "₦35–60k",
    "priceNaira": 51804,
    "heelHeight": "flat",
    "image": "/shoes/red-strap-sandals-19.png",
    "description": "Wide strap sandals with bold red/black color block design and flat sole",
    "details": [
      "Full-grain leather upper",
      "Flexible outsole",
      "Hand-finished in Port Harcourt"
    ],
    "leadTimeWeeks": 2
  },
  {
    "id": "design-20-black-buckle-sandals",
    "name": "Muna Buckle Sandals",
    "type": "sandals",
    "colour": "black",
    "colourLabel": "Black",
    "material": "leather",
    "occasions": [
      "office",
      "formal",
      "evening"
    ],
    "priceBand": "₦35–60k",
    "priceNaira": 43250,
    "heelHeight": "flat",
    "image": "/shoes/black-buckle-sandals-20.png",
    "description": "Black leather sandals with a buckle strap and thick flat sole.",
    "details": [
      "Adjustable brass buckle closure",
      "Full-grain leather upper",
      "Flexible outsole",
      "Hand-finished in Port Harcourt"
    ],
    "leadTimeWeeks": 2
  },
  {
    "id": "design-21-black-green-buckle-sandals",
    "name": "Faith Buckle Sandals",
    "type": "sandals",
    "colour": "multi",
    "colourLabel": "Black & Green",
    "material": "leather",
    "occasions": [
      "casual",
      "weekend"
    ],
    "priceBand": "₦35–60k",
    "priceNaira": 44494,
    "heelHeight": "flat",
    "image": "/shoes/black-green-buckle-sandals-21.png",
    "description": "Flat leather sandals with wide straps and gold buckles, available in black and green.",
    "details": [
      "Adjustable brass buckle closure",
      "Full-grain leather upper",
      "Flexible outsole",
      "Hand-finished in Port Harcourt"
    ],
    "leadTimeWeeks": 2
  },
  {
    "id": "design-22-red-buckle-sandals",
    "name": "Bukola Buckle Sandals",
    "type": "sandals",
    "colour": "red",
    "colourLabel": "Red",
    "material": "leather",
    "occasions": [
      "casual",
      "evening",
      "ceremony"
    ],
    "priceBand": "₦35–60k",
    "priceNaira": 40387,
    "heelHeight": "flat",
    "image": "/shoes/red-buckle-sandals-22.png",
    "description": "Flat leather sandals with wide straps and a buckle detail on the upper.",
    "details": [
      "Adjustable brass buckle closure",
      "Full-grain leather upper",
      "Flexible outsole",
      "Hand-finished in Port Harcourt"
    ],
    "leadTimeWeeks": 2
  },
  {
    "id": "design-23-pink-logo-mules",
    "name": "Dami Logo Mules",
    "type": "mules",
    "colour": "pink",
    "colourLabel": "Pink",
    "material": "leather",
    "occasions": [
      "casual",
      "evening",
      "ceremony",
      "office"
    ],
    "priceBand": "₦35–60k",
    "priceNaira": 51522,
    "heelHeight": "flat",
    "image": "/shoes/pink-logo-mules-23.png",
    "description": "Pink leather mules with a black sole and a metallic logo detail on the upper strap.",
    "details": [
      "Subtle logo accent",
      "Full-grain leather upper",
      "Flexible outsole",
      "Hand-finished in Port Harcourt"
    ],
    "leadTimeWeeks": 2
  },
  {
    "id": "design-24-black-buckle-sandals",
    "name": "Ella Buckle Sandals",
    "type": "sandals",
    "colour": "black",
    "colourLabel": "Black",
    "material": "leather",
    "occasions": [
      "office",
      "formal",
      "evening"
    ],
    "priceBand": "₦35–60k",
    "priceNaira": 51290,
    "heelHeight": "flat",
    "image": "/shoes/black-buckle-sandals-24.png",
    "description": "Black leather sandals with a wide strap and a metal 'V' buckle detail",
    "details": [
      "Adjustable brass buckle closure",
      "Full-grain leather upper",
      "Flexible outsole",
      "Hand-finished in Port Harcourt"
    ],
    "leadTimeWeeks": 2
  },
  {
    "id": "design-25-black-dg-logo-sandals",
    "name": "Funmi Logo Sandals",
    "type": "sandals",
    "colour": "black",
    "colourLabel": "Black",
    "material": "leather",
    "occasions": [
      "office",
      "formal",
      "evening"
    ],
    "priceBand": "₦35–60k",
    "priceNaira": 52666,
    "heelHeight": "flat",
    "image": "/shoes/black-dg-logo-sandals-25.png",
    "description": "Black leather sandals with crisscross straps and a gold DG logo detail",
    "details": [
      "Subtle logo accent",
      "Full-grain leather upper",
      "Flexible outsole",
      "Hand-finished in Port Harcourt"
    ],
    "leadTimeWeeks": 2
  },
  {
    "id": "design-26-brown-snake-print-sandals",
    "name": "Gina Snake-Print Sandals",
    "type": "sandals",
    "colour": "brown",
    "colourLabel": "Brown",
    "material": "snake-print",
    "occasions": [
      "casual",
      "office",
      "weekend"
    ],
    "priceBand": "₦60–95k",
    "priceNaira": 80511,
    "heelHeight": "flat",
    "image": "/shoes/brown-snake-print-sandals-26.png",
    "description": "Brown snake-print sandals with distinctive cut-out straps and a flat sole.",
    "details": [
      "Embossed snake-print texture",
      "Flexible outsole",
      "Hand-finished in Port Harcourt"
    ],
    "leadTimeWeeks": 3
  },
  {
    "id": "design-27-black-h-strap-sandals",
    "name": "Hannah Strap Sandals",
    "type": "sandals",
    "colour": "black",
    "colourLabel": "Black",
    "material": "leather",
    "occasions": [
      "office",
      "formal",
      "evening"
    ],
    "priceBand": "₦35–60k",
    "priceNaira": 38408,
    "heelHeight": "flat",
    "image": "/shoes/black-h-strap-sandals-27.png",
    "description": "Black leather sandals with a distinctive H-shaped strap and open-toe design",
    "details": [
      "Full-grain leather upper",
      "Flexible outsole",
      "Hand-finished in Port Harcourt"
    ],
    "leadTimeWeeks": 2
  },
  {
    "id": "design-28-burgundy-buckle-sandals",
    "name": "Ivie Buckle Sandals",
    "type": "sandals",
    "colour": "burgundy",
    "colourLabel": "Burgundy",
    "material": "leather",
    "occasions": [
      "office",
      "formal",
      "evening"
    ],
    "priceBand": "₦35–60k",
    "priceNaira": 51535,
    "heelHeight": "flat",
    "image": "/shoes/burgundy-buckle-sandals-28.png",
    "description": "Burgundy leather sandals with a single strap and buckle detail, flat sole.",
    "details": [
      "Adjustable brass buckle closure",
      "Full-grain leather upper",
      "Flexible outsole",
      "Hand-finished in Port Harcourt"
    ],
    "leadTimeWeeks": 2
  },
  {
    "id": "design-29-grey-camo-strap-sandals",
    "name": "Jola Camo Sandals",
    "type": "sandals",
    "colour": "grey",
    "colourLabel": "Grey",
    "material": "fabric",
    "occasions": [
      "casual",
      "office",
      "weekend"
    ],
    "priceBand": "₦35–60k",
    "priceNaira": 40973,
    "heelHeight": "flat",
    "image": "/shoes/grey-camo-strap-sandals-29.png",
    "description": "Grey camouflage-patterned strappy flat sandals with black soles",
    "details": [
      "Woven fabric straps",
      "Flexible outsole",
      "Hand-finished in Port Harcourt"
    ],
    "leadTimeWeeks": 2
  },
  {
    "id": "design-30-brown-cross-strap-sandals",
    "name": "Kiki Cross-Strap Sandals",
    "type": "sandals",
    "colour": "brown",
    "colourLabel": "Brown",
    "material": "leather",
    "occasions": [
      "casual",
      "office",
      "weekend"
    ],
    "priceBand": "₦35–60k",
    "priceNaira": 46428,
    "heelHeight": "flat",
    "image": "/shoes/brown-cross-strap-sandals-30.png",
    "description": "Brown leather sandals with crisscross straps and a textured upper design, flat sole.",
    "details": [
      "Crisscross strap design",
      "Full-grain leather upper",
      "Flexible outsole",
      "Hand-finished in Port Harcourt"
    ],
    "leadTimeWeeks": 2
  },
  {
    "id": "design-31-multi-striped-sandals",
    "name": "Lola Striped Sandals",
    "type": "sandals",
    "colour": "multi",
    "colourLabel": "Multi-colour",
    "material": "suede",
    "occasions": [
      "ceremony",
      "evening",
      "formal"
    ],
    "priceBand": "₦35–60k",
    "priceNaira": 42054,
    "heelHeight": "flat",
    "image": "/shoes/multi-striped-sandals-31.png",
    "description": "Colorful striped suede sandals with a brown sole and black trim.",
    "details": [
      "Soft suede upper",
      "Flexible outsole",
      "Hand-finished in Port Harcourt"
    ],
    "leadTimeWeeks": 2
  },
  {
    "id": "design-32-black-denim-gg-sandals",
    "name": "Maya Denim Sandals",
    "type": "sandals",
    "colour": "black",
    "colourLabel": "Black",
    "material": "leather",
    "occasions": [
      "office",
      "formal",
      "evening"
    ],
    "priceBand": "₦35–60k",
    "priceNaira": 48020,
    "heelHeight": "flat",
    "image": "/shoes/black-denim-gg-sandals-32.png",
    "description": "Black leather sandals with blue denim GG print straps and frayed edges",
    "details": [
      "Full-grain leather upper",
      "Flexible outsole",
      "Hand-finished in Port Harcourt"
    ],
    "leadTimeWeeks": 2
  },
  {
    "id": "design-33-black-suede-logo-slide-sandals",
    "name": "Nene Logo Sandals",
    "type": "sandals",
    "colour": "black",
    "colourLabel": "Black",
    "material": "suede",
    "occasions": [
      "office",
      "formal",
      "evening"
    ],
    "priceBand": "₦15–35k",
    "priceNaira": 30618,
    "heelHeight": "flat",
    "image": "/shoes/black-suede-logo-slide-sandals-33.png",
    "description": "Black suede slide sandals with repeating 'BB' logo on the strap, flat sole, and casual design.",
    "details": [
      "Subtle logo accent",
      "Slip-on silhouette",
      "Soft suede upper",
      "Flexible outsole"
    ],
    "leadTimeWeeks": 1
  },
  {
    "id": "design-34-multi-woven-logo-sandals",
    "name": "Obioma Logo Sandals",
    "type": "sandals",
    "colour": "multi",
    "colourLabel": "Multi-colour",
    "material": "fabric",
    "occasions": [
      "ceremony",
      "evening",
      "formal"
    ],
    "priceBand": "₦60–95k",
    "priceNaira": 79528,
    "heelHeight": "flat",
    "image": "/shoes/multi-woven-logo-sandals-34.png",
    "description": "Multi-colored woven sandals with black leather straps and a gold logo detail.",
    "details": [
      "Hand-woven detail",
      "Subtle logo accent",
      "Woven fabric straps",
      "Flexible outsole"
    ],
    "leadTimeWeeks": 3
  },
  {
    "id": "design-35-black-buckle-sandals",
    "name": "Pearl Buckle Sandals",
    "type": "sandals",
    "colour": "black",
    "colourLabel": "Black",
    "material": "leather",
    "occasions": [
      "office",
      "formal",
      "evening"
    ],
    "priceBand": "₦35–60k",
    "priceNaira": 38450,
    "heelHeight": "flat",
    "image": "/shoes/black-buckle-sandals-35.png",
    "description": "Black leather sandals with a single adjustable buckle strap and open toe design.",
    "details": [
      "Adjustable brass buckle closure",
      "Full-grain leather upper",
      "Flexible outsole",
      "Hand-finished in Port Harcourt"
    ],
    "leadTimeWeeks": 2
  },
  {
    "id": "design-36-brown-striped-logo-sandals",
    "name": "Ruby Logo Sandals",
    "type": "sandals",
    "colour": "brown",
    "colourLabel": "Brown",
    "material": "fabric",
    "occasions": [
      "casual",
      "office",
      "weekend"
    ],
    "priceBand": "₦35–60k",
    "priceNaira": 43531,
    "heelHeight": "flat",
    "image": "/shoes/brown-striped-logo-sandals-36.png",
    "description": "Striped fabric thong sandals with a gold logo detail on the strap",
    "details": [
      "Subtle logo accent",
      "Woven fabric straps",
      "Flexible outsole",
      "Hand-finished in Port Harcourt"
    ],
    "leadTimeWeeks": 2
  },
  {
    "id": "design-37-tan-strap-sandals",
    "name": "Sade Strap Sandals",
    "type": "sandals",
    "colour": "tan",
    "colourLabel": "Tan",
    "material": "leather",
    "occasions": [
      "casual",
      "office",
      "weekend"
    ],
    "priceBand": "₦35–60k",
    "priceNaira": 43688,
    "heelHeight": "flat",
    "image": "/shoes/tan-strap-sandals-37.png",
    "description": "Tan leather sandals with a brown strap and gold buckle detail, flat sole design",
    "details": [
      "Full-grain leather upper",
      "Flexible outsole",
      "Hand-finished in Port Harcourt"
    ],
    "leadTimeWeeks": 2
  },
  {
    "id": "design-38-black-h-strap-sandals",
    "name": "Tola Strap Sandals",
    "type": "sandals",
    "colour": "black",
    "colourLabel": "Black",
    "material": "leather",
    "occasions": [
      "office",
      "formal",
      "evening"
    ],
    "priceBand": "₦35–60k",
    "priceNaira": 40735,
    "heelHeight": "flat",
    "image": "/shoes/black-h-strap-sandals-38.png",
    "description": "Black leather sandals with a distinctive H-shaped strap design, flat sole, and suede-like accents.",
    "details": [
      "Full-grain leather upper",
      "Flexible outsole",
      "Hand-finished in Port Harcourt"
    ],
    "leadTimeWeeks": 2
  },
  {
    "id": "design-39-terracotta-thong-sandals",
    "name": "Uju Thong Sandals",
    "type": "sandals",
    "colour": "terracotta",
    "colourLabel": "Terracotta",
    "material": "leather",
    "occasions": [
      "casual",
      "evening",
      "ceremony"
    ],
    "priceBand": "₦15–35k",
    "priceNaira": 30463,
    "heelHeight": "flat",
    "image": "/shoes/terracotta-thong-sandals-39.png",
    "description": "White and terracotta thong sandals with a branded strap and thick sole",
    "details": [
      "Slip-on silhouette",
      "Full-grain leather upper",
      "Flexible outsole",
      "Hand-finished in Port Harcourt"
    ],
    "leadTimeWeeks": 1
  },
  {
    "id": "design-40-grey-cross-strap-sandals",
    "name": "Vera Cross-Strap Sandals",
    "type": "sandals",
    "colour": "grey",
    "colourLabel": "Grey",
    "material": "fabric",
    "occasions": [
      "casual",
      "office",
      "weekend"
    ],
    "priceBand": "₦35–60k",
    "priceNaira": 47526,
    "heelHeight": "flat",
    "image": "/shoes/grey-cross-strap-sandals-40.png",
    "description": "Grey fabric sandals with crisscross straps and a black sole, displayed on a car hood",
    "details": [
      "Crisscross strap design",
      "Woven fabric straps",
      "Flexible outsole",
      "Hand-finished in Port Harcourt"
    ],
    "leadTimeWeeks": 2
  },
  {
    "id": "design-41-black-quilted-mules",
    "name": "Wumi Quilted Mules",
    "type": "mules",
    "colour": "black",
    "colourLabel": "Black",
    "material": "leather",
    "occasions": [
      "office",
      "formal",
      "evening"
    ],
    "priceBand": "₦60–95k",
    "priceNaira": 75408,
    "heelHeight": "flat",
    "image": "/shoes/black-quilted-mules-41.png",
    "description": "Black leather mules with quilted upper and single adjustable strap, flat heel, open back design.",
    "details": [
      "Diamond-quilted upper",
      "Full-grain leather upper",
      "Flexible outsole",
      "Hand-finished in Port Harcourt"
    ],
    "leadTimeWeeks": 3
  },
  {
    "id": "design-42-black-thong-sandals",
    "name": "Yemi Thong Sandals",
    "type": "sandals",
    "colour": "black",
    "colourLabel": "Black",
    "material": "leather",
    "occasions": [
      "office",
      "formal",
      "evening"
    ],
    "priceBand": "₦15–35k",
    "priceNaira": 30146,
    "heelHeight": "flat",
    "image": "/shoes/black-thong-sandals-42.png",
    "description": "Black thong sandals with wide straps and a flat sole, displayed on a car hood.",
    "details": [
      "Slip-on silhouette",
      "Full-grain leather upper",
      "Flexible outsole",
      "Hand-finished in Port Harcourt"
    ],
    "leadTimeWeeks": 1
  }
];

// Size chart per the blueprint section 4
export const SIZE_CHART = [
  { eu: 36, uk: 3, us: 5, cm: 22.5 },
  { eu: 37, uk: 4, us: 6, cm: 23.1 },
  { eu: 38, uk: 5, us: 7, cm: 23.8 },
  { eu: 39, uk: 6, us: 8, cm: 24.5 },
  { eu: 40, uk: 7, us: 9, cm: 25.1 },
  { eu: 41, uk: 8, us: 10, cm: 25.7 },
  { eu: 42, uk: 9, us: 11, cm: 26.4 },
  { eu: 43, uk: 10, us: 12, cm: 27.0 },
  { eu: 44, uk: 11, us: 13, cm: 27.7 },
];
