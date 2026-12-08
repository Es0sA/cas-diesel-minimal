import { ShieldCheck, MapPin, Truck } from 'lucide-react';

// Shared by the About section on the home page and the standalone /about page
export const ABOUT_INTRO = "CAS Diesel will connect companies buying bulk diesel with licensed, verified depot vendors. Buyers will pay into escrow, where the money is held safely until delivery is confirmed at their gate.";

export const PILLARS = [
  {
    icon: ShieldCheck,
    title: 'Money Held Until Delivery',
    text: 'The buyer will pay into escrow before the tanker loads. The vendor will receive payment only after the buyer confirms delivery at the gate.'
  },
  {
    icon: MapPin,
    title: 'Delivery Confirmed at Your Gate',
    text: 'Each order will be linked to your delivery gate. Arrival will be confirmed when the tanker is within 100 metres, and the quantity delivered will be recorded there.'
  },
  {
    icon: Truck,
    title: 'Drivers Reviewed Before Dispatch',
    text: 'Drivers will register under a vendor and submit their licence and truck calibration chart. Our staff will review both before a driver can be dispatched.'
  }
];
