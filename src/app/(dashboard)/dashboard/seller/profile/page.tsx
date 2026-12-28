
"use client";

import { useCallback, useEffect, useState } from "react";

import {
  UserRound,
  Mail,
  Phone,
  FileText,
  Package,
  RefreshCw,
  Edit3,
  X,
  CheckCircle2,
  AlertCircle,
  ShieldCheck,
  Store,
} from "lucide-react";

import { sellerApi } from "@/lib/seller-api";

import type {
  SellerProfile,
  SellerPublicProduct,
} from "@/types/seller-profile";

function formatPrice(price: number): string {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
  }).format(price);
}

function formatDate(date: string | null): string {
  if (!date) return "—";

  const parsed = new Date(date);

  if (Number.isNaN(parsed.getTime())) return "—";

  return parsed.toLocaleDateString("en-US", {
    year: "numeric",
    month: "short",
    day: "numeric",
  });
}

export default function SellerProfilePage() {
  const [profile, setProfile] = useState<SellerProfile | null>(null);
  const [products, setProducts] = useState<SellerPublicProduct[]>([]);

  const [name, setName] = useState("");
  const [bio, setBio] = useState("");

  const [savedName, setSavedName] = useState("");
  const [savedBio, setSavedBio] = useState("");

  const [loading, setLoading] = useState(true);
  const [editing, setEditing] = useState(false);
  const [saving, setSaving] = useState(false);

  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const fetchProfile = useCallback(async () => {
    try {
      setLoading(true);
      setError("");

      const response = await sellerApi.getProfile();

      setProfile(response.profile);
      setProducts(response.products ?? []);

      setName(response.profile.name ?? "");
      setBio(response.profile.bio ?? "");

      setSavedName(response.profile.name ?? "");
      setSavedBio(response.profile.bio ?? "");
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Failed to load seller profile."
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void fetchProfile();
  }, [fetchProfile]);

  // Automatically save name and bio after typing stops.
  useEffect(() => {
    if (!editing || !profile) return;

    const nameChanged = name.trim() !== savedName;
    const bioChanged = bio.trim() !== savedBio;

    if (!nameChanged && !bioChanged) return;

    if (name.trim().length < 2 || name.trim().length > 80) {
      setError("Name must be between 2 and 80 characters.");
      return;
    }

    if (bio.trim().length > 1000) {
      setError("Bio cannot exceed 1000 characters.");
      return;
    }

    setError("");
    setSuccess("");

    let cancelled = false;

    const timeout = setTimeout(async () => {
      try {
        setSaving(true);

        const payload: { name?: string; bio?: string } = {};

        if (nameChanged) payload.name = name.trim();
        if (bioChanged) payload.bio = bio.trim();

        const response = await sellerApi.updateProfile(payload);

        if (cancelled) return;

        setProfile(response.profile);

        // Only update saved values if the user has not typed
        // something newer while the request was running.
        setSavedName((current) =>
          name.trim() === current || name.trim() !== ""
            ? name.trim()
            : current
        );

        setSavedBio(bio.trim());

        setSuccess("Changes saved automatically.");
      } catch (err) {
        if (cancelled) return;

        setError(
          err instanceof Error
            ? err.message
            : "Failed to save profile changes."
        );
      } finally {
        if (!cancelled) setSaving(false);
      }
    }, 800);

    return () => {
      cancelled = true;
      clearTimeout(timeout);
    };
  }, [editing, name, bio, savedName, savedBio, profile]);

  function handleCancel() {
    setName(savedName);
    setBio(savedBio);
    setEditing(false);
    setError("");
    setSuccess("");
  }

  if (loading) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center gap-3">
        <RefreshCw className="animate-spin text-green-700" size={26} />
        <p className="text-sm text-gray-500">Loading seller profile...</p>
      </div>
    );
  }

  if (!profile) {
    return (
      <div className="mx-auto max-w-xl rounded-xl border border-red-200 bg-red-50 p-6 text-center">
        <AlertCircle className="mx-auto text-red-600" size={32} />
        <h2 className="mt-3 font-semibold text-red-800">
          Unable to load seller profile
        </h2>
        <p className="mt-2 text-sm text-red-700">{error}</p>
        <button
          type="button"
          onClick={() => void fetchProfile()}
          className="mt-4 rounded-lg bg-green-700 px-4 py-2 text-sm font-medium text-white"
        >
          Try Again
        </button>
      </div>
    );
  }

  return (
    <div className="min-h-screen space-y-6 bg-gray-50 p-4 sm:p-6 lg:p-8">
      {/* Header */}
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <div className="flex items-center gap-2">
            <UserRound size={26} className="text-green-700" />
            <h1 className="text-2xl font-bold text-gray-900">
              Seller Profile
            </h1>
          </div>
          <p className="mt-2 text-sm text-gray-500">
            Manage your seller information and public profile.
          </p>
        </div>

        <div className="flex gap-2">
          <button
            type="button"
            onClick={() => void fetchProfile()}
            disabled={saving}
            className="inline-flex items-center gap-2 rounded-lg border border-gray-300 bg-white px-4 py-2.5 text-sm font-medium text-gray-700 hover:bg-gray-50 disabled:opacity-50"
          >
            <RefreshCw size={16} />
            Refresh
          </button>

          {!editing ? (
            <button
              type="button"
              onClick={() => {
                setEditing(true);
                setError("");
                setSuccess("");
              }}
              className="inline-flex items-center gap-2 rounded-lg bg-green-700 px-4 py-2.5 text-sm font-medium text-white hover:bg-green-800"
            >
              <Edit3 size={16} />
              Edit Profile
            </button>
          ) : (
            <button
              type="button"
              onClick={handleCancel}
              disabled={saving}
              className="inline-flex items-center gap-2 rounded-lg border border-gray-300 bg-white px-4 py-2.5 text-sm font-medium text-gray-700 hover:bg-gray-50 disabled:opacity-50"
            >
              <X size={16} />
              Cancel
            </button>
          )}
        </div>
      </div>

      {/* Notifications */}
      {error && (
        <div className="flex items-center gap-2 rounded-lg border border-red-200 bg-red-50 p-4 text-sm text-red-700">
          <AlertCircle size={18} />
          {error}
        </div>
      )}

      {success && (
        <div className="flex items-center gap-2 rounded-lg border border-green-200 bg-green-50 p-4 text-sm text-green-800">
          <CheckCircle2 size={18} />
          {success}
        </div>
      )}

      {saving && (
        <div className="flex items-center gap-2 text-sm text-gray-500">
          <RefreshCw size={15} className="animate-spin" />
          Saving your changes...
        </div>
      )}

      <div className="grid grid-cols-1 items-start gap-6 xl:grid-cols-3">
        {/* Profile details */}
        <section className="space-y-6 xl:col-span-2">
          <div className="rounded-xl border border-gray-200 bg-white p-5 shadow-sm sm:p-6">
            <h2 className="text-lg font-semibold text-gray-900">
              Personal Information
            </h2>

            <p className="mt-1 text-sm text-gray-500">
              Only your display name and bio can be edited.
            </p>

            {/* Profile image - read only */}
            <div className="mt-6 flex items-center gap-4 border-b border-gray-100 pb-6">
              {profile.image ? (
                <img
                  src={profile.image}
                  alt="Seller profile"
                  className="h-20 w-20 rounded-full border border-gray-200 bg-gray-50 object-cover"
                />
              ) : (
                <div className="flex h-20 w-20 items-center justify-center rounded-full bg-green-50">
                  <UserRound size={34} className="text-green-700" />
                </div>
              )}

              <div>
                <p className="font-semibold text-gray-800">Profile Image</p>
                <p className="mt-1 text-xs text-gray-500">
                  Profile image cannot be changed here.
                </p>
              </div>
            </div>

            <div className="mt-6 space-y-5">
              {/* Name */}
              <div>
                <label
                  htmlFor="seller-name"
                  className="mb-2 block text-sm font-medium text-gray-700"
                >
                  Display Name
                </label>

                <div className="relative">
                  <UserRound
                    size={17}
                    className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
                  />
                  <input
                    id="seller-name"
                    type="text"
                    value={name}
                    onChange={(event) => setName(event.target.value)}
                    maxLength={80}
                    disabled={!editing}
                    className="w-full rounded-lg border border-gray-300 py-2.5 pl-10 pr-3 text-sm outline-none focus:border-green-600 focus:ring-2 focus:ring-green-100 disabled:cursor-not-allowed disabled:bg-gray-50"
                  />
                </div>
              </div>

              {/* Email */}
              <div>
                <label
                  htmlFor="seller-email"
                  className="mb-2 block text-sm font-medium text-gray-700"
                >
                  Email Address
                </label>

                <div className="relative">
                  <Mail
                    size={17}
                    className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
                  />
                  <input
                    id="seller-email"
                    type="email"
                    value={profile.email}
                    readOnly
                    className="w-full cursor-not-allowed rounded-lg border border-gray-200 bg-gray-50 py-2.5 pl-10 pr-3 text-sm text-gray-500"
                  />
                </div>
              </div>

              {/* Phone */}
              <div>
                <label
                  htmlFor="seller-phone"
                  className="mb-2 block text-sm font-medium text-gray-700"
                >
                  Contact Number
                </label>

                <div className="relative">
                  <Phone
                    size={17}
                    className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
                  />
                  <input
                    id="seller-phone"
                    type="tel"
                    value={profile.phone ?? ""}
                    readOnly
                    className="w-full cursor-not-allowed rounded-lg border border-gray-200 bg-gray-50 py-2.5 pl-10 pr-3 text-sm text-gray-500"
                  />
                </div>
              </div>

              {/* Bio */}
              <div>
                <div className="mb-2 flex items-center justify-between">
                  <label
                    htmlFor="seller-bio"
                    className="block text-sm font-medium text-gray-700"
                  >
                    Seller Bio
                  </label>

                  <span className="text-xs text-gray-400">
                    {bio.length}/1000
                  </span>
                </div>

                <div className="relative">
                  <FileText
                    size={17}
                    className="absolute left-3 top-3 text-gray-400"
                  />
                  <textarea
                    id="seller-bio"
                    value={bio}
                    onChange={(event) => setBio(event.target.value)}
                    maxLength={1000}
                    rows={5}
                    disabled={!editing}
                    placeholder="Tell customers about yourself..."
                    className="w-full resize-y rounded-lg border border-gray-300 py-2.5 pl-10 pr-3 text-sm leading-6 outline-none focus:border-green-600 focus:ring-2 focus:ring-green-100 disabled:cursor-not-allowed disabled:bg-gray-50"
                  />
                </div>
              </div>

              {editing && (
                <p className="text-xs text-gray-500">
                  Your name and bio are saved automatically after you stop typing.
                </p>
              )}
            </div>
          </div>

          {/* Account information */}
          <div className="rounded-xl border border-gray-200 bg-white p-5 shadow-sm sm:p-6">
            <div className="mb-5 flex items-center gap-2">
              <ShieldCheck size={21} className="text-green-700" />
              <h2 className="text-lg font-semibold text-gray-900">
                Account Information
              </h2>
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div className="rounded-lg bg-gray-50 p-4">
                <p className="text-xs text-gray-500">Account Role</p>
                <p className="mt-1 font-semibold capitalize text-gray-900">
                  {profile.role}
                </p>
              </div>

              <div className="rounded-lg bg-gray-50 p-4">
                <p className="text-xs text-gray-500">Account Status</p>
                <p className="mt-1 font-semibold capitalize text-gray-900">
                  {profile.accountStatus}
                </p>
              </div>

              <div className="rounded-lg bg-gray-50 p-4 sm:col-span-2">
                <p className="text-xs text-gray-500">Seller ID</p>
                <p className="mt-1 break-all font-mono text-sm text-gray-700">
                  {profile.id}
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* Public preview */}
        <aside className="space-y-6">
          <section className="overflow-hidden rounded-xl border border-gray-200 bg-white shadow-sm">
            <div className="flex items-center justify-between bg-green-800 px-5 py-4 text-white">
              <div>
                <h2 className="font-semibold">Public Profile Preview</h2>
                <p className="mt-1 text-xs text-green-100">
                  Customer-facing information
                </p>
              </div>
              <Store size={22} />
            </div>

            <div className="p-5 text-center">
              {profile.image ? (
                <img
                  src={profile.image}
                  alt={name}
                  className="mx-auto h-24 w-24 rounded-full border border-gray-200 object-cover"
                />
              ) : (
                <div className="mx-auto flex h-24 w-24 items-center justify-center rounded-full bg-green-50">
                  <UserRound size={38} className="text-green-700" />
                </div>
              )}

              <h3 className="mt-4 break-words text-xl font-bold text-gray-900">
                {name || "Seller Name"}
              </h3>

              <span className="mt-2 inline-flex items-center gap-1 rounded-full bg-green-50 px-3 py-1 text-xs font-medium text-green-700">
                <ShieldCheck size={13} />
                Seller
              </span>

              <p className="mt-4 whitespace-pre-wrap break-words text-sm leading-6 text-gray-600">
                {bio || "Your seller bio will appear here."}
              </p>

              <div className="mt-6 border-t border-gray-100 pt-4 text-sm">
                <span className="text-gray-500">Approved Products: </span>
                <strong className="text-gray-900">{products.length}</strong>
              </div>
            </div>
          </section>

          <section className="rounded-xl border border-blue-200 bg-blue-50 p-4">
            <div className="flex items-start gap-2">
              <ShieldCheck
                size={19}
                className="mt-0.5 shrink-0 text-blue-700"
              />
              <div>
                <h3 className="text-sm font-semibold text-blue-900">
                  Profile Privacy
                </h3>
                <p className="mt-1 text-xs leading-5 text-blue-800">
                  Your email address and phone number are read-only here.
                  Only your public display name and bio can be edited.
                </p>
              </div>
            </div>
          </section>
        </aside>
      </div>

      {/* Approved products */}
      <section className="rounded-xl border border-gray-200 bg-white p-5 shadow-sm sm:p-6">
        <div className="mb-5 flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <div className="flex items-center gap-2">
              <Package size={21} className="text-green-700" />
              <h2 className="text-lg font-semibold text-gray-900">
                Public Product Listings
              </h2>
            </div>
            <p className="mt-1 text-sm text-gray-500">
              Your approved products are visible to customers.
            </p>
          </div>

          <span className="w-fit rounded-full bg-green-50 px-3 py-1 text-xs font-semibold text-green-700">
            {products.length} Approved
          </span>
        </div>

        {products.length === 0 ? (
          <div className="rounded-xl border border-dashed border-gray-300 px-5 py-14 text-center">
            <Package size={36} className="mx-auto text-gray-400" />
            <h3 className="mt-3 font-semibold text-gray-800">
              No approved products yet
            </h3>
            <p className="mt-2 text-sm text-gray-500">
              Your approved products will appear here after administrator approval.
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {products.map((product) => (
              <article
                key={product.id}
                className="overflow-hidden rounded-xl border border-gray-200 transition hover:shadow-md"
              >
                {product.thumbnail ? (
                  <img
                    src={product.thumbnail}
                    alt={product.productName}
                    className="h-48 w-full bg-gray-100 object-cover"
                  />
                ) : (
                  <div className="flex h-48 items-center justify-center bg-gray-100">
                    <Package size={36} className="text-gray-400" />
                  </div>
                )}

                <div className="p-4">
                  <div className="flex items-start justify-between gap-2">
                    <h3 className="line-clamp-2 font-semibold text-gray-900">
                      {product.productName}
                    </h3>
                    <span className="shrink-0 rounded-full bg-green-50 px-2 py-1 text-[10px] font-semibold text-green-700">
                      Approved
                    </span>
                  </div>

                  <p className="mt-2 text-xs text-gray-500">
                    {product.category}
                  </p>

                  <p className="mt-3 line-clamp-2 text-sm leading-5 text-gray-600">
                    {product.shortDescription}
                  </p>

                  <div className="mt-4 flex items-center justify-between gap-2 border-t border-gray-100 pt-3">
                    <div>
                      {product.discountPrice !== null &&
                      product.discountPrice > 0 ? (
                        <>
                          <p className="font-bold text-green-700">
                            {formatPrice(product.discountPrice)}
                          </p>
                          <p className="text-xs text-gray-400 line-through">
                            {formatPrice(product.regularPrice)}
                          </p>
                        </>
                      ) : (
                        <p className="font-bold text-gray-900">
                          {formatPrice(product.regularPrice)}
                        </p>
                      )}
                    </div>

                    <p className="text-right text-[11px] text-gray-400">
                      {formatDate(product.createdAt)}
                    </p>
                  </div>
                </div>
              </article>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
