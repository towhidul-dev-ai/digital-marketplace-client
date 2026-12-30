
// "use client";

// import Link from "next/link";
// import { useRouter } from "next/navigation";
// import { useState, type FormEvent } from "react";

// import {
//   UserRound,
//   Mail,
//   LockKeyhole,
//   Eye,
//   EyeOff,
//   ArrowRight,
//   ShoppingBag,
//   CheckCircle2,
//   ImagePlus,
//   Loader2,
// } from "lucide-react";

// import { signUp } from "@/lib/auth-client";
// import { toast } from "sonner";

// const SignUpPage = () => {
//   const router = useRouter();

//   const [showPassword, setShowPassword] = useState(false);
//   const [showConfirmPassword, setShowConfirmPassword] = useState(false);

//   const [profileImage, setProfileImage] = useState("");
//   const [imageError, setImageError] = useState(false);

//   const [loading, setLoading] = useState(false);

//   const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
//     e.preventDefault();

//     if (loading) return;

//     const formData = new FormData(e.currentTarget);

//     const name = String(formData.get("name") || "").trim();
//     const email = String(formData.get("email") || "").trim();
//     const password = String(formData.get("password") || "");
//     const confirmPassword = String(
//       formData.get("confirmPassword") || ""
//     );

//     // Validation
//     if (!name || !email || !password || !confirmPassword) {
//       toast.error("Please fill in all required fields.");
//       return;
//     }

//     if (password !== confirmPassword) {
//       toast.error("Passwords do not match.");
//       return;
//     }

//     if (!/(?=.*[a-z])(?=.*[A-Z]).{6,}/.test(password)) {
//       toast.error(
//         "Password must contain uppercase and lowercase letters and at least 6 characters."
//       );
//       return;
//     }

//     try {
//       setLoading(true);

//       const { data, error } = await signUp.email({
//         name,
//         email,
//         password,
//         ...(profileImage.trim()
//           ? { image: profileImage.trim() }
//           : {}),
//         callbackURL: "/",
//       });

//       if (error) {
//         toast.error(
//           error.message || "Registration failed. Please try again."
//         );
//         return;
//       }

//       if (data) {
//         toast.success("Account created successfully!");

//         router.replace("/");
//         router.refresh();
//       }
//     } catch (error) {
//       console.error("Signup error:", error);

//       toast.error(
//         error instanceof Error
//           ? error.message
//           : "Something went wrong. Please try again."
//       );
//     } finally {
//       setLoading(false);
//     }
//   };

//   return (
//     <div className="flex min-h-[calc(100vh-76px)] items-center justify-center bg-[#F8F7F2] px-4 py-12">
//       <div className="grid w-full max-w-5xl overflow-hidden rounded-3xl bg-white shadow-[0_15px_60px_rgba(57,71,64,0.08)] md:grid-cols-2">

//         {/* Left Side - Branding */}
//         <div className="relative hidden flex-col justify-between overflow-hidden bg-[#E8F0E9] p-10 md:flex lg:p-14">
//           <div className="absolute -right-20 -top-20 h-72 w-72 rounded-full bg-[#A8BFAE]/30 blur-2xl" />
//           <div className="absolute -bottom-20 -left-20 h-72 w-72 rounded-full bg-[#7895A8]/15 blur-2xl" />

//           <div className="relative z-10">
//             <Link href="/" className="inline-flex items-center gap-2">
//               <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-white text-[#394740] shadow-sm">
//                 <ShoppingBag size={23} />
//               </div>

//               <span className="text-2xl font-bold tracking-tight text-[#394740]">
//                 PixelMart
//               </span>
//             </Link>
//           </div>

//           <div className="relative z-10 my-12">
//             <span className="mb-5 inline-block rounded-full bg-white/80 px-4 py-2 text-xs font-semibold tracking-wider text-[#536B5B]">
//               JOIN OUR COMMUNITY
//             </span>

//             <h1 className="max-w-md text-4xl font-bold leading-tight tracking-tight text-[#394740] lg:text-5xl">
//               Create. Discover. Grow.
//             </h1>

//             <p className="mt-6 max-w-sm text-base leading-7 text-[#68776D]">
//               Join a creative community where you can discover amazing digital
//               products and share your own work with the world.
//             </p>

