import React from "react";

interface CartLogoIconProps {
  className?: string;
}

export const CartLogoIcon: React.FC<CartLogoIconProps> = ({
  className = "w-5 h-5",
}) => (
  <svg
    viewBox="0 0 32 32"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    className={className}
    aria-hidden="true"
  >
    <path
      d="M3 6H6.8L10.1 20.5H24.2"
      stroke="#FF6A00"
      strokeWidth="2.6"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
    <path
      d="M8 9.5H27.2L24.8 17.5H9.6"
      stroke="#FF6A00"
      strokeWidth="2.6"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
    <path
      d="M12.2 12.6H22.8"
      stroke="#FF6A00"
      strokeWidth="2.1"
      strokeLinecap="round"
    />
    <path
      d="M12.9 15.2H22.1"
      stroke="#FF6A00"
      strokeWidth="2.1"
      strokeLinecap="round"
    />
    <circle cx="12.2" cy="25.2" r="2.6" fill="#FF6A00" />
    <circle cx="21.4" cy="25.2" r="2.6" fill="#FF6A00" />
  </svg>
);
