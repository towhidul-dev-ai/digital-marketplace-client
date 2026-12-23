
import { Toaster } from "sonner";
import type { ReactNode } from "react";

interface AuthLayoutProps {
  children: ReactNode;
}

const AuthLayout = ({ children }: AuthLayoutProps) => {
  return (
    <>
      {children}

      <Toaster
        position="top-right"
        richColors
        closeButton
        duration={4000}
      />
    </>
  );
};

export default AuthLayout;
