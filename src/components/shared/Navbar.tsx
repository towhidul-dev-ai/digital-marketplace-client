


// "use client";

// import { useEffect, useState } from "react";
// import Link from "next/link";
// import { usePathname, useRouter } from "next/navigation";

// import {
//   Menu,
//   X,
//   ShoppingBag,
//   ArrowRight,
//   UserRound,
//   LayoutDashboard,
//   LogOut,
//   ChevronDown,
//   Settings,
//   Loader2,
//   ShieldCheck,
// } from "lucide-react";

// import { authClient } from "@/lib/auth-client";
// import { toast } from "sonner";

// type UserRole = "admin" | "seller" | "buyer";

// interface PixelMartUser {
//   name?: string | null;
//   email: string;
//   image?: string | null;
//   role?: UserRole;
// }

// const navLinks = [
//   { name: "Home", href: "/" },
//   { name: "Explore Products", href: "/explore" },
//   { name: "Become a Seller", href: "/become-a-seller" },
//   { name: "About", href: "/about" },
//   { name: "Contact", href: "/contact" },
// ];

// const roleLabels: Record<UserRole, string> = {
//   admin: "Administrator",
//   seller: "Seller",
//   buyer: "Buyer",
// };

// const Navbar = () => {
//   const router = useRouter();
//   const pathname = usePathname();

//   // Better Auth session
//   const { data: session, isPending } = authClient.useSession();

//   // Menu states
//   const [isOpen, setIsOpen] = useState(false);
//   const [isProfileOpen, setIsProfileOpen] = useState(false);
//   const [isLoggingOut, setIsLoggingOut] = useState(false);

//   // Logged-in user
//   const user = session?.user as PixelMartUser | undefined;

//   // User role
//   const userRole: UserRole =
//     user?.role === "admin" ||
//     user?.role === "seller" ||
//     user?.role === "buyer"
//       ? user.role
//       : "buyer";

//   // Role-based dashboard URL
//   const dashboardUrl = `/dashboard/${userRole}`;

//   // Role-based profile URL
//   const profileUrl = `/dashboard/${userRole}/profile`;

//   // User initials
//   const initials = user?.name
//     ? user.name
//         .trim()
//         .split(/\s+/)
//         .slice(0, 2)
//         .map((word) => word[0])
//         .join("")
//         .toUpperCase()
//     : user?.email?.[0]?.toUpperCase() || "U";

//   // Active navigation
//   const isActive = (href: string) => {
//     if (href === "/") {
//       return pathname === "/";
//     }

//     return pathname === href || pathname.startsWith(`${href}/`);
//   };

//   // Close menus when route changes
//   useEffect(() => {
//     setIsOpen(false);
//     setIsProfileOpen(false);
//   }, [pathname]);

//   // Close profile dropdown when clicking outside
//   useEffect(() => {
//     const handleClickOutside = (event: MouseEvent) => {
//       const target = event.target as HTMLElement;

//       if (!target.closest("[data-profile-dropdown]")) {
//         setIsProfileOpen(false);
//       }
//     };

//     document.addEventListener("mousedown", handleClickOutside);

//     return () => {
//       document.removeEventListener("mousedown", handleClickOutside);
//     };
//   }, []);

//   // Close all menus
//   const closeMenu = () => {
//     setIsOpen(false);
//     setIsProfileOpen(false);
//   };

//   // Logout
//   const handleLogout = async () => {
//     if (isLoggingOut) return;

//     try {
//       setIsLoggingOut(true);

//       const { error } = await authClient.signOut();

//       if (error) {
//         toast.error(error.message || "Unable to sign out.");
//         return;
//       }

//       closeMenu();

//       toast.success("You have successfully signed out.");

//       router.replace("/");
//       router.refresh();
//     } catch (error) {
//       console.error("Logout error:", error);

//       toast.error("Something went wrong while signing out.");
//     } finally {
//       setIsLoggingOut(false);
//     }
//   };

