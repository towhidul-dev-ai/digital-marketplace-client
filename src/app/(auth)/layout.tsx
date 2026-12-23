import type { ReactNode } from "react";

interface AuthLayoutProps {
  children: ReactNode;
}

const AuthLayout = ({ children }: AuthLayoutProps) => {
  return (
    <>
      <h2>Authentication related page</h2>
      {children}
    </>
  );
};

export default AuthLayout;