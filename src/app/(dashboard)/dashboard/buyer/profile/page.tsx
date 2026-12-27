
"use client";

import { useCallback, useEffect, useState } from "react";
import type { FormEvent } from "react";

import {
  AlertCircle,
  Camera,
  Check,
  CheckCircle2,
  Loader2,
  Mail,
  Pencil,
  Phone,
  ShieldCheck,
  User,
  UserRound,
  X,
} from "lucide-react";

import type {
  BuyerProfile,
  BuyerProfileResponse,
  BuyerProfileUpdatePayload,
} from "@/types/buyer-profile";

const API_URL = (
  process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000"
).replace(/\/+$/, "");

const emptyProfile: BuyerProfile = {
  id: "",
  name: "",
  email: "",
  image: "",
  phone: "",
  bio: "",
  role: "buyer",
  accountStatus: "active",
};

function getFormValues(
  profile: BuyerProfile
): BuyerProfileUpdatePayload {
  return {
    name: profile.name || "",
    image: profile.image || "",
    phone: profile.phone || "",
    bio: profile.bio || "",
  };
}

function broadcastBuyerProfileUpdate(profile: BuyerProfile) {
  if (typeof window === "undefined") return;

  window.dispatchEvent(
    new CustomEvent<BuyerProfile>("buyer-profile-updated", {
      detail: profile,
    })
  );

  try {
    localStorage.setItem(
      "buyer-profile-updated",
      JSON.stringify({
        ...profile,
        updatedAt: Date.now(),
      })
    );
  } catch {
    // Ignore storage errors.
  }
}