//   return (
//     <header className="sticky top-0 z-50 w-full border-b border-[#E5E9E4] bg-white/95 backdrop-blur-md">
//       <nav className="mx-auto flex h-[76px] max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">

//         {/* Logo */}
//         <Link
//           href="/"
//           onClick={closeMenu}
//           className="group flex shrink-0 items-center gap-2.5"
//         >
//           <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#E8F0E9] text-[#394740] transition-colors group-hover:bg-[#A8BFAE]">
//             <ShoppingBag size={22} strokeWidth={2} />
//           </div>

//           <div className="flex flex-col">
//             <span className="text-xl font-bold tracking-tight text-[#394740]">
//               Pixel<span className="text-[#7895A8]">Mart</span>
//             </span>

//             <span className="text-[10px] font-medium tracking-[0.16em] text-gray-400">
//               DIGITAL MARKETPLACE
//             </span>
//           </div>
//         </Link>

//         {/* Desktop Navigation */}
//         <div className="hidden items-center gap-7 lg:flex">
//           {navLinks.map((link) => (
//             <Link
//               key={link.href}
//               href={link.href}
//               className={`relative py-2 text-sm font-medium transition-colors ${
//                 isActive(link.href)
//                   ? "text-[#7895A8]"
//                   : "text-[#394740] hover:text-[#7895A8]"
//               }`}
//             >
//               {link.name}

//               {isActive(link.href) && (
//                 <span className="absolute -bottom-1 left-0 h-0.5 w-full rounded-full bg-[#A8BFAE]" />
//               )}
//             </Link>
//           ))}
//         </div>

//         {/* Desktop Authentication */}
//         <div className="hidden items-center gap-3 lg:flex">
//           {isPending ? (
//             <div className="h-10 w-28 animate-pulse rounded-lg bg-[#E8F0E9]" />
//           ) : user ? (
//             <div className="relative" data-profile-dropdown>

//               {/* Profile Dropdown Trigger */}
//               <button
//                 type="button"
//                 onClick={() => setIsProfileOpen((prev) => !prev)}
//                 aria-expanded={isProfileOpen}
//                 aria-haspopup="menu"
//                 className="flex items-center gap-2.5 rounded-xl border border-[#E5E9E4] px-3 py-2 transition hover:bg-[#F8F7F2]"
//               >
//                 {/* Profile Image */}
//                 <div className="flex h-9 w-9 shrink-0 items-center justify-center overflow-hidden rounded-full bg-[#E8F0E9] text-sm font-bold text-[#394740]">
//                   {user.image ? (
//                     <img
//                       src={user.image}
//                       alt={user.name || "User"}
//                       className="h-full w-full object-cover"
//                     />
//                   ) : (
//                     initials
//                   )}
//                 </div>

//                 {/* User Details */}
//                 <div className="flex flex-col items-start">
//                   <span className="max-w-[120px] truncate text-sm font-semibold text-[#394740]">
//                     {user.name || "User"}
//                   </span>

//                   <span className="text-[11px] font-medium capitalize text-[#7895A8]">
//                     {roleLabels[userRole]}
//                   </span>
//                 </div>

//                 <ChevronDown
//                   size={16}
//                   className={`text-gray-400 transition-transform ${
//                     isProfileOpen ? "rotate-180" : ""
//                   }`}
//                 />
//               </button>

//               {/* Profile Dropdown */}
//               {isProfileOpen && (
//                 <div
//                   role="menu"
//                   className="absolute right-0 top-[calc(100%+12px)] w-72 overflow-hidden rounded-2xl border border-[#E5E9E4] bg-white shadow-[0_12px_40px_rgba(57,71,64,0.12)]"
//                 >
//                   {/* User Information */}
//                   <div className="border-b border-[#E5E9E4] bg-[#F8F7F2] p-4">
//                     <div className="flex items-center gap-3">
//                       <div className="flex h-12 w-12 shrink-0 items-center justify-center overflow-hidden rounded-full bg-[#E8F0E9] text-base font-bold text-[#394740]">
//                         {user.image ? (
//                           <img
//                             src={user.image}
//                             alt={user.name || "User"}
//                             className="h-full w-full object-cover"
//                           />
//                         ) : (
//                           initials
//                         )}
//                       </div>