//             <div className="mt-10 space-y-4">
//               {[
//                 "Discover premium digital products",
//                 "Connect with creative sellers",
//                 "Build your digital collection",
//               ].map((item) => (
//                 <div key={item} className="flex items-center gap-3">
//                   <CheckCircle2 size={19} className="text-[#7895A8]" />

//                   <span className="text-sm font-medium text-[#536B5B]">
//                     {item}
//                   </span>
//                 </div>
//               ))}
//             </div>
//           </div>

//           <p className="relative z-10 text-xs text-[#7C8B80]">
//             © 2026 PixelMart. All rights reserved.
//           </p>
//         </div>

//         {/* Right Side - Signup Form */}
//         <div className="flex items-center justify-center p-6 sm:p-10 lg:p-14">
//           <div className="w-full max-w-md">

//             {/* Mobile Branding */}
//             <div className="mb-7 md:hidden">
//               <Link href="/" className="inline-flex items-center gap-2">
//                 <ShoppingBag className="text-[#7895A8]" size={27} />

//                 <span className="text-2xl font-bold text-[#394740]">
//                   PixelMart
//                 </span>
//               </Link>
//             </div>

//             {/* Heading */}
//             <div className="mb-7">
//               <p className="mb-3 text-sm font-semibold uppercase tracking-widest text-[#7895A8]">
//                 Get Started
//               </p>

//               <h2 className="text-3xl font-bold tracking-tight text-[#394740]">
//                 Create your account
//               </h2>

//               <p className="mt-3 text-sm leading-6 text-gray-500">
//                 Join PixelMart and explore a world of digital possibilities.
//               </p>
//             </div>

//             <form onSubmit={handleSubmit} className="space-y-4">

//               {/* Full Name */}
//               <div>
//                 <label
//                   htmlFor="name"
//                   className="mb-2 block text-sm font-semibold text-[#394740]"
//                 >
//                   Full Name
//                 </label>

//                 <div className="relative">
//                   <UserRound
//                     className="absolute left-4 top-1/2 -translate-y-1/2 text-[#91A197]"
//                     size={19}
//                   />

//                   <input
//                     id="name"
//                     name="name"
//                     type="text"
//                     placeholder="Enter your full name"
//                     autoComplete="name"
//                     required
//                     maxLength={100}
//                     disabled={loading}
//                     className="h-12 w-full rounded-xl border border-[#E5E9E4] bg-[#FCFDFC] pl-12 pr-4 text-sm text-[#394740] outline-none transition placeholder:text-gray-400 focus:border-[#A8BFAE] focus:ring-4 focus:ring-[#E8F0E9] disabled:opacity-60"
//                   />
//                 </div>
//               </div>

//               {/* Profile Image URL */}
//               <div>
//                 <label
//                   htmlFor="profileImage"
//                   className="mb-2 block text-sm font-semibold text-[#394740]"
//                 >
//                   Profile Image URL
//                   <span className="ml-2 text-xs font-normal text-gray-400">
//                     (Optional)
//                   </span>
//                 </label>

//                 <div className="flex items-center gap-3">
//                   <div className="flex h-12 w-12 shrink-0 items-center justify-center overflow-hidden rounded-full border border-[#E5E9E4] bg-[#E8F0E9]">
//                     {profileImage.trim() && !imageError ? (
//                       <img
//                         src={profileImage}
//                         alt="Profile preview"
//                         className="h-full w-full object-cover"
//                         onError={() => setImageError(true)}
//                         onLoad={() => setImageError(false)}
//                       />
//                     ) : (
//                       <ImagePlus size={21} className="text-[#7895A8]" />
//                     )}
//                   </div>

//                   <input
//                     id="profileImage"
//                     name="profileImage"
//                     type="url"
//                     value={profileImage}
//                     onChange={(e) => {
//                       setProfileImage(e.target.value);
//                       setImageError(false);
//                     }}
//                     placeholder="https://example.com/profile.jpg"
//                     disabled={loading}
//                     className="h-12 min-w-0 flex-1 rounded-xl border border-[#E5E9E4] bg-[#FCFDFC] px-4 text-sm text-[#394740] outline-none transition placeholder:text-gray-400 focus:border-[#A8BFAE] focus:ring-4 focus:ring-[#E8F0E9] disabled:opacity-60"
//                   />
//                 </div>

//                 <p className="mt-1.5 text-xs text-gray-400">
//                   Add a direct image URL for your profile picture.
//                 </p>
//               </div>

