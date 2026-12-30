
// "use client";

// import Link from "next/link";
// import { useState, type FormEvent } from "react";
// import { useRouter } from "next/navigation";

// import {
//   Mail,
//   LockKeyhole,
//   Eye,
//   EyeOff,
//   ArrowRight,
//   ShoppingBag,
//   Loader2,
// } from "lucide-react";

// import { signIn } from "@/lib/auth-client";
// import { toast } from "sonner";

// const SigninPage = () => {
//   const router = useRouter();

//   const [showPassword, setShowPassword] = useState(false);
//   const [isLoading, setIsLoading] = useState(false);

//   const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
//     e.preventDefault();

//     if (isLoading) return;

//     const formData = new FormData(e.currentTarget);

//     const email = String(formData.get("email") || "")
//       .trim()
//       .toLowerCase();

//     const password = String(formData.get("password") || "");

//     const rememberMe = formData.get("remember") === "on";

//     if (!email || !password) {
//       toast.error("Please enter your email and password.");
//       return;
//     }

//     try {
//       setIsLoading(true);

//       // Connect with Better Auth
//       const { data, error } = await signIn.email({
//         email,
//         password,
//         rememberMe,
//         callbackURL: "/",
//       });

//       if (error) {
//         toast.error(
//           error.message || "Invalid email or password."
//         );
//         return;
//       }

//       if (!data) {
//         toast.error("Unable to sign in. Please try again.");
//         return;
//       }

//       toast.success("Welcome back! Login successful.");

//       // Redirect after successful authentication
//       router.replace("/");
//       router.refresh();

//     } catch (error) {
//       console.error("Sign in error:", error);

//       toast.error(
//         "Something went wrong. Please try again later."
//       );
//     } finally {
//       setIsLoading(false);
//     }
//   };

//   const handleGithubAuth = async () => {
//   try {
//     await authClient.signIn.social({
//       provider: "github",
//       callbackURL: "/dashboard",
//     });
//   } catch (error) {
//     console.error("GitHub authentication error:", error);
//     toast.error("Unable to continue with GitHub. Please try again.");
//   }
// };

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
//               YOUR DIGITAL MARKETPLACE
//             </span>

//             <h1 className="max-w-md text-4xl font-bold leading-tight tracking-tight text-[#394740] lg:text-5xl">
//               Great ideas deserve great digital products.
//             </h1>

//             <p className="mt-6 max-w-sm text-base leading-7 text-[#68776D]">
//               Discover premium templates, creative assets, and digital
//               resources to bring your next big idea to life.
//             </p>

//             <div className="mt-10 flex items-center gap-3">

//               <div className="flex -space-x-2">
//                 <div className="h-9 w-9 rounded-full border-2 border-[#E8F0E9] bg-[#A8BFAE]" />
//                 <div className="h-9 w-9 rounded-full border-2 border-[#E8F0E9] bg-[#7895A8]" />
//                 <div className="h-9 w-9 rounded-full border-2 border-[#E8F0E9] bg-[#D7C7A6]" />
//               </div>

//               <p className="text-sm font-medium text-[#536B5B]">
//                 A marketplace for creative minds
//               </p>

//             </div>

//           </div>

//           <p className="relative z-10 text-xs text-[#7C8B80]">
//             © 2026 PixelMart. All rights reserved.
//           </p>

//         </div>

//         {/* Right Side - Sign In Form */}

//         <div className="flex items-center justify-center p-6 sm:p-10 lg:p-14">

//           <div className="w-full max-w-md">

//             {/* Mobile Branding */}

//             <div className="mb-8 md:hidden">

//               <Link href="/" className="inline-flex items-center gap-2">

//                 <ShoppingBag className="text-[#7895A8]" size={27} />

//                 <span className="text-2xl font-bold text-[#394740]">
//                   PixelMart
//                 </span>

//               </Link>

//             </div>

//             {/* Heading */}

//             <div className="mb-8">

//               <p className="mb-3 text-sm font-semibold uppercase tracking-widest text-[#7895A8]">
//                 Welcome Back
//               </p>

//               <h2 className="text-3xl font-bold tracking-tight text-[#394740]">
//                 Sign in to your account
//               </h2>

//               <p className="mt-3 text-sm leading-6 text-gray-500">
//                 Enter your details below to access your PixelMart account.
//               </p>

//             </div>

//             {/* Sign In Form */}

//             <form onSubmit={handleSubmit} className="space-y-5">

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
//                     disabled={isLoading}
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
//                     placeholder="Enter your password"
//                     autoComplete="current-password"
//                     required
//                     disabled={isLoading}
//                     className="h-12 w-full rounded-xl border border-[#E5E9E4] bg-[#FCFDFC] pl-12 pr-12 text-sm text-[#394740] outline-none transition placeholder:text-gray-400 focus:border-[#A8BFAE] focus:ring-4 focus:ring-[#E8F0E9] disabled:opacity-60"
//                   />