//                       <div className="min-w-0">
//                         <p className="truncate text-sm font-bold text-[#394740]">
//                           {user.name || "User"}
//                         </p>

//                         <p className="truncate text-xs text-gray-500">
//                           {user.email}
//                         </p>

//                         <span className="mt-1 inline-flex items-center gap-1 text-[11px] font-semibold text-[#607E6A]">
//                           <ShieldCheck size={12} />
//                           {roleLabels[userRole]}
//                         </span>
//                       </div>
//                     </div>
//                   </div>

//                   {/* Dropdown Links */}
//                   <div className="space-y-1 p-2">
//                     <Link
//                       href={profileUrl}
//                       role="menuitem"
//                       onClick={closeMenu}
//                       className="flex items-center gap-3 rounded-xl px-3 py-3 text-sm font-medium text-[#394740] transition hover:bg-[#F8F7F2]"
//                     >
//                       <UserRound size={18} className="text-[#7895A8]" />
//                       My Profile
//                     </Link>

//                     <Link
//                       href={dashboardUrl}
//                       role="menuitem"
//                       onClick={closeMenu}
//                       className="flex items-center gap-3 rounded-xl px-3 py-3 text-sm font-medium text-[#394740] transition hover:bg-[#F8F7F2]"
//                     >
//                       <LayoutDashboard size={18} className="text-[#7895A8]" />
//                       My Dashboard
//                     </Link>

//                     <Link
//                       href={profileUrl}
//                       role="menuitem"
//                       onClick={closeMenu}
//                       className="flex items-center gap-3 rounded-xl px-3 py-3 text-sm font-medium text-[#394740] transition hover:bg-[#F8F7F2]"
//                     >
//                       <Settings size={18} className="text-[#7895A8]" />
//                       Account Settings
//                     </Link>
//                   </div>

//                   {/* Logout */}
//                   <div className="border-t border-[#E5E9E4] p-2">
//                     <button
//                       type="button"
//                       role="menuitem"
//                       onClick={handleLogout}
//                       disabled={isLoggingOut}
//                       className="flex w-full items-center gap-3 rounded-xl px-3 py-3 text-sm font-semibold text-red-500 transition hover:bg-red-50 disabled:cursor-not-allowed disabled:opacity-60"
//                     >
//                       {isLoggingOut ? (
//                         <Loader2 size={18} className="animate-spin" />
//                       ) : (
//                         <LogOut size={18} />
//                       )}

//                       {isLoggingOut ? "Signing out..." : "Sign Out"}
//                     </button>
//                   </div>
//                 </div>
//               )}
//             </div>
//           ) : (
//             <>
//               {/* Login */}
//               <Link
//                 href="/signin"
//                 className="rounded-lg px-4 py-2.5 text-sm font-semibold text-[#394740] transition-colors hover:bg-[#F8F7F2]"
//               >
//                 Log in
//               </Link>

//               {/* Signup */}
//               <Link
//                 href="/signup"
//                 className="inline-flex items-center gap-2 rounded-lg bg-[#A8BFAE] px-5 py-2.5 text-sm font-semibold text-[#29332F] transition-all hover:bg-[#91AD99] hover:shadow-md"
//               >
//                 Get Started
//                 <ArrowRight size={16} />
//               </Link>
//             </>
//           )}
//         </div>