//               {/* Email */}
//               <div>
//                 <label
//                   htmlFor="email"
//                   className="mb-2 block text-sm font-semibold text-[#394740]"
//                 >
//                   Email Address
//                 </label>

//                 <div className="relative">
//                   <Mail
//                     className="absolute left-4 top-1/2 -translate-y-1/2 text-[#91A197]"
//                     size={19}
//                   />

//                   <input
//                     id="email"
//                     name="email"
//                     type="email"
//                     placeholder="you@example.com"
//                     autoComplete="email"
//                     required
//                     disabled={loading}
//                     className="h-12 w-full rounded-xl border border-[#E5E9E4] bg-[#FCFDFC] pl-12 pr-4 text-sm text-[#394740] outline-none transition placeholder:text-gray-400 focus:border-[#A8BFAE] focus:ring-4 focus:ring-[#E8F0E9] disabled:opacity-60"
//                   />
//                 </div>
//               </div>

//               {/* Password */}
//               <div>
//                 <label
//                   htmlFor="password"
//                   className="mb-2 block text-sm font-semibold text-[#394740]"
//                 >
//                   Password
//                 </label>

//                 <div className="relative">
//                   <LockKeyhole
//                     className="absolute left-4 top-1/2 -translate-y-1/2 text-[#91A197]"
//                     size={19}
//                   />

//                   <input
//                     id="password"
//                     name="password"
//                     type={showPassword ? "text" : "password"}
//                     placeholder="Create a password"
//                     autoComplete="new-password"
//                     minLength={6}
//                     pattern="(?=.*[a-z])(?=.*[A-Z]).{6,}"
//                     title="Password must contain uppercase and lowercase letters and at least 6 characters."
//                     required
//                     disabled={loading}
//                     className="h-12 w-full rounded-xl border border-[#E5E9E4] bg-[#FCFDFC] pl-12 pr-12 text-sm text-[#394740] outline-none transition placeholder:text-gray-400 focus:border-[#A8BFAE] focus:ring-4 focus:ring-[#E8F0E9] disabled:opacity-60"
//                   />

//                   <button
//                     type="button"
//                     onClick={() => setShowPassword(!showPassword)}
//                     aria-label={showPassword ? "Hide password" : "Show password"}
//                     className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-400 hover:text-[#394740]"
//                   >
//                     {showPassword ? <EyeOff size={19} /> : <Eye size={19} />}
//                   </button>
//                 </div>

//                 <p className="mt-1.5 text-xs text-gray-400">
//                   At least 6 characters, including uppercase and lowercase letters.
//                 </p>
//               </div>

//               {/* Confirm Password */}
//               <div>
//                 <label
//                   htmlFor="confirmPassword"
//                   className="mb-2 block text-sm font-semibold text-[#394740]"
//                 >
//                   Confirm Password
//                 </label>

//                 <div className="relative">
//                   <LockKeyhole
//                     className="absolute left-4 top-1/2 -translate-y-1/2 text-[#91A197]"
//                     size={19}
//                   />

//                   <input
//                     id="confirmPassword"
//                     name="confirmPassword"
//                     type={showConfirmPassword ? "text" : "password"}
//                     placeholder="Confirm your password"
//                     autoComplete="new-password"
//                     required
//                     disabled={loading}
//                     className="h-12 w-full rounded-xl border border-[#E5E9E4] bg-[#FCFDFC] pl-12 pr-12 text-sm text-[#394740] outline-none transition placeholder:text-gray-400 focus:border-[#A8BFAE] focus:ring-4 focus:ring-[#E8F0E9] disabled:opacity-60"
//                   />

//                   <button
//                     type="button"
//                     onClick={() =>
//                       setShowConfirmPassword(!showConfirmPassword)
//                     }
//                     aria-label={
//                       showConfirmPassword
//                         ? "Hide confirm password"
//                         : "Show confirm password"
//                     }
//                     className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-400 hover:text-[#394740]"
//                   >
//                     {showConfirmPassword ? (
//                       <EyeOff size={19} />
//                     ) : (
//                       <Eye size={19} />
//                     )}
//                   </button>
//                 </div>
//               </div>

//               {/* Terms */}
//               <div className="flex items-start gap-2 pt-1">
//                 <input
//                   id="terms"
//                   name="terms"
//                   type="checkbox"
//                   required
//                   disabled={loading}
//                   className="mt-1 h-4 w-4 rounded border-gray-300 accent-[#7895A8]"
//                 />

