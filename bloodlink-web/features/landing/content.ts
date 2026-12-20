import type { LucideIcon } from "lucide-react";
import {
  BellRing,
  Droplet,
  Hospital,
  MapPin,
  Search,
  ShieldCheck,
  Star,
  UserCheck,
} from "lucide-react";

/** Copy and data used only by the landing page. */

export type Step = {
  number: string;
  title: string;
  description: string;
  icon: LucideIcon;
};

export const steps: Step[] = [
  {
    number: "01",
    title: "Create your profile",
    description:
      "Register with your phone number, confirm it with a one-time code, then add your blood group and location so we can match you accurately.",
    icon: UserCheck,
  },
  {
    number: "02",
    title: "Post or find a request",
    description:
      "Create a blood request with the hospital and date, or browse requests already matched to your group and distance from you.",
    icon: Search,
  },
  {
    number: "03",
    title: "Accept and donate",
    description:
      "Accept a request to lock it to you, meet at the hospital, then mark it finished. Both sides can leave a rating afterwards.",
    icon: Droplet,
  },
];

export type Feature = {
  title: string;
  description: string;
  icon: LucideIcon;
};

export const features: Feature[] = [
  {
    title: "Match by group and distance",
    description:
      "Requests are matched on exact blood-group compatibility and how far away you actually are, not a list of everyone in the country.",
    icon: MapPin,
  },
  {
    title: "Verified donors with ratings",
    description:
      "Every donor profile carries a 1–5 star average from people they have actually donated to, with one rating allowed per completed exchange.",
    icon: Star,
  },
  {
    title: "Your contact stays private",
    description:
      "Phone numbers and email addresses are stripped out of public donor results. They are shared only once you accept a request.",
    icon: ShieldCheck,
  },
  {
    title: "One donation at a time",
    description:
      "Accepting a request locks it to you and prevents double-booking, so a patient is never left believing a donor is on the way when they are not.",
    icon: BellRing,
  },
  {
    title: "Hospital directory",
    description:
      "Requests are tied to a real hospital record, so donors know exactly where to go instead of chasing an address over the phone.",
    icon: Hospital,
  },
  {
    title: "Full donation history",
    description:
      "Every completed donation is kept in your history with its date and recipient, so you always know when you are eligible to give again.",
    icon: Droplet,
  },
];

export type Fact = { value: string; label: string };

/**
 * Widely published blood-donation facts, NOT Blood Link platform metrics.
 * They are framed as general facts on purpose — swap in real platform
 * numbers only once you have them, and cite the source you use.
 */
export const facts: Fact[] = [
  { value: "3", label: "lives can be saved by a single donation" },
  { value: "2 sec", label: "is how often someone, somewhere, needs blood" },
  { value: "42", label: "days is all that donated red cells last" },
  { value: "0", label: "ways exist to manufacture blood. It only comes from donors" },
];