//         {/* Mobile Menu Button */}
//         <button
//           type="button"
//           onClick={() => setIsOpen((prev) => !prev)}
//           className="flex h-10 w-10 items-center justify-center rounded-lg text-[#394740] transition-colors hover:bg-[#E8F0E9] lg:hidden"
//           aria-label={isOpen ? "Close navigation menu" : "Open navigation menu"}
//           aria-expanded={isOpen}
//           aria-controls="mobile-navigation"
//         >
//           {isOpen ? <X size={23} /> : <Menu size={23} />}
//         </button>
//       </nav>

//       {/* Mobile Navigation */}
//       {isOpen && (
//         <div
//           id="mobile-navigation"
//           className="max-h-[calc(100vh-76px)] overflow-y-auto border-t border-[#E5E9E4] bg-white px-4 pb-5 pt-3 shadow-lg lg:hidden sm:px-6"
//         >
//           {/* Navigation Links */}
//           <div className="flex flex-col">
//             {navLinks.map((link) => (
//               <Link
//                 key={link.href}
//                 href={link.href}
//                 onClick={closeMenu}
//                 className={`rounded-lg px-4 py-3 text-sm font-medium transition-colors ${
//                   isActive(link.href)
//                     ? "bg-[#E8F0E9] text-[#394740]"
//                     : "text-[#394740] hover:bg-[#F8F7F2]"
//                 }`}
//               >
//                 {link.name}
//               </Link>
//             ))}
//           </div>

//           {/* Mobile Authentication */}
//           <div className="mt-4 border-t border-[#E5E9E4] pt-4">
//             {isPending ? (
//               <div className="h-20 animate-pulse rounded-xl bg-[#F8F7F2]" />
//             ) : user ? (
//               <div className="space-y-3">

//                 {/* User Information */}
//                 <div className="flex items-center gap-3 rounded-xl bg-[#F8F7F2] p-3">
//                   <div className="flex h-12 w-12 shrink-0 items-center justify-center overflow-hidden rounded-full bg-[#E8F0E9] text-base font-bold text-[#394740]">
//                     {user.image ? (
//                       <img
//                         src={user.image}
//                         alt={user.name || "User"}
//                         className="h-full w-full object-cover"
//                       />
//                     ) : (
//                       initials
//                     )}
//                   </div>

//                   <div className="min-w-0">
//                     <p className="truncate text-sm font-bold text-[#394740]">
//                       {user.name || "User"}
//                     </p>

//                     <p className="truncate text-xs text-gray-500">
//                       {user.email}
//                     </p>

//                     <p className="mt-1 text-xs font-semibold text-[#7895A8]">
//                       {roleLabels[userRole]}
//                     </p>
//                   </div>
//                 </div>

//                 {/* My Profile */}
//                 <Link
//                   href={profileUrl}
//                   onClick={closeMenu}
//                   className="flex items-center gap-3 rounded-lg px-4 py-3 text-sm font-medium text-[#394740] transition hover:bg-[#F8F7F2]"
//                 >
//                   <UserRound size={19} className="text-[#7895A8]" />
//                   My Profile
//                 </Link>

//                 {/* My Dashboard */}
//                 <Link
//                   href={dashboardUrl}
//                   onClick={closeMenu}
//                   className="flex items-center gap-3 rounded-lg px-4 py-3 text-sm font-medium text-[#394740] transition hover:bg-[#F8F7F2]"
//                 >
//                   <LayoutDashboard size={19} className="text-[#7895A8]" />
//                   My Dashboard
//                 </Link>

//                 {/* Logout */}
//                 <button
//                   type="button"
//                   onClick={handleLogout}
//                   disabled={isLoggingOut}
//                   className="flex w-full items-center justify-center gap-2 rounded-lg border border-red-100 px-4 py-3 text-sm font-semibold text-red-500 transition hover:bg-red-50 disabled:opacity-60"
//                 >
//                   {isLoggingOut ? (
//                     <>
//                       <Loader2 size={18} className="animate-spin" />
//                       Signing out...
//                     </>
//                   ) : (
//                     <>
//                       <LogOut size={18} />
//                       Sign Out
//                     </>
//                   )}
//                 </button>
//               </div>
//             ) : (
//               <div className="flex flex-col gap-3">
//                 <Link
//                   href="/signin"
//                   onClick={closeMenu}
//                   className="rounded-lg border border-[#E5E9E4] px-4 py-3 text-center text-sm font-semibold text-[#394740] transition-colors hover:bg-[#F8F7F2]"
//                 >
//                   Log in
//                 </Link>

