"use client";

import Link from "next/link";
import { useState } from "react";
import {
  ChevronRight,
  HelpCircle,
  LogOut,
  Mail,
  Pencil,
  Shield,
} from "lucide-react";
import { api } from "@/shared/api/client";
import { ApiError } from "@/shared/api/types";
import { Button, ButtonLink } from "@/shared/components/ui/button";
import { Card, StarRating } from "@/shared/components/ui/display";
import { Toggle } from "@/shared/components/ui/toggle";
import { AvatarUpload } from "./avatar-upload";
import { NotificationSettings } from "./notification-settings";
import { Modal } from "@/shared/components/ui/modal";
import { useSession } from "@/features/auth";
import { formatDate } from "@/shared/lib/utils";

/* Real pages now — these used to open a "coming soon" dialog. */
const supportLinks = [
  { icon: HelpCircle, label: "Help & support", href: "/help" },
  { icon: Mail, label: "Contact us", href: "/contact" },
  { icon: Shield, label: "Privacy policy", href: "/privacy" },
];

export function ProfileScreen() {
  const { user, setUser, signOut } = useSession();
  const [confirmLogout, setConfirmLogout] = useState(false);
  const [savingAvailability, setSavingAvailability] = useState(false);
  const [availabilityError, setAvailabilityError] = useState("");

  const available = user?.isAvailable ?? false;

  async function toggleAvailability() {
    setSavingAvailability(true);
    setAvailabilityError("");
    try {
      setUser(await api.setAvailability(!available));
    } catch (err) {
      setAvailabilityError(
        err instanceof ApiError ? err.message : "Could not update your availability.",
      );
    } finally {
      setSavingAvailability(false);
    }
  }

  if (!user) return null;

  return (
    <div className="mx-auto max-w-2xl">
      <h1 className="mb-6 text-2xl font-extrabold tracking-tight text-ink">Account</h1>

      <Card className="text-center">
        <AvatarUpload user={user} onUploaded={setUser} />
        <h2 className="mt-4 text-xl font-extrabold text-ink">{user.fullName}</h2>
        <p className="text-ink-soft">{user.email}</p>

        <div className="mt-3 flex items-center justify-center gap-3">
          <span className="rounded-control bg-brand-50 px-3 py-1 font-extrabold text-brand-700">
            {user.bloodGroup}
          </span>
          <StarRating value={user.averageRating} count={user.ratingCount} />
        </div>

        <div className="mt-6">
          <ButtonLink href="/dashboard/account/edit">
            <Pencil className="size-4" aria-hidden="true" />
            Edit profile
          </ButtonLink>
        </div>
      </Card>

      {/*
        Donor opt-in. Without this a willing donor is invisible until a
        matching request happens to appear, and they had no way to say "I can
        give blood". It also makes the Available/Busy badges in the donor
        directory mean something the user actually controls.
      */}
      <Card className="mt-4">
        <Toggle
          label="Available to donate"
          description={
            available
              ? "You appear in the donor directory and can be asked directly."
              : "You are hidden from the donor directory. You can still accept requests."
          }
          checked={available}
          disabled={savingAvailability}
          onChange={toggleAvailability}
        />

        {availabilityError && (
          <p role="alert" className="mt-1 text-sm font-medium text-brand-700">
            {availabilityError}
          </p>
        )}
      </Card>

      <Card className="mt-4">
        <h3 className="mb-3 font-bold text-ink">Your details</h3>
        <dl className="text-sm">
          {[
            ["Phone", user.phone],
            ["Date of birth", formatDate(user.dateOfBirth)],
            ["Gender", user.gender],
            ["Health conditions", user.healthCondition || "None recorded"],
          ].map(([label, value]) => (
            <div
              key={label}
              className="flex justify-between gap-4 border-b border-line py-2.5 last:border-0"
            >
              <dt className="text-ink-soft">{label}</dt>
              <dd className="text-right font-medium capitalize text-ink">{value}</dd>
            </div>
          ))}
        </dl>
      </Card>

      <NotificationSettings />

      {user.isAdmin && (
        <Card className="mt-4 p-0">
          <Link
            href="/dashboard/admin"
            className="flex min-h-14 w-full items-center gap-3 px-5 font-medium text-ink transition-colors hover:bg-brand-50"
          >
            <Shield className="size-5 text-brand-600" aria-hidden="true" />
            Manage hospitals
            <ChevronRight className="ml-auto size-5 text-ink-soft" aria-hidden="true" />
          </Link>
        </Card>
      )}

      <Card className="mt-4 p-0">
        <ul>
          {supportLinks.map(({ icon: Icon, label, href }) => (
            <li key={label} className="border-b border-line last:border-0">
              <Link
                href={href}
                className="flex min-h-14 w-full items-center gap-3 px-5 font-medium text-ink transition-colors hover:bg-brand-50"
              >
                <Icon className="size-5 text-brand-600" aria-hidden="true" />
                {label}
                <ChevronRight className="ml-auto size-5 text-ink-soft" aria-hidden="true" />
              </Link>
            </li>
          ))}
        </ul>
      </Card>

      {/* Destructive action, kept visually separate from everything above. */}
      <div className="mt-8 border-t border-line pt-6">
        <Button
          variant="secondary"
          className="w-full text-brand-700"
          onClick={() => setConfirmLogout(true)}
        >
          <LogOut className="size-4" aria-hidden="true" />
          Log out
        </Button>
      </div>

      <Modal
        open={confirmLogout}
        onClose={() => setConfirmLogout(false)}
        title="Log out?"
        footer={
          <>
            <Button variant="secondary" onClick={() => setConfirmLogout(false)}>
              Stay signed in
            </Button>
            <Button onClick={signOut}>Log out</Button>
          </>
        }
      >
        <p className="text-ink-soft">
          You will need to sign in again to post requests or accept donations.
        </p>
      </Modal>

    </div>
  );
}
