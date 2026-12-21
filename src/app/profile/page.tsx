
"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  Camera,
  Check,
  LayoutDashboard,
  Loader2,
  Mail,
  MapPin,
  Package,
  Save,
  ShieldCheck,
  ShoppingBag,
  User,
} from "lucide-react";
import { authClient } from "@/lib/auth-client";
import { toast } from "react-toastify";

const API_URL = process.env.NEXT_PUBLIC_API_URL?.replace(/\/$/, "");

type ProfileData = {
  location: string;
  bio: string;
};

export default function ProfilePage() {
  const { data: session, isPending } = authClient.useSession();
  const user = session?.user;

  const [name, setName] = useState<string | null>(null);
  const [location, setLocation] = useState("");
  const [bio, setBio] = useState("");

  const [preview, setPreview] = useState<string | null>(null);
  const [selectedImage, setSelectedImage] = useState<File | null>(null);

  const [uploading, setUploading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [profileLoading, setProfileLoading] = useState(true);

  const fileInputRef = useRef<HTMLInputElement>(null);

  const currentName = name ?? user?.name ?? "";
  const currentImage = preview || user?.image || "";

  // Load saved profile information from MongoDB.
  useEffect(() => {
    if (isPending) return;

    if (!user) return;

    let cancelled = false;

    const loadProfile = async () => {
      try {
        if (!API_URL) {
          throw new Error("API URL is not configured.");
        }

        const tokenResponse = await authClient.token();
        const token = tokenResponse.data?.token;

        if (!token) {
          throw new Error("Authentication token not found. Please login again.");
        }

        const response = await fetch(`${API_URL}/api/profile/me`, {
          method: "GET",
          headers: {
            Authorization: `Bearer ${token}`,
          },
          cache: "no-store",
        });

        const result = await response.json();

        if (!response.ok || !result.success) {
          throw new Error(result.message || "Could not load profile.");
        }

        if (!cancelled) {
          const profile: ProfileData = result.data;

          setLocation(profile.location || "");
          setBio(profile.bio || "");
        }
      } catch (error) {
        if (!cancelled) {
          toast.error(
            error instanceof Error
              ? error.message
              : "Could not load profile information."
          );
        }
      } finally {
        if (!cancelled) {
          setProfileLoading(false);
        }
      }
    };

    void loadProfile();

    return () => {
      cancelled = true;
    };
  }, [isPending, user?.id]);

  // Validate and preview selected image.
  const handleImageSelect = (file?: File) => {
    if (!file) return;

    const allowedTypes = [
      "image/jpeg",
      "image/png",
      "image/webp",
      "image/gif",
    ];

    if (!allowedTypes.includes(file.type)) {
      toast.error("Please select a JPG, PNG, WEBP or GIF image.");
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      toast.error("Image size must be less than 5 MB.");
      return;
    }

    setSelectedImage(file);

    const reader = new FileReader();

    reader.onload = () => {
      if (typeof reader.result === "string") {
        setPreview(reader.result);
      }
    };

    reader.onerror = () => {
      toast.error("Could not preview the selected image.");
      setSelectedImage(null);
    };

    reader.readAsDataURL(file);
  };

  // Upload profile picture to ImgBB and save it to Better Auth.
  const handleImageUpload = async () => {
    if (!selectedImage) {
      toast.error("Please select an image first.");
      return;
    }

    try {
      if (!API_URL) {
        throw new Error("API URL is not configured.");
      }

      setUploading(true);

      const tokenResponse = await authClient.token();
      const token = tokenResponse.data?.token;

      if (!token) {
        throw new Error("Authentication token not found. Please login again.");
      }

      const formData = new FormData();
      formData.append("image", selectedImage);

      const response = await fetch(`${API_URL}/api/profile/upload-image`, {
        method: "POST",
        headers: {
          Authorization: `Bearer ${token}`,
        },
        body: formData,
      });

      const result = await response.json();

      if (!response.ok || !result.success) {
        throw new Error(result.message || "Image upload failed.");
      }

      const imageUrl = result.data?.thumbnail;

      if (!imageUrl) {
        throw new Error("Uploaded image URL was not returned.");
      }

      const updateResponse = await authClient.updateUser({
        image: imageUrl,
      });

      if (updateResponse.error) {
        throw new Error(
          updateResponse.error.message || "Could not save profile image."
        );
      }

      setPreview(imageUrl);
      setSelectedImage(null);

      if (fileInputRef.current) {
        fileInputRef.current.value = "";
      }

      toast.success("Profile picture updated successfully!");
    } catch (error) {
      toast.error(
        error instanceof Error ? error.message : "Image upload failed."
      );
    } finally {
      setUploading(false);
    }
  };

  // Save name through Better Auth and location/bio through the profile API.
  const handleSave = async () => {
    if (!currentName.trim()) {
      toast.error("Name cannot be empty.");
      return;
    }

    if (location.length > 120) {
      toast.error("Location cannot exceed 120 characters.");
      return;
    }

    if (bio.length > 500) {
      toast.error("About Me cannot exceed 500 characters.");
      return;
    }

    try {
      if (!API_URL) {
        throw new Error("API URL is not configured.");
      }

      setSaving(true);

      const tokenResponse = await authClient.token();
      const token = tokenResponse.data?.token;

      if (!token) {
        throw new Error("Authentication token not found. Please login again.");
      }

      // Update name in Better Auth.
      const authResult = await authClient.updateUser({
        name: currentName.trim(),
      });

      if (authResult.error) {
        throw new Error(
          authResult.error.message || "Could not update your name."
        );
      }

      // Update location and bio in MongoDB.
      const response = await fetch(`${API_URL}/api/profile/me`, {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          location: location.trim(),
          bio: bio.trim(),
        }),
      });

      const result = await response.json();

      if (!response.ok || !result.success) {
        throw new Error(result.message || "Could not save profile details.");
      }

      setName(currentName.trim());

      toast.success("Profile updated successfully!");
    } catch (error) {
      toast.error(
        error instanceof Error
          ? error.message
          : "Could not update profile."
      );
    } finally {
      setSaving(false);
    }
  };

  if (isPending || (Boolean(user) && profileLoading)) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#F7F3EA]">
        <Loader2 className="h-8 w-8 animate-spin text-[#A58B65]" />
      </div>
    );
  }

  if (!user) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center bg-[#F7F3EA] px-6 text-center">
        <User className="mb-4 h-12 w-12 text-[#A58B65]" />

        <h1 className="text-2xl font-semibold text-[#25241F]">
          Login Required
        </h1>

        <p className="mt-2 text-sm text-[#777167]">
          Please login to access your profile.
        </p>

        <Link
          href="/login"
          className="mt-6 rounded-full bg-[#25241F] px-7 py-3 text-sm font-medium text-white"
        >
          Go to Login
        </Link>
      </div>
    );
  }

  return (
    <main className="min-h-screen bg-[#F7F3EA] px-4 py-10 md:px-8">
      <div className="mx-auto max-w-6xl">
        <Link
          href="/"
          className="mb-8 inline-flex items-center gap-2 text-sm text-[#777167] transition hover:text-[#25241F]"
        >
          <ArrowLeft size={17} />
          Back to Home
        </Link>

        <div className="mb-9">
          <p className="text-xs font-semibold uppercase tracking-[0.25em] text-[#A58B65]">
            Account Settings
          </p>

          <h1 className="mt-3 font-serif text-4xl text-[#25241F] md:text-5xl">
            My Profile
          </h1>

          <p className="mt-3 text-sm text-[#777167]">
            Manage your personal information and account details.
          </p>
        </div>

        <div className="grid gap-8 lg:grid-cols-[280px_1fr]">
          <aside className="h-fit rounded-2xl border border-[#EAE2D4] bg-white p-6">
            <div className="flex flex-col items-center text-center">
              <div className="relative">
                <div className="flex h-28 w-28 items-center justify-center overflow-hidden rounded-full border-4 border-[#F7F3EA] bg-[#EAE2D4]">
                  {currentImage ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                      src={currentImage}
                      alt="Profile"
                      className="h-full w-full object-cover"
                    />
                  ) : (
                    <User size={48} className="text-[#A58B65]" />
                  )}
                </div>

                <button
                  type="button"
                  onClick={() => fileInputRef.current?.click()}
                  className="absolute bottom-0 right-0 flex h-9 w-9 items-center justify-center rounded-full border-2 border-white bg-[#25241F] text-white transition hover:bg-[#A58B65]"
                  title="Change profile picture"
                >
                  <Camera size={16} />
                </button>

                <input
                  ref={fileInputRef}
                  type="file"
                  accept="image/jpeg,image/png,image/webp,image/gif"
                  className="hidden"
                  onChange={(event) =>
                    handleImageSelect(event.target.files?.[0])
                  }
                />
              </div>

              <h2 className="mt-5 text-lg font-semibold text-[#25241F]">
                {currentName || "User"}
              </h2>

              <p className="mt-1 break-all text-xs text-[#777167]">
                {user.email}
              </p>

              <div className="mt-4 rounded-full bg-[#F7F3EA] px-4 py-1.5 text-xs font-medium capitalize text-[#A58B65]">
                {String(
                  (user as typeof user & { role?: string }).role || "Buyer"
                )}
              </div>

              {selectedImage && (
                <div className="mt-5 w-full space-y-2">
                  <p className="break-all text-xs text-[#777167]">
                    {selectedImage.name}
                  </p>

                  <button
                    type="button"
                    onClick={handleImageUpload}
                    disabled={uploading}
                    className="flex w-full items-center justify-center gap-2 rounded-full bg-[#25241F] px-4 py-3 text-sm font-medium text-white transition hover:bg-[#A58B65] disabled:cursor-not-allowed disabled:opacity-60"
                  >
                    {uploading ? (
                      <>
                        <Loader2 size={16} className="animate-spin" />
                        Uploading...
                      </>
                    ) : (
                      <>
                        <Camera size={16} />
                        Upload Picture
                      </>
                    )}
                  </button>
                </div>
              )}

              <p className="mt-4 text-center text-[11px] leading-5 text-[#999184]">
                JPG, PNG, WEBP or GIF.
                <br />
                Maximum image size: 5 MB.
              </p>
            </div>

            <div className="my-6 border-t border-[#EAE2D4]" />

            <nav className="space-y-2">
              <Link
                href="/profile"
                className="flex items-center gap-3 rounded-xl bg-[#F7F3EA] px-4 py-3 text-sm font-medium text-[#25241F]"
              >
                <User size={17} />
                My Profile
              </Link>

              <Link
                href="/dashboard"
                className="flex items-center gap-3 rounded-xl px-4 py-3 text-sm text-[#777167] transition hover:bg-[#F7F3EA]"
              >
                <LayoutDashboard size={17} />
                Dashboard
              </Link>

              <Link
                href="/cart"
                className="flex items-center gap-3 rounded-xl px-4 py-3 text-sm text-[#777167] transition hover:bg-[#F7F3EA]"
              >
                <ShoppingBag size={17} />
                My Cart
              </Link>

              <Link
                href="/orders"
                className="flex items-center gap-3 rounded-xl px-4 py-3 text-sm text-[#777167] transition hover:bg-[#F7F3EA]"
              >
                <Package size={17} />
                My Orders
              </Link>
            </nav>
          </aside>

          <section className="rounded-2xl border border-[#EAE2D4] bg-white p-6 md:p-9">
            <div className="mb-8 flex items-center justify-between border-b border-[#EAE2D4] pb-5">
              <div>
                <h2 className="font-serif text-2xl text-[#25241F]">
                  Personal Information
                </h2>

                <p className="mt-2 text-sm text-[#777167]">
                  Update your profile details.
                </p>
              </div>

              <ShieldCheck className="h-7 w-7 text-[#A58B65]" />
            </div>

            <div className="space-y-6">
              <div>
                <label
                  htmlFor="profile-name"
                  className="mb-2 block text-sm font-medium text-[#25241F]"
                >
                  Full Name
                </label>

                <div className="relative">
                  <User
                    size={17}
                    className="absolute left-4 top-1/2 -translate-y-1/2 text-[#A58B65]"
                  />

                  <input
                    id="profile-name"
                    type="text"
                    value={currentName}
                    onChange={(event) => setName(event.target.value)}
                    maxLength={100}
                    placeholder="Enter your full name"
                    className="w-full rounded-xl border border-[#EAE2D4] bg-[#FDFCFA] py-3.5 pl-11 pr-4 text-sm text-[#25241F] outline-none transition focus:border-[#A58B65]"
                  />
                </div>
              </div>

              <div>
                <label
                  htmlFor="profile-email"
                  className="mb-2 block text-sm font-medium text-[#25241F]"
                >
                  Email Address
                </label>

                <div className="relative">
                  <Mail
                    size={17}
                    className="absolute left-4 top-1/2 -translate-y-1/2 text-[#A58B65]"
                  />

                  <input
                    id="profile-email"
                    type="email"
                    value={user.email || ""}
                    readOnly
                    className="w-full cursor-not-allowed rounded-xl border border-[#EAE2D4] bg-[#F7F3EA] py-3.5 pl-11 pr-4 text-sm text-[#777167] outline-none"
                  />
                </div>

                <p className="mt-2 text-xs text-[#999184]">
                  Email address cannot be changed here.
                </p>
              </div>

              <div>
                <label
                  htmlFor="profile-location"
                  className="mb-2 block text-sm font-medium text-[#25241F]"
                >
                  Location
                </label>

                <div className="relative">
                  <MapPin
                    size={17}
                    className="absolute left-4 top-1/2 -translate-y-1/2 text-[#A58B65]"
                  />

                  <input
                    id="profile-location"
                    type="text"
                    value={location}
                    onChange={(event) => setLocation(event.target.value)}
                    maxLength={120}
                    placeholder="Enter your location"
                    className="w-full rounded-xl border border-[#EAE2D4] bg-[#FDFCFA] py-3.5 pl-11 pr-4 text-sm text-[#25241F] outline-none transition focus:border-[#A58B65]"
                  />
                </div>

                <p className="mt-1 text-right text-xs text-[#999184]">
                  {location.length}/120
                </p>
              </div>

              <div>
                <label
                  htmlFor="profile-bio"
                  className="mb-2 block text-sm font-medium text-[#25241F]"
                >
                  About Me
                </label>

                <textarea
                  id="profile-bio"
                  rows={4}
                  value={bio}
                  onChange={(event) => setBio(event.target.value)}
                  maxLength={500}
                  placeholder="Write something about yourself..."
                  className="w-full resize-none rounded-xl border border-[#EAE2D4] bg-[#FDFCFA] px-4 py-3.5 text-sm text-[#25241F] outline-none transition focus:border-[#A58B65]"
                />

                <p className="mt-1 text-right text-xs text-[#999184]">
                  {bio.length}/500
                </p>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-4 border-t border-[#EAE2D4] pt-6">
                <p className="text-xs text-[#999184]">
                  Your profile details are saved to your account.
                </p>

                <button
                  type="button"
                  onClick={handleSave}
                  disabled={saving || profileLoading}
                  className="flex items-center gap-2 rounded-full bg-[#25241F] px-7 py-3.5 text-sm font-medium text-white transition hover:bg-[#A58B65] disabled:cursor-not-allowed disabled:opacity-60"
                >
                  {saving ? (
                    <Loader2 size={17} className="animate-spin" />
                  ) : (
                    <Save size={17} />
                  )}

                  {saving ? "Saving..." : "Save Changes"}

                  {!saving && <Check size={16} />}
                </button>
              </div>
            </div>
          </section>
        </div>
      </div>
    </main>
  );
}