//                 <Link
//                   href="/signup"
//                   onClick={closeMenu}
//                   className="flex items-center justify-center gap-2 rounded-lg bg-[#A8BFAE] px-4 py-3 text-sm font-semibold text-[#29332F] transition-colors hover:bg-[#91AD99]"
//                 >
//                   Get Started
//                   <ArrowRight size={16} />
//                 </Link>
//               </div>
//             )}
//           </div>
//         </div>
//       )}
//     </header>
//   );
// };

// export default Navbar;



"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";

import {
  Menu,
  X,
  ShoppingBag,
  ArrowRight,
  UserRound,
  LayoutDashboard,
  LogOut,
  ChevronDown,
  Settings,
  Loader2,
  ShieldCheck,
  Home,
  Store,
  Compass,
} from "lucide-react";

import { authClient } from "@/lib/auth-client";
import { toast } from "sonner";

type UserRole = "admin" | "seller" | "buyer";

interface PixelMartUser {
  name?: string | null;
  email: string;
  image?: string | null;
  role?: UserRole;
}

const navLinks = [
  {
    name: "Home",
    href: "/",
    icon: Home,
  },
  {
    name: "Explore Products",
    href: "/explore",
    icon: Compass,
  },
  {
    name: "Become a Seller",
    href: "/become-a-seller",
    icon: Store,
  },
];

const roleLabels: Record<UserRole, string> = {
  admin: "Administrator",
  seller: "Seller",
  buyer: "Buyer",
};

const roleDashboardUrls: Record<UserRole, string> = {
  admin: "/dashboard/admin",
  seller: "/dashboard/seller",
  buyer: "/dashboard/buyer",
};