//                   <button
//                     type="button"
//                     onClick={() => setShowPassword(!showPassword)}
//                     disabled={isLoading}
//                     aria-label={
//                       showPassword ? "Hide password" : "Show password"
//                     }
//                     className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-400 hover:text-[#394740]"
//                   >
//                     {showPassword ? (
//                       <EyeOff size={19} />
//                     ) : (
//                       <Eye size={19} />
//                     )}
//                   </button>

//                 </div>

//               </div>

//               {/* Remember Me */}

//               <div className="flex items-center justify-between">

//                 <label className="flex cursor-pointer items-center gap-2 text-sm text-gray-500">

//                   <input
//                     type="checkbox"
//                     name="remember"
//                     defaultChecked
//                     disabled={isLoading}
//                     className="h-4 w-4 rounded border-gray-300 accent-[#7895A8]"
//                   />

//                   Remember me

//                 </label>

//               </div>

//               {/* Submit Button */}

//               <button
//                 type="submit"
//                 disabled={isLoading}
//                 className="flex h-12 w-full items-center justify-center gap-2 rounded-xl bg-[#A8BFAE] text-sm font-bold text-[#29332F] shadow-sm transition hover:bg-[#91AD99] hover:shadow-md disabled:cursor-not-allowed disabled:opacity-60"
//               >

//                 {isLoading ? (
//                   <>
//                     <Loader2 size={18} className="animate-spin" />
//                     Signing in...
//                   </>
//                 ) : (
//                   <>
//                     Sign In
//                     <ArrowRight size={18} />
//                   </>
//                 )}

//               </button>

//             </form>

//             {/* Divider */}

//             <div className="my-7 flex items-center gap-4">

//               <div className="h-px flex-1 bg-[#E5E9E4]" />

//               <span className="text-xs text-gray-400">
//                 NEW TO PIXELMART?
//               </span>

//               <div className="h-px flex-1 bg-[#E5E9E4]" />

//             </div>

//             {/* Signup Link */}

//             <p className="text-center text-sm text-gray-500">

//               Don't have an account?{" "}

//               <Link
//                 href="/signup"
//                 className="font-bold text-[#607E6A] transition hover:text-[#394740]"
//               >
//                 Create an account
//               </Link>

//             </p>

//           </div>

//         </div>

//       </div>

//     </div>
//   );
// };

// export default SigninPage;



"use client";