//                 <label
//                   htmlFor="terms"
//                   className="text-xs leading-5 text-gray-500"
//                 >
//                   I agree to the{" "}
//                   <Link
//                     href="/terms"
//                     className="font-semibold text-[#607E6A] hover:underline"
//                   >
//                     Terms & Conditions
//                   </Link>{" "}
//                   and{" "}
//                   <Link
//                     href="/privacy-policy"
//                     className="font-semibold text-[#607E6A] hover:underline"
//                   >
//                     Privacy Policy
//                   </Link>.
//                 </label>
//               </div>

//               {/* Submit */}
//               <button
//                 type="submit"
//                 disabled={loading}
//                 className="flex h-12 w-full items-center justify-center gap-2 rounded-xl bg-[#A8BFAE] text-sm font-bold text-[#29332F] shadow-sm transition hover:bg-[#91AD99] hover:shadow-md disabled:cursor-not-allowed disabled:opacity-60"
//               >
//                 {loading ? (
//                   <>
//                     <Loader2 size={18} className="animate-spin" />
//                     Creating Account...
//                   </>
//                 ) : (
//                   <>
//                     Create Account
//                     <ArrowRight size={18} />
//                   </>
//                 )}
//               </button>
//             </form>

//             <p className="mt-7 text-center text-sm text-gray-500">
//               Already have an account?{" "}
//               <Link
//                 href="/signin"
//                 className="font-bold text-[#607E6A] transition hover:text-[#394740]"
//               >
//                 Sign in
//               </Link>
//             </p>

//             <p className="mt-6 text-center text-xs text-gray-400">
//               © 2026 PixelMart. All rights reserved.
//             </p>
//           </div>
//         </div>
//       </div>
//     </div>
//   );
// };

// export default SignUpPage;



"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";

import {
  UserRound,
  Mail,
  LockKeyhole,
  Eye,
  EyeOff,
  ArrowRight,
  ShoppingBag,
  CheckCircle2,
  ImagePlus,
  Loader2,
  Code2,
} from "lucide-react";

import { signIn, signUp } from "@/lib/auth-client";
import { toast } from "sonner";