export default function Navbar() {
  const router = useRouter();
  const pathname = usePathname();

  const { data: session, isPending } = authClient.useSession();

  const [isOpen, setIsOpen] = useState(false);
  const [isProfileOpen, setIsProfileOpen] = useState(false);
  const [isLoggingOut, setIsLoggingOut] = useState(false);

  const user = session?.user as PixelMartUser | undefined;

  const userRole: UserRole =
    user?.role === "admin" ||
    user?.role === "seller" ||
    user?.role === "buyer"
      ? user.role
      : "buyer";

  const dashboardUrl = roleDashboardUrls[userRole];
  const profileUrl = `${dashboardUrl}/profile`;

  const initials = user?.name?.trim()
    ? user.name
        .trim()
        .split(/\s+/)
        .slice(0, 2)
        .map((word) => word.charAt(0))
        .join("")
        .toUpperCase()
    : user?.email?.charAt(0).toUpperCase() || "U";

  const isActive = (href: string) => {
    if (href === "/") {
      return pathname === "/";
    }

    return pathname === href || pathname.startsWith(`${href}/`);
  };

  const closeMenus = () => {
    setIsOpen(false);
    setIsProfileOpen(false);
  };

  useEffect(() => {
    closeMenus();
  }, [pathname]);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      const target = event.target;

      if (
        target instanceof HTMLElement &&
        !target.closest("[data-profile-dropdown]")
      ) {
        setIsProfileOpen(false);
      }
    };

    document.addEventListener("mousedown", handleClickOutside);

    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, []);

  const handleLogout = async () => {
    if (isLoggingOut) return;

    try {
      setIsLoggingOut(true);

      const { error } = await authClient.signOut();

      if (error) {
        toast.error(error.message || "Unable to sign out.");
        return;
      }

      closeMenus();

      toast.success("You have successfully signed out.");

      router.replace("/");
      router.refresh();
    } catch (error) {
      console.error("Logout error:", error);
      toast.error("Something went wrong while signing out.");
    } finally {
      setIsLoggingOut(false);
    }
  };

  const UserAvatar = ({
    size = "normal",
  }: {
    size?: "normal" | "large";
  }) => {
    const dimension =
      size === "large" ? "h-12 w-12 text-base" : "h-9 w-9 text-sm";

    return (
      <div
        className={`flex shrink-0 items-center justify-center overflow-hidden rounded-full bg-[#E8F0E9] font-bold text-[#394740] ${dimension}`}
      >
        {user?.image ? (
          <img
            src={user.image}
            alt={user.name || "User profile"}
            className="h-full w-full object-cover"
          />
        ) : (
          initials
        )}
      </div>
    );
  };

  return (
    <header className="sticky top-0 z-50 w-full border-b border-[#E5E9E4] bg-white/95 shadow-[0_2px_15px_rgba(57,71,64,0.035)] backdrop-blur-xl">
      <nav className="mx-auto flex h-[76px] max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
        {/* Brand */}
        <Link
          href="/"
          onClick={closeMenus}
          className="group flex shrink-0 items-center gap-2.5"
          aria-label="PixelMart home"
        >
          <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#394740] text-white shadow-sm transition-all duration-300 group-hover:-translate-y-0.5 group-hover:bg-[#607E6A]">
            <ShoppingBag size={23} strokeWidth={2.1} />
          </div>

          <div className="flex flex-col">
            <span className="text-[21px] font-extrabold leading-tight tracking-tight text-[#394740]">
              Pixel<span className="text-[#7895A8]">Mart</span>
            </span>

            <span className="mt-0.5 text-[9px] font-semibold tracking-[0.19em] text-[#87938B]">
              DIGITAL MARKETPLACE
            </span>
          </div>
        </Link>

        {/* Desktop Navigation */}
        <div className="hidden items-center gap-8 lg:flex">
          {navLinks.map((link) => {
            const active = isActive(link.href);

            return (
              <Link
                key={link.href}
                href={link.href}
                className={`group relative flex items-center gap-2 py-2 text-[13px] font-semibold transition-colors duration-200 ${
                  active
                    ? "text-[#607E6A]"
                    : "text-[#536057] hover:text-[#607E6A]"
                }`}
              >
                {link.name}

                <span
                  className={`absolute -bottom-1 left-0 h-[2px] rounded-full bg-[#7895A8] transition-all duration-300 ${
                    active
                      ? "w-full"
                      : "w-0 group-hover:w-full"
                  }`}
                />
              </Link>
            );
          })}
        </div>

        {/* Desktop Authentication */}
        <div className="hidden items-center gap-3 lg:flex">
          {isPending ? (
            <div className="h-10 w-32 animate-pulse rounded-xl bg-[#E8F0E9]" />
          ) : user ? (
            <div className="relative" data-profile-dropdown>
              <button
                type="button"
                onClick={() => setIsProfileOpen((previous) => !previous)}
                aria-expanded={isProfileOpen}
                aria-haspopup="menu"
                className="flex items-center gap-2.5 rounded-xl border border-[#E5E9E4] bg-white px-3 py-2 transition-all duration-200 hover:border-[#A8BFAE] hover:bg-[#F8FAF8]"
              >
                <UserAvatar />

                <div className="flex min-w-0 flex-col items-start">
                  <span className="max-w-[115px] truncate text-[13px] font-bold text-[#394740]">
                    {user.name || "User"}
                  </span>

                  <span className="text-[10px] font-semibold text-[#7895A8]">
                    {roleLabels[userRole]}
                  </span>
                </div>

                <ChevronDown
                  size={16}
                  className={`ml-1 text-[#87938B] transition-transform duration-200 ${
                    isProfileOpen ? "rotate-180" : ""
                  }`}
                />
              </button>

              {/* Profile Dropdown */}
              {isProfileOpen && (
                <div
                  role="menu"
                  className="absolute right-0 top-[calc(100%+12px)] w-[285px] overflow-hidden rounded-2xl border border-[#E5E9E4] bg-white shadow-[0_15px_45px_rgba(57,71,64,0.14)]"
                >
                  <div className="border-b border-[#E5E9E4] bg-[#F8FAF8] p-4">
                    <div className="flex items-center gap-3">
                      <UserAvatar size="large" />

                      <div className="min-w-0">
                        <p className="truncate text-sm font-bold text-[#394740]">
                          {user.name || "User"}
                        </p>

                        <p className="truncate text-xs text-[#849087]">
                          {user.email}
                        </p>

                        <span className="mt-1.5 inline-flex items-center gap-1 text-[11px] font-semibold text-[#607E6A]">
                          <ShieldCheck size={13} />
                          {roleLabels[userRole]}
                        </span>
                      </div>
                    </div>
                  </div>

                  <div className="space-y-1 p-2">
                    <Link
                      href={profileUrl}
                      role="menuitem"
                      onClick={closeMenus}
                      className="flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium text-[#394740] transition hover:bg-[#F1F5F1]"
                    >
                      <UserRound size={18} className="text-[#7895A8]" />
                      My Profile
                    </Link>

                    <Link
                      href={dashboardUrl}
                      role="menuitem"
                      onClick={closeMenus}
                      className="flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium text-[#394740] transition hover:bg-[#F1F5F1]"
                    >
                      <LayoutDashboard
                        size={18}
                        className="text-[#7895A8]"
                      />
                      My Dashboard
                    </Link>

                    <Link
                      href={profileUrl}
                      role="menuitem"
                      onClick={closeMenus}
                      className="flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium text-[#394740] transition hover:bg-[#F1F5F1]"
                    >
                      <Settings size={18} className="text-[#7895A8]" />
                      Account Settings
                    </Link>
                  </div>

                  <div className="border-t border-[#E5E9E4] p-2">
                    <button
                      type="button"
                      role="menuitem"
                      onClick={handleLogout}
                      disabled={isLoggingOut}
                      className="flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-semibold text-red-500 transition hover:bg-red-50 disabled:cursor-not-allowed disabled:opacity-60"
                    >
                      {isLoggingOut ? (
                        <Loader2 size={18} className="animate-spin" />
                      ) : (
                        <LogOut size={18} />
                      )}

                      {isLoggingOut ? "Signing out..." : "Sign Out"}
                    </button>
                  </div>
                </div>
              )}
            </div>
          ) : (
            <>
              <Link
                href="/signin"
                className="rounded-xl px-4 py-2.5 text-[13px] font-semibold text-[#394740] transition hover:bg-[#F1F5F1]"
              >
                Log in
              </Link>

              <Link
                href="/signup"
                className="group inline-flex items-center gap-2 rounded-xl bg-[#394740] px-5 py-2.5 text-[13px] font-semibold text-white shadow-sm transition-all duration-200 hover:-translate-y-0.5 hover:bg-[#607E6A] hover:shadow-md"
              >
                Register

                <ArrowRight
                  size={15}
                  className="transition-transform group-hover:translate-x-0.5"
                />
              </Link>
            </>
          )}
        </div>

        {/* Mobile Menu Toggle */}
        <button
          type="button"
          onClick={() => setIsOpen((previous) => !previous)}
          className="flex h-10 w-10 items-center justify-center rounded-xl text-[#394740] transition hover:bg-[#E8F0E9] lg:hidden"
          aria-label={isOpen ? "Close navigation menu" : "Open navigation menu"}
          aria-expanded={isOpen}
          aria-controls="mobile-navigation"
        >
          {isOpen ? <X size={23} /> : <Menu size={23} />}
        </button>
      </nav>

      {/* Mobile Navigation */}
      {isOpen && (
        <div
          id="mobile-navigation"
          className="max-h-[calc(100vh-76px)] overflow-y-auto border-t border-[#E5E9E4] bg-white px-4 pb-6 pt-4 shadow-lg lg:hidden sm:px-6"
        >
          <div className="space-y-1">
            {navLinks.map((link) => {
              const active = isActive(link.href);
              const Icon = link.icon;

              return (
                <Link
                  key={link.href}
                  href={link.href}
                  onClick={closeMenus}
                  className={`flex items-center gap-3 rounded-xl px-4 py-3 text-sm font-semibold transition ${
                    active
                      ? "bg-[#E8F0E9] text-[#394740]"
                      : "text-[#536057] hover:bg-[#F8FAF8]"
                  }`}
                >
                  <Icon
                    size={18}
                    className={active ? "text-[#607E6A]" : "text-[#7895A8]"}
                  />

                  {link.name}
                </Link>
              );
            })}
          </div>

          <div className="mt-4 border-t border-[#E5E9E4] pt-4">
            {isPending ? (
              <div className="h-20 animate-pulse rounded-xl bg-[#F8FAF8]" />
            ) : user ? (
              <div className="space-y-2">
                <div className="flex items-center gap-3 rounded-xl bg-[#F8FAF8] p-3">
                  <UserAvatar size="large" />

                  <div className="min-w-0">
                    <p className="truncate text-sm font-bold text-[#394740]">
                      {user.name || "User"}
                    </p>

                    <p className="truncate text-xs text-[#849087]">
                      {user.email}
                    </p>

                    <p className="mt-1 text-[11px] font-semibold text-[#607E6A]">
                      {roleLabels[userRole]}
                    </p>
                  </div>
                </div>

                <Link
                  href={profileUrl}
                  onClick={closeMenus}
                  className="flex items-center gap-3 rounded-xl px-4 py-3 text-sm font-medium text-[#394740] transition hover:bg-[#F8FAF8]"
                >
                  <UserRound size={19} className="text-[#7895A8]" />
                  My Profile
                </Link>

                <Link
                  href={dashboardUrl}
                  onClick={closeMenus}
                  className="flex items-center gap-3 rounded-xl px-4 py-3 text-sm font-medium text-[#394740] transition hover:bg-[#F8FAF8]"
                >
                  <LayoutDashboard
                    size={19}
                    className="text-[#7895A8]"
                  />
                  My Dashboard
                </Link>

                <button
                  type="button"
                  onClick={handleLogout}
                  disabled={isLoggingOut}
                  className="flex w-full items-center justify-center gap-2 rounded-xl border border-red-100 px-4 py-3 text-sm font-semibold text-red-500 transition hover:bg-red-50 disabled:opacity-60"
                >
                  {isLoggingOut ? (
                    <>
                      <Loader2 size={18} className="animate-spin" />
                      Signing out...
                    </>
                  ) : (
                    <>
                      <LogOut size={18} />
                      Sign Out
                    </>
                  )}
                </button>
              </div>
            ) : (
              <div className="flex flex-col gap-3">
                <Link
                  href="/signin"
                  onClick={closeMenus}
                  className="rounded-xl border border-[#DCE5DD] px-4 py-3 text-center text-sm font-semibold text-[#394740] transition hover:bg-[#F8FAF8]"
                >
                  Log in
                </Link>

                <Link
                  href="/signup"
                  onClick={closeMenus}
                  className="flex items-center justify-center gap-2 rounded-xl bg-[#394740] px-4 py-3 text-sm font-semibold text-white transition hover:bg-[#607E6A]"
                >
                  Create an Account
                  <ArrowRight size={16} />
                </Link>
              </div>
            )}
          </div>
        </div>
      )}
    </header>
  );
}