import Link from "next/link";
import { useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";

import {
  Mail,
  LockKeyhole,
  Eye,
  EyeOff,
  ArrowRight,
  ShoppingBag,
  Loader2,
  Code2,
} from "lucide-react";

import { signIn } from "@/lib/auth-client";
import { toast } from "sonner";

const SigninPage = () => {
  const router = useRouter();

  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [isGithubLoading, setIsGithubLoading] = useState(false);

  // Email and password sign in
  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    if (isLoading || isGithubLoading) return;

    const formData = new FormData(e.currentTarget);

    const email = String(formData.get("email") || "")
      .trim()
      .toLowerCase();

    const password = String(formData.get("password") || "");

    const rememberMe = formData.get("remember") === "on";

    if (!email || !password) {
      toast.error("Please enter your email and password.");
      return;
    }

    try {
      setIsLoading(true);

      const { data, error } = await signIn.email({
        email,
        password,
        rememberMe,
        callbackURL: "/",
      });

      if (error) {
        toast.error(error.message || "Invalid email or password.");
        return;
      }

      if (!data) {
        toast.error("Unable to sign in. Please try again.");
        return;
      }

      toast.success("Welcome back! Login successful.");

      router.replace("/");
      router.refresh();
    } catch (error) {
      console.error("Sign in error:", error);

      toast.error(
        error instanceof Error
          ? error.message
          : "Something went wrong. Please try again later."
      );
    } finally {
      setIsLoading(false);
    }
  };

  // GitHub OAuth sign in
  const handleGithubAuth = async () => {
    if (isLoading || isGithubLoading) return;

    try {
      setIsGithubLoading(true);

      const { error } = await signIn.social({
        provider: "github",
        callbackURL: "/",
      });

      if (error) {
        console.error("GitHub authentication error:", error);

        toast.error(
          error.message || "Unable to sign in with GitHub."
        );

        setIsGithubLoading(false);
      }
    } catch (error) {
      console.error("GitHub authentication error:", error);

      toast.error(
        "Unable to continue with GitHub. Please try again."
      );

      setIsGithubLoading(false);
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
              YOUR DIGITAL MARKETPLACE
            </span>

            <h1 className="max-w-md text-4xl font-bold leading-tight tracking-tight text-[#394740] lg:text-5xl">
              Great ideas deserve great digital products.
            </h1>

            <p className="mt-6 max-w-sm text-base leading-7 text-[#68776D]">
              Discover premium templates, creative assets, and digital
              resources to bring your next big idea to life.
            </p>

            <div className="mt-10 flex items-center gap-3">
              <div className="flex -space-x-2">
                <div className="h-9 w-9 rounded-full border-2 border-[#E8F0E9] bg-[#A8BFAE]" />
                <div className="h-9 w-9 rounded-full border-2 border-[#E8F0E9] bg-[#7895A8]" />
                <div className="h-9 w-9 rounded-full border-2 border-[#E8F0E9] bg-[#D7C7A6]" />
              </div>

              <p className="text-sm font-medium text-[#536B5B]">
                A marketplace for creative minds
              </p>
            </div>
          </div>

          <p className="relative z-10 text-xs text-[#7C8B80]">
            © 2026 PixelMart. All rights reserved.
          </p>
        </div>

        {/* Right Side - Sign In Form */}

        <div className="flex items-center justify-center p-6 sm:p-10 lg:p-14">
          <div className="w-full max-w-md">

            {/* Mobile Branding */}

            <div className="mb-8 md:hidden">
              <Link href="/" className="inline-flex items-center gap-2">
                <ShoppingBag className="text-[#7895A8]" size={27} />

                <span className="text-2xl font-bold text-[#394740]">
                  PixelMart
                </span>
              </Link>
            </div>

            {/* Heading */}

            <div className="mb-8">
              <p className="mb-3 text-sm font-semibold uppercase tracking-widest text-[#7895A8]">
                Welcome Back
              </p>

              <h2 className="text-3xl font-bold tracking-tight text-[#394740]">
                Sign in to your account
              </h2>

              <p className="mt-3 text-sm leading-6 text-gray-500">
                Enter your details below to access your PixelMart account.
              </p>
            </div>

            {/* Email and Password Form */}

            <form onSubmit={handleSubmit} className="space-y-5">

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
                    disabled={isLoading || isGithubLoading}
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
                    placeholder="Enter your password"
                    autoComplete="current-password"
                    required
                    disabled={isLoading || isGithubLoading}
                    className="h-12 w-full rounded-xl border border-[#E5E9E4] bg-[#FCFDFC] pl-12 pr-12 text-sm text-[#394740] outline-none transition placeholder:text-gray-400 focus:border-[#A8BFAE] focus:ring-4 focus:ring-[#E8F0E9] disabled:opacity-60"
                  />

                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    disabled={isLoading || isGithubLoading}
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
              </div>

              {/* Remember Me */}

              <div className="flex items-center justify-between">
                <label className="flex cursor-pointer items-center gap-2 text-sm text-gray-500">
                  <input
                    type="checkbox"
                    name="remember"
                    defaultChecked
                    disabled={isLoading || isGithubLoading}
                    className="h-4 w-4 rounded border-gray-300 accent-[#7895A8]"
                  />

                  Remember me
                </label>
              </div>

              {/* Submit Button */}

              <button
                type="submit"
                disabled={isLoading || isGithubLoading}
                className="flex h-12 w-full items-center justify-center gap-2 rounded-xl bg-[#A8BFAE] text-sm font-bold text-[#29332F] shadow-sm transition hover:bg-[#91AD99] hover:shadow-md disabled:cursor-not-allowed disabled:opacity-60"
              >
                {isLoading ? (
                  <>
                    <Loader2 size={18} className="animate-spin" />
                    Signing in...
                  </>
                ) : (
                  <>
                    Sign In
                    <ArrowRight size={18} />
                  </>
                )}
              </button>
            </form>

            {/* Divider */}

            <div className="my-7 flex items-center gap-4">
              <div className="h-px flex-1 bg-[#E5E9E4]" />

              <span className="text-xs text-gray-400">
                OR CONTINUE WITH
              </span>

              <div className="h-px flex-1 bg-[#E5E9E4]" />
            </div>

            {/* GitHub Sign In Button */}

            <button
              type="button"
              onClick={handleGithubAuth}
              disabled={isLoading || isGithubLoading}
              className="flex h-12 w-full items-center justify-center gap-3 rounded-xl border border-[#E5E9E4] bg-white text-sm font-semibold text-[#394740] transition hover:border-[#A8BFAE] hover:bg-[#F8FAF8] disabled:cursor-not-allowed disabled:opacity-60"
            >
              {isGithubLoading ? (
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

            {/* Signup Link */}

            <div className="mt-7">
              <p className="text-center text-sm text-gray-500">
                Don't have an account?{" "}
                <Link
                  href="/signup"
                  className="font-bold text-[#607E6A] transition hover:text-[#394740]"
                >
                  Create an account
                </Link>
              </p>
            </div>

            <p className="mt-6 text-center text-xs text-gray-400">
              © 2026 PixelMart. All rights reserved.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default SigninPage;