const SignUpPage = () => {
  const router = useRouter();

  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  const [profileImage, setProfileImage] = useState("");
  const [imageError, setImageError] = useState(false);

  const [loading, setLoading] = useState(false);
  const [githubLoading, setGithubLoading] = useState(false);

  // Email and password registration
  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    if (loading || githubLoading) return;

    const formData = new FormData(e.currentTarget);

    const name = String(formData.get("name") || "").trim();
    const email = String(formData.get("email") || "")
      .trim()
      .toLowerCase();
    const password = String(formData.get("password") || "");
    const confirmPassword = String(
      formData.get("confirmPassword") || ""
    );

    const acceptedTerms = formData.get("terms") === "on";

    if (!name || !email || !password || !confirmPassword) {
      toast.error("Please fill in all required fields.");
      return;
    }

    if (!acceptedTerms) {
      toast.error("Please accept the Terms & Conditions.");
      return;
    }

    if (password !== confirmPassword) {
      toast.error("Passwords do not match.");
      return;
    }

    if (!/(?=.*[a-z])(?=.*[A-Z]).{6,}/.test(password)) {
      toast.error(
        "Password must contain uppercase and lowercase letters and at least 6 characters."
      );
      return;
    }

    try {
      setLoading(true);

      const { data, error } = await signUp.email({
        name,
        email,
        password,
        ...(profileImage.trim()
          ? { image: profileImage.trim() }
          : {}),
        callbackURL: "/",
      });

      if (error) {
        toast.error(
          error.message || "Registration failed. Please try again."
        );
        return;
      }

      if (data) {
        toast.success("Account created successfully!");

        router.replace("/");
        router.refresh();
      }
    } catch (error) {
      console.error("Signup error:", error);

      toast.error(
        error instanceof Error
          ? error.message
          : "Something went wrong. Please try again."
      );
    } finally {
      setLoading(false);
    }
  };

  // GitHub OAuth registration
  const handleGithubAuth = async () => {
    if (loading || githubLoading) return;

    try {
      setGithubLoading(true);

      const { error } = await signIn.social({
        provider: "github",
        callbackURL: "/",
      });

      if (error) {
        console.error("GitHub signup error:", error);

        toast.error(
          error.message || "Unable to sign up with GitHub."
        );

        setGithubLoading(false);
      }
    } catch (error) {
      console.error("GitHub signup error:", error);

      toast.error(
        "Something went wrong while connecting to GitHub."
      );

      setGithubLoading(false);
    }
  };

  return (
    <div className="flex min-h-[calc(100vh-76px)] items-center justify-center bg-[#F8F7F2] px-4 py-12">
      <div className="grid w-full max-w-5xl overflow-hidden rounded-3xl bg-white shadow-[0_15px_60px_rgba(57,71,64,0.08)] md:grid-cols-2">

        {/* Left Side - Branding */}

        <div className="relative hidden flex-col justify-between overflow-hidden bg-[#E8F0E9] p-10 md:flex lg:p-14">
          <div className="absolute -right-20 -top-20 h-72 w-72 rounded-full bg-[#A8BFAE]/30 blur-2xl" />

          <div className="absolute -bottom-20 -left-20 h-72 w-72 rounded-full bg-[#7895A8]/15 blur-2xl" />

          <div className="relative z-10">
            <Link href="/" className="inline-flex items-center gap-2">
              <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-white text-[#394740] shadow-sm">
                <ShoppingBag size={23} />
              </div>

              <span className="text-2xl font-bold tracking-tight text-[#394740]">
                PixelMart
              </span>
            </Link>
          </div>

          <div className="relative z-10 my-12">
            <span className="mb-5 inline-block rounded-full bg-white/80 px-4 py-2 text-xs font-semibold tracking-wider text-[#536B5B]">
              JOIN OUR COMMUNITY
            </span>

            <h1 className="max-w-md text-4xl font-bold leading-tight tracking-tight text-[#394740] lg:text-5xl">
              Create. Discover. Grow.
            </h1>

            <p className="mt-6 max-w-sm text-base leading-7 text-[#68776D]">
              Join a creative community where you can discover amazing digital
              products and share your own work with the world.
            </p>

            <div className="mt-10 space-y-4">
              {[
                "Discover premium digital products",
                "Connect with creative sellers",
                "Build your digital collection",
              ].map((item) => (
                <div key={item} className="flex items-center gap-3">
                  <CheckCircle2 size={19} className="text-[#7895A8]" />

                  <span className="text-sm font-medium text-[#536B5B]">
                    {item}
                  </span>
                </div>
              ))}
            </div>
          </div>

          <p className="relative z-10 text-xs text-[#7C8B80]">
            © 2026 PixelMart. All rights reserved.
          </p>
        </div>

        {/* Right Side - Signup Form */}

        <div className="flex items-center justify-center p-6 sm:p-10 lg:p-14">
          <div className="w-full max-w-md">

            {/* Mobile Branding */}

            <div className="mb-7 md:hidden">
              <Link href="/" className="inline-flex items-center gap-2">
                <ShoppingBag className="text-[#7895A8]" size={27} />

                <span className="text-2xl font-bold text-[#394740]">
                  PixelMart
                </span>
              </Link>
            </div>

            {/* Heading */}

            <div className="mb-7">
              <p className="mb-3 text-sm font-semibold uppercase tracking-widest text-[#7895A8]">
                Get Started
              </p>

              <h2 className="text-3xl font-bold tracking-tight text-[#394740]">
                Create your account
              </h2>

              <p className="mt-3 text-sm leading-6 text-gray-500">
                Join PixelMart and explore a world of digital possibilities.
              </p>
            </div>

            {/* Email Registration Form */}

            <form onSubmit={handleSubmit} className="space-y-4">

              {/* Full Name */}

              <div>
                <label
                  htmlFor="name"
                  className="mb-2 block text-sm font-semibold text-[#394740]"
                >
                  Full Name
                </label>

                <div className="relative">
                  <UserRound
                    className="absolute left-4 top-1/2 -translate-y-1/2 text-[#91A197]"
                    size={19}
                  />

                  <input
                    id="name"
                    name="name"
                    type="text"
                    placeholder="Enter your full name"
                    autoComplete="name"
                    required
                    maxLength={100}
                    disabled={loading || githubLoading}
                    className="h-12 w-full rounded-xl border border-[#E5E9E4] bg-[#FCFDFC] pl-12 pr-4 text-sm text-[#394740] outline-none transition placeholder:text-gray-400 focus:border-[#A8BFAE] focus:ring-4 focus:ring-[#E8F0E9] disabled:opacity-60"
                  />
                </div>
              </div>

              {/* Profile Image URL */}

              <div>
                <label
                  htmlFor="profileImage"
                  className="mb-2 block text-sm font-semibold text-[#394740]"
                >
                  Profile Image URL
                  <span className="ml-2 text-xs font-normal text-gray-400">
                    (Optional)
                  </span>
                </label>

                <div className="flex items-center gap-3">
                  <div className="flex h-12 w-12 shrink-0 items-center justify-center overflow-hidden rounded-full border border-[#E5E9E4] bg-[#E8F0E9]">
                    {profileImage.trim() && !imageError ? (
                      <img
                        src={profileImage}
                        alt="Profile preview"
                        className="h-full w-full object-cover"
                        onError={() => setImageError(true)}
                        onLoad={() => setImageError(false)}
                      />
                    ) : (
                      <ImagePlus
                        size={21}
                        className="text-[#7895A8]"
                      />
                    )}
                  </div>

                  <input
                    id="profileImage"
                    name="profileImage"
                    type="url"
                    value={profileImage}
                    onChange={(e) => {
                      setProfileImage(e.target.value);
                      setImageError(false);
                    }}
                    placeholder="https://example.com/profile.jpg"
                    disabled={loading || githubLoading}
                    className="h-12 min-w-0 flex-1 rounded-xl border border-[#E5E9E4] bg-[#FCFDFC] px-4 text-sm text-[#394740] outline-none transition placeholder:text-gray-400 focus:border-[#A8BFAE] focus:ring-4 focus:ring-[#E8F0E9] disabled:opacity-60"
                  />
                </div>

                <p className="mt-1.5 text-xs text-gray-400">
                  Add a direct image URL for your profile picture.
                </p>
              </div>

              {/* Email */}

              <div>
                <label
                  htmlFor="email"
                  className="mb-2 block text-sm font-semibold text-[#394740]"
                >
                  Email Address
                </label>

                <div className="relative">
                  <Mail
                    className="absolute left-4 top-1/2 -translate-y-1/2 text-[#91A197]"
                    size={19}
                  />

                  <input
                    id="email"
                    name="email"
                    type="email"
                    placeholder="you@example.com"
                    autoComplete="email"
                    required
                    disabled={loading || githubLoading}
                    className="h-12 w-full rounded-xl border border-[#E5E9E4] bg-[#FCFDFC] pl-12 pr-4 text-sm text-[#394740] outline-none transition placeholder:text-gray-400 focus:border-[#A8BFAE] focus:ring-4 focus:ring-[#E8F0E9] disabled:opacity-60"
                  />
                </div>
              </div>

              {/* Password */}

              <div>
                <label
                  htmlFor="password"
                  className="mb-2 block text-sm font-semibold text-[#394740]"
                >
                  Password
                </label>

                <div className="relative">
                  <LockKeyhole
                    className="absolute left-4 top-1/2 -translate-y-1/2 text-[#91A197]"
                    size={19}
                  />

                  <input
                    id="password"
                    name="password"
                    type={showPassword ? "text" : "password"}
                    placeholder="Create a password"
                    autoComplete="new-password"
                    minLength={6}
                    pattern="(?=.*[a-z])(?=.*[A-Z]).{6,}"
                    title="Password must contain uppercase and lowercase letters and at least 6 characters."
                    required
                    disabled={loading || githubLoading}
                    className="h-12 w-full rounded-xl border border-[#E5E9E4] bg-[#FCFDFC] pl-12 pr-12 text-sm text-[#394740] outline-none transition placeholder:text-gray-400 focus:border-[#A8BFAE] focus:ring-4 focus:ring-[#E8F0E9] disabled:opacity-60"
                  />

                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    disabled={loading || githubLoading}
                    aria-label={
                      showPassword ? "Hide password" : "Show password"
                    }
                    className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-400 hover:text-[#394740]"
                  >
                    {showPassword ? (
                      <EyeOff size={19} />
                    ) : (
                      <Eye size={19} />
                    )}
                  </button>
                </div>

                <p className="mt-1.5 text-xs text-gray-400">
                  At least 6 characters, including uppercase and lowercase letters.
                </p>
              </div>

              {/* Confirm Password */}

              <div>
                <label
                  htmlFor="confirmPassword"
                  className="mb-2 block text-sm font-semibold text-[#394740]"
                >
                  Confirm Password
                </label>

                <div className="relative">
                  <LockKeyhole
                    className="absolute left-4 top-1/2 -translate-y-1/2 text-[#91A197]"
                    size={19}
                  />

                  <input
                    id="confirmPassword"
                    name="confirmPassword"
                    type={showConfirmPassword ? "text" : "password"}
                    placeholder="Confirm your password"
                    autoComplete="new-password"
                    required
                    disabled={loading || githubLoading}
                    className="h-12 w-full rounded-xl border border-[#E5E9E4] bg-[#FCFDFC] pl-12 pr-12 text-sm text-[#394740] outline-none transition placeholder:text-gray-400 focus:border-[#A8BFAE] focus:ring-4 focus:ring-[#E8F0E9] disabled:opacity-60"
                  />

                  <button
                    type="button"
                    onClick={() =>
                      setShowConfirmPassword(!showConfirmPassword)
                    }
                    disabled={loading || githubLoading}
                    aria-label={
                      showConfirmPassword
                        ? "Hide confirm password"
                        : "Show confirm password"
                    }
                    className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-400 hover:text-[#394740]"
                  >
                    {showConfirmPassword ? (
                      <EyeOff size={19} />
                    ) : (
                      <Eye size={19} />
                    )}
                  </button>
                </div>
              </div>

              {/* Terms and Conditions */}

              <div className="flex items-start gap-2 pt-1">
                <input
                  id="terms"
                  name="terms"
                  type="checkbox"
                  required
                  disabled={loading || githubLoading}
                  className="mt-1 h-4 w-4 rounded border-gray-300 accent-[#7895A8]"
                />

                <label
                  htmlFor="terms"
                  className="text-xs leading-5 text-gray-500"
                >
                  I agree to the{" "}
                  <Link
                    href="/terms"
                    className="font-semibold text-[#607E6A] hover:underline"
                  >
                    Terms & Conditions
                  </Link>{" "}
                  and{" "}
                  <Link
                    href="/privacy-policy"
                    className="font-semibold text-[#607E6A] hover:underline"
                  >
                    Privacy Policy
                  </Link>.
                </label>
              </div>

              {/* Create Account Button */}

              <button
                type="submit"
                disabled={loading || githubLoading}
                className="flex h-12 w-full items-center justify-center gap-2 rounded-xl bg-[#A8BFAE] text-sm font-bold text-[#29332F] shadow-sm transition hover:bg-[#91AD99] hover:shadow-md disabled:cursor-not-allowed disabled:opacity-60"
              >
                {loading ? (
                  <>
                    <Loader2 size={18} className="animate-spin" />
                    Creating Account...
                  </>
                ) : (
                  <>
                    Create Account
                    <ArrowRight size={18} />
                  </>
                )}
              </button>
            </form>

            {/* Divider */}

            <div className="my-6 flex items-center gap-4">
              <div className="h-px flex-1 bg-[#E5E9E4]" />

              <span className="text-xs text-gray-400">
                OR SIGN UP WITH
              </span>

              <div className="h-px flex-1 bg-[#E5E9E4]" />
            </div>

            {/* GitHub Signup Button */}

            <button
              type="button"
              onClick={handleGithubAuth}
              disabled={loading || githubLoading}
              className="flex h-12 w-full items-center justify-center gap-3 rounded-xl border border-[#E5E9E4] bg-white text-sm font-semibold text-[#394740] transition hover:border-[#A8BFAE] hover:bg-[#F8FAF8] disabled:cursor-not-allowed disabled:opacity-60"
            >
              {githubLoading ? (
                <>
                  <Loader2 size={19} className="animate-spin" />
                  Connecting to GitHub...
                </>
              ) : (
                <>
                  <Code2 size={20} />
                  Continue with GitHub
                </>
              )}
            </button>

            {/* Sign In Link */}

            <p className="mt-7 text-center text-sm text-gray-500">
              Already have an account?{" "}
              <Link
                href="/signin"
                className="font-bold text-[#607E6A] transition hover:text-[#394740]"
              >
                Sign in
              </Link>
            </p>

            <p className="mt-6 text-center text-xs text-gray-400">
              © 2026 PixelMart. All rights reserved.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default SignUpPage;
