// import Footer from "@/components/shared/Footer";
// import Navbar from "@/components/shared/Navbar";
// import type { ReactNode } from "react";

// interface AuthLayoutProps {
//   children: ReactNode;
// }

// const RootLayout = ({ children }: AuthLayoutProps) => {
//   return (
//     <>
//       <Navbar></Navbar>
//       {children}
//       <Footer></Footer>
//     </>
//   );
// };

// export default RootLayout;


import { Suspense } from "react";
import Navbar from "@/components/shared/Navbar";
import Footer from "@/components/shared/Footer";

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <>
      <Suspense
        fallback={
          <div className="h-20 w-full animate-pulse bg-white" />
        }
      >
        <Navbar />
      </Suspense>

      <main>{children}</main>

      <Footer />
    </>
  );
}