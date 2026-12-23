import CitedAnswer from "./demos/CitedAnswer";
import HalftonePrint from "./demos/HalftonePrint";
import LegalAnswer from "./demos/LegalAnswer";
import Reframe from "./demos/Reframe";
import RevenueChart from "./demos/RevenueChart";
import SchemaForm from "./demos/SchemaForm";
import Sharpen from "./demos/Sharpen";
import TailoredResume from "./demos/TailoredResume";

const theme = (background, ink, ink2, accent, accentInk, quiet, quietInk = ink) => ({
  "--tile": background,
  "--tile-ink": ink,
  "--tile-ink-2": ink2,
  "--tile-accent": accent,
  "--tile-accent-ink": accentInk,
  "--tile-quiet": quiet,
  "--tile-quiet-ink": quietInk,
});

/** Each project's demo and the colours of its own product, by project id. */
export const tiles = {
  vfxai: { demo: <Reframe />, theme: theme("#0A0D13", "#FFFFFF", "#DDE0E6", "#FFB95C", "#1D1408", "#F4F1EA", "#14171E") },
  nyayasetu: { demo: <LegalAnswer />, theme: theme("#101B36", "#FFFFFF", "#C9D2E6", "#F2C46D", "#1D1408", "#24345C") },
  lumen: { demo: <CitedAnswer />, theme: theme("#F3F5F4", "#17201D", "#3C4744", "#17201D", "#FFFFFF", "#DCE2DF") },
  halftone: { demo: <HalftonePrint />, theme: theme("#EFE6D2", "#1C1A17", "#4A443A", "#1C1A17", "#EFE6D2", "#DDD2BA") },
  kestrel: { demo: <RevenueChart />, theme: theme("#141923", "#FFFFFF", "#BEC2CA", "#7CC7EE", "#0A1620", "#262D3B") },
  upframe: { demo: <Sharpen />, theme: theme("#0A0D13", "#FFFFFF", "#DDE0E6", "#FFB95C", "#1D1408", "#F4F1EA", "#14171E") },
  granitestack: { demo: <SchemaForm />, theme: theme("#E4E7E2", "#1B211C", "#414A43", "#2F5D3A", "#FFFFFF", "#D2D7CF") },
  gethired: { demo: <TailoredResume />, theme: theme("#CFE0F2", "#14253A", "#34495F", "#14253A", "#FFFFFF", "#B3CBE4") },
};

/** The mosaic, top to bottom. A row of one is full width; `split` is the first tile's share. */
export const rows = [
  { ids: ["vfxai"] },
  { ids: ["nyayasetu", "lumen"], split: 7 / 12 },
  { ids: ["halftone", "kestrel"], split: 5 / 12 },
  { ids: ["upframe"] },
  { ids: ["granitestack", "gethired"], split: 7 / 12 },
];
