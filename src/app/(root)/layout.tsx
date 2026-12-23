import Navbar from "@/components/shared/Navbar";
import type { ReactNode } from "react";

interface AuthLayoutProps {
  children: ReactNode;
}

const RootLayout = ({ children }: AuthLayoutProps) => {
  return (
    <>
      <Navbar></Navbar>
      {children}
    </>
  );
};

export default RootLayout;