export default function BuyerProfilePage() {
  const [profile, setProfile] = useState<BuyerProfile>(emptyProfile);

  const [form, setForm] = useState<BuyerProfileUpdatePayload>({
    name: "",
    image: "",
    phone: "",
    bio: "",
  });

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const [imageFailed, setImageFailed] = useState(false);

  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const fetchProfile = useCallback(async () => {
    setLoading(true);
    setError("");

    try {
      const response = await fetch(`${API_URL}/api/buyer/profile`, {
        method: "GET",
        credentials: "include",
        cache: "no-store",
        headers: {
          Accept: "application/json",
        },
      });

      const data = (await response.json()) as BuyerProfileResponse;

      if (response.status === 401) {
        throw new Error("Please sign in to view your profile.");
      }

      if (!response.ok || !data.success || !data.profile) {
        throw new Error(data.message || "Unable to load your profile.");
      }

      setProfile(data.profile);
      setForm(getFormValues(data.profile));
      setImageFailed(false);

      broadcastBuyerProfileUpdate(data.profile);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Unable to load your profile."
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void fetchProfile();
  }, [fetchProfile]);

  const handleChange = (
    field: keyof BuyerProfileUpdatePayload,
    value: string
  ) => {
    setForm((current) => ({
      ...current,
      [field]: value,
    }));

    setError("");
    setSuccess("");

    if (field === "image") {
      setImageFailed(false);
    }
  };

  const handleEdit = () => {
    setForm(getFormValues(profile));
    setError("");
    setSuccess("");
    setIsEditing(true);
  };

  const handleCancel = () => {
    setForm(getFormValues(profile));
    setError("");
    setSuccess("");
    setImageFailed(false);
    setIsEditing(false);
  };

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    if (saving || !isEditing) return;

    setError("");
    setSuccess("");

    const name = form.name.trim();
    const image = form.image.trim();
    const phone = form.phone.trim();
    const bio = form.bio.trim();

    if (!name) {
      setError("Display name is required.");
      return;
    }

    if (name.length > 80) {
      setError("Display name cannot exceed 80 characters.");
      return;
    }

    if (phone.length > 25) {
      setError("Phone number cannot exceed 25 characters.");
      return;
    }

    if (phone && !/^[+()\d\s.-]{7,25}$/.test(phone)) {
      setError("Please enter a valid phone number.");
      return;
    }

    if (bio.length > 500) {
      setError("Bio cannot exceed 500 characters.");
      return;
    }

    // Compare the image with the saved database value.
    const originalImage = (profile.image || "").trim();
    const imageChanged = image !== originalImage;

    // Validate image only when the user actually changes it.
    if (imageChanged && image.length > 1000) {
      setError("Profile image URL cannot exceed 1000 characters.");
      return;
    }

    if (imageChanged && image) {
      try {
        const parsedUrl = new URL(image);

        if (!["http:", "https:"].includes(parsedUrl.protocol)) {
          throw new Error("Invalid image URL.");
        }
      } catch {
        setError("Please enter a valid profile image URL.");
        return;
      }
    }

    // Do not send image when it has not changed.
    const payload: {
      name: string;
      phone: string;
      bio: string;
      image?: string;
    } = {
      name,
      phone,
      bio,
    };

    if (imageChanged) {
      payload.image = image;
    }

    setSaving(true);

    try {
      const response = await fetch(`${API_URL}/api/buyer/profile`, {
        method: "PATCH",
        credentials: "include",
        headers: {
          "Content-Type": "application/json",
          Accept: "application/json",
        },
        body: JSON.stringify(payload),
      });

      const data = (await response.json()) as BuyerProfileResponse;

      if (response.status === 401) {
        throw new Error("Your session has expired. Please sign in again.");
      }

      if (!response.ok || !data.success || !data.profile) {
        throw new Error(data.message || "Unable to update your profile.");
      }

      // Update the page with the saved database response.
      setProfile(data.profile);
      setForm(getFormValues(data.profile));
      setImageFailed(false);
      setIsEditing(false);

      // Update the dashboard profile dropdown.
      broadcastBuyerProfileUpdate(data.profile);

      setSuccess("Your profile has been updated successfully.");
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Something went wrong while updating your profile."
      );
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="flex min-h-[400px] items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-green-700" />
      </div>
    );
  }

  if (error && !profile.id) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-10">
        <div className="flex items-start gap-3 rounded-xl border border-red-200 bg-red-50 p-5 text-red-700">
          <AlertCircle size={20} className="mt-0.5 shrink-0" />

          <div className="flex-1">
            <p className="font-semibold">Unable to load profile</p>
            <p className="mt-1 text-sm">{error}</p>

            <button
              type="button"
              onClick={() => void fetchProfile()}
              className="mt-3 rounded-lg bg-red-700 px-4 py-2 text-sm font-semibold text-white hover:bg-red-800"
            >
              Try Again
            </button>
          </div>
        </div>
      </div>
    );
  }

  const displayedImage = isEditing ? form.image : profile.image;

  return (
    <div className="mx-auto w-full max-w-5xl space-y-7 px-4 py-6 sm:px-6 lg:px-8">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <div className="mb-2 flex items-center gap-2 text-sm font-medium text-green-700">
            <UserRound size={17} />
            Buyer Dashboard
          </div>

          <h1 className="text-2xl font-bold tracking-tight text-gray-900 sm:text-3xl">
            My Profile
          </h1>

          <p className="mt-2 text-sm text-gray-500">
            View and manage your personal information.
          </p>
        </div>

        {!isEditing && (
          <button
            type="button"
            onClick={handleEdit}
            className="inline-flex items-center justify-center gap-2 rounded-lg bg-green-700 px-5 py-3 text-sm font-semibold text-white transition hover:bg-green-800"
          >
            <Pencil size={17} />
            Edit Profile
          </button>
        )}
      </div>

      {error && (
        <div
          role="alert"
          className="flex items-start gap-3 rounded-lg border border-red-200 bg-red-50 p-4 text-sm text-red-700"
        >
          <AlertCircle size={19} className="mt-0.5 shrink-0" />
          <p>{error}</p>
        </div>
      )}

      {success && (
        <div
          role="status"
          className="flex items-center gap-2 rounded-lg border border-green-200 bg-green-50 p-4 text-sm text-green-800"
        >
          <CheckCircle2 size={18} />
          {success}
        </div>
      )}

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        <aside className="space-y-5">
          <div className="rounded-xl border border-gray-200 bg-white p-6 shadow-sm">
            <div className="flex flex-col items-center text-center">
              <div className="relative">
                <div className="flex h-28 w-28 items-center justify-center overflow-hidden rounded-full border-4 border-green-50 bg-gray-100">
                  {displayedImage && !imageFailed ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                      key={displayedImage}
                      src={displayedImage}
                      alt="Profile"
                      className="h-full w-full object-cover"
                      onError={() => setImageFailed(true)}
                    />
                  ) : (
                    <User size={42} className="text-gray-400" />
                  )}
                </div>

                {isEditing && (
                  <div className="absolute bottom-0 right-0 flex h-9 w-9 items-center justify-center rounded-full border-2 border-white bg-green-700 text-white">
                    <Camera size={16} />
                  </div>
                )}
              </div>

              <h2 className="mt-4 text-lg font-bold text-gray-900">
                {isEditing ? form.name || "Buyer" : profile.name || "Buyer"}
              </h2>

              <p className="mt-1 break-all text-sm text-gray-500">
                {profile.email}
              </p>

              <span className="mt-4 inline-flex items-center gap-1.5 rounded-full bg-green-50 px-3 py-1 text-xs font-semibold capitalize text-green-700">
                <UserRound size={13} />
                {profile.role}
              </span>
            </div>

            <div className="mt-6 border-t border-gray-100 pt-5">
              <div className="flex items-center justify-between gap-3">
                <span className="text-sm text-gray-500">
                  Account status
                </span>

                <span className="rounded-full bg-gray-100 px-3 py-1 text-xs font-semibold capitalize text-gray-700">
                  {profile.accountStatus}
                </span>
              </div>
            </div>
          </div>

          <div className="rounded-xl border border-gray-200 bg-white p-5">
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-green-50 text-green-700">
                <ShieldCheck size={21} />
              </div>

              <div>
                <h3 className="font-semibold text-gray-900">
                  Account Security
                </h3>
                <p className="mt-0.5 text-xs text-gray-500">
                  Protected account information
                </p>
              </div>
            </div>

            <p className="mt-4 text-sm leading-6 text-gray-500">
              Your email, account role, and account status cannot be edited
              here.
            </p>
          </div>
        </aside>

        <section className="lg:col-span-2">
          <div className="rounded-xl border border-gray-200 bg-white p-5 shadow-sm sm:p-7">
            <div className="mb-6 flex flex-col justify-between gap-3 border-b border-gray-100 pb-5 sm:flex-row sm:items-center">
              <div>
                <h2 className="text-lg font-bold text-gray-900">
                  Personal Information
                </h2>

                <p className="mt-1 text-sm text-gray-500">
                  {isEditing
                    ? "Edit your information and save your changes."
                    : "Your saved account information."}
                </p>
              </div>

              {isEditing && (
                <span className="w-fit rounded-full bg-amber-50 px-3 py-1 text-xs font-semibold text-amber-700">
                  Editing mode
                </span>
              )}
            </div>

            <form onSubmit={handleSubmit} className="space-y-5">
              <div>
                <label
                  htmlFor="name"
                  className="mb-2 block text-sm font-medium text-gray-700"
                >
                  Display Name
                </label>

                <div className="relative">
                  <User
                    size={18}
                    className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
                  />

                  <input
                    id="name"
                    type="text"
                    value={form.name}
                    readOnly={!isEditing}
                    disabled={!isEditing}
                    onChange={(event) =>
                      handleChange("name", event.target.value)
                    }
                    maxLength={80}
                    required
                    className={`w-full rounded-lg border py-3 pl-10 pr-4 text-sm outline-none transition ${
                      isEditing
                        ? "border-gray-300 bg-white text-gray-900 focus:border-green-700 focus:ring-2 focus:ring-green-100"
                        : "cursor-not-allowed border-gray-200 bg-gray-50 text-gray-600"
                    }`}
                  />
                </div>
              </div>

              <div>
                <label
                  htmlFor="email"
                  className="mb-2 block text-sm font-medium text-gray-700"
                >
                  Email Address
                </label>

                <div className="relative">
                  <Mail
                    size={18}
                    className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
                  />

                  <input
                    id="email"
                    type="email"
                    value={profile.email}
                    readOnly
                    disabled
                    className="w-full cursor-not-allowed rounded-lg border border-gray-200 bg-gray-50 py-3 pl-10 pr-4 text-sm text-gray-500"
                  />
                </div>

                <p className="mt-1 text-xs text-gray-400">
                  Email address cannot be changed.
                </p>
              </div>

              <div>
                <label
                  htmlFor="image"
                  className="mb-2 block text-sm font-medium text-gray-700"
                >
                  Profile Image URL
                </label>

                <div className="relative">
                  <Camera
                    size={18}
                    className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
                  />

                  <input
                    id="image"
                    type="text"
                    value={form.image}
                    readOnly={!isEditing}
                    disabled={!isEditing}
                    onChange={(event) =>
                      handleChange("image", event.target.value)
                    }
                    placeholder="https://example.com/profile.jpg"
                    className={`w-full rounded-lg border py-3 pl-10 pr-4 text-sm outline-none transition ${
                      isEditing
                        ? "border-gray-300 bg-white text-gray-900 focus:border-green-700 focus:ring-2 focus:ring-green-100"
                        : "cursor-not-allowed border-gray-200 bg-gray-50 text-gray-600"
                    }`}
                  />
                </div>

                {isEditing && (
                  <p className="mt-1.5 text-xs text-gray-400">
                    Change this only if you want to update your profile image.
                    Leave it unchanged to keep your current image.
                  </p>
                )}
              </div>

              <div>
                <label
                  htmlFor="phone"
                  className="mb-2 block text-sm font-medium text-gray-700"
                >
                  Phone Number
                </label>

                <div className="relative">
                  <Phone
                    size={18}
                    className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
                  />

                  <input
                    id="phone"
                    type="tel"
                    value={form.phone}
                    readOnly={!isEditing}
                    disabled={!isEditing}
                    onChange={(event) =>
                      handleChange("phone", event.target.value)
                    }
                    maxLength={25}
                    placeholder="Enter your phone number"
                    className={`w-full rounded-lg border py-3 pl-10 pr-4 text-sm outline-none transition ${
                      isEditing
                        ? "border-gray-300 bg-white text-gray-900 focus:border-green-700 focus:ring-2 focus:ring-green-100"
                        : "cursor-not-allowed border-gray-200 bg-gray-50 text-gray-600"
                    }`}
                  />
                </div>
              </div>

              <div>
                <div className="mb-2 flex items-center justify-between">
                  <label
                    htmlFor="bio"
                    className="block text-sm font-medium text-gray-700"
                  >
                    Bio
                  </label>

                  {isEditing && (
                    <span className="text-xs text-gray-400">
                      {form.bio.length}/500
                    </span>
                  )}
                </div>

                <textarea
                  id="bio"
                  rows={5}
                  maxLength={500}
                  value={form.bio}
                  readOnly={!isEditing}
                  disabled={!isEditing}
                  onChange={(event) =>
                    handleChange("bio", event.target.value)
                  }
                  placeholder="Tell us a little about yourself..."
                  className={`w-full resize-y rounded-lg border px-4 py-3 text-sm outline-none transition ${
                    isEditing
                      ? "border-gray-300 bg-white text-gray-900 focus:border-green-700 focus:ring-2 focus:ring-green-100"
                      : "cursor-not-allowed border-gray-200 bg-gray-50 text-gray-600"
                  }`}
                />
              </div>

              <div className="rounded-lg border border-gray-200 bg-gray-50 p-4">
                <h3 className="text-sm font-semibold text-gray-800">
                  Protected Account Information
                </h3>

                <div className="mt-3 grid grid-cols-1 gap-3 sm:grid-cols-2">
                  <div>
                    <p className="text-xs text-gray-500">Account Role</p>
                    <p className="mt-1 text-sm font-medium capitalize text-gray-800">
                      {profile.role}
                    </p>
                  </div>

                  <div>
                    <p className="text-xs text-gray-500">Account Status</p>
                    <p className="mt-1 text-sm font-medium capitalize text-gray-800">
                      {profile.accountStatus}
                    </p>
                  </div>
                </div>
              </div>

              {isEditing && (
                <div className="flex flex-col-reverse gap-3 border-t border-gray-100 pt-5 sm:flex-row sm:justify-end">
                  <button
                    type="button"
                    onClick={handleCancel}
                    disabled={saving}
                    className="inline-flex items-center justify-center gap-2 rounded-lg border border-gray-300 bg-white px-5 py-3 text-sm font-semibold text-gray-700 transition hover:bg-gray-50 disabled:opacity-60"
                  >
                    <X size={17} />
                    Cancel
                  </button>

                  <button
                    type="submit"
                    disabled={saving}
                    className="inline-flex items-center justify-center gap-2 rounded-lg bg-green-700 px-6 py-3 text-sm font-semibold text-white transition hover:bg-green-800 disabled:cursor-not-allowed disabled:opacity-60"
                  >
                    {saving ? (
                      <Loader2 size={17} className="animate-spin" />
                    ) : (
                      <Check size={17} />
                    )}

                    {saving ? "Saving Changes..." : "Save Changes"}
                  </button>
                </div>
              )}
            </form>
          </div>
        </section>
      </div>
    </div>
  );
}